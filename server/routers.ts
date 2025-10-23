import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { OpenProjectAPI, calculateDuration, iso8601ToDecimalHours } from "./openproject";

export const appRouter = router({
  // Autenticação via Token OpenProject
  auth: router({
    login: publicProcedure
      .input(z.object({
        apiToken: z.string().min(1),
        baseUrl: z.string().url().default("https://projetos.pontoid.com.br"),
      }))
      .mutation(async ({ input }) => {
        const api = new OpenProjectAPI(input.baseUrl, input.apiToken);
        
        try {
          const user = await api.getCurrentUser();
          
          await db.saveConfig({
            apiToken: input.apiToken,
            baseUrl: input.baseUrl,
            userName: user.name,
            userEmail: user.email,
            userId: user.id,
          });
          
          return {
            success: true,
            user: {
              name: user.name,
              email: user.email,
              id: user.id,
            },
          };
        } catch (error: any) {
          throw new Error(`Falha na autenticação: ${error.message}`);
        }
      }),
    
    me: publicProcedure.query(async () => {
      const config = await db.getConfig();
      if (!config) return null;
      
      return {
        name: config.userName,
        email: config.userEmail,
        id: config.userId,
      };
    }),
    
    logout: publicProcedure.mutation(async () => {
      await db.deleteConfig();
      return { success: true };
    }),
  }),

  // OpenProject API
  openproject: router({
    getConfig: publicProcedure.query(async () => {
      return await db.getConfig();
    }),
    
    getProjects: publicProcedure.query(async () => {
      const config = await db.getConfig();
      if (!config) throw new Error("Não autenticado");
      
      const api = new OpenProjectAPI(config.baseUrl, config.apiToken);
      const result = await api.getProjects();
      return result._embedded.elements;
    }),
    
    getAllWorkPackages: publicProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ input }) => {
        const config = await db.getConfig();
        if (!config) throw new Error("Não autenticado");
        
        const api = new OpenProjectAPI(config.baseUrl, config.apiToken);
        return await api.getAllWorkPackages(input.projectId);
      }),
  }),
  
  // Time Entries
  timeEntries: router({
    list: publicProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        status: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getTimeEntries(input);
      }),
    
    create: publicProcedure
      .input(z.object({
        workDate: z.date(),
        startTime: z.date(),
        endTime: z.date(),
        projectId: z.number().optional(),
        projectName: z.string().optional(),
        workPackageId: z.number(),
        workPackageTitle: z.string().optional(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const hours = calculateDuration(input.startTime, input.endTime);
        
        return await db.createTimeEntry({
          ...input,
          hours,
        });
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTimeEntry(input.id);
        return { success: true };
      }),
    
    sendToOpenProject: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const config = await db.getConfig();
        if (!config) throw new Error("Não autenticado");
        
        const entry = await db.getTimeEntryById(input.id);
        if (!entry) throw new Error("Atividade não encontrada");
        
        if (!entry.workPackageId) {
          throw new Error("Work package não informado");
        }
        
        const api = new OpenProjectAPI(config.baseUrl, config.apiToken);
        
        try {
          const payload: any = {
            spentOn: entry.workDate.toISOString().split("T")[0],
            hours: entry.hours,
            _links: {
              workPackage: {
                href: `/api/v3/work_packages/${entry.workPackageId}`,
              },
            },
          };
          
          if (entry.comment) {
            payload.comment = { raw: entry.comment };
          }
          
          if (entry.activityId) {
            payload._links.activity = {
              href: `/api/v3/time_entries/activities/${entry.activityId}`,
            };
          }
          
          const result = await api.createTimeEntry(payload);
          
          await db.updateTimeEntry(entry.id, {
            status: "sent",
            openProjectId: result.id,
          });
          
          return { success: true };
        } catch (error: any) {
          await db.updateTimeEntry(entry.id, {
            status: "error",
            errorMessage: error.message,
          });
          throw error;
        }
      }),
    
    sendAllPending: publicProcedure.mutation(async () => {
      const config = await db.getConfig();
      if (!config) throw new Error("Não autenticado");
      
      const pending = await db.getPendingTimeEntries();
      const api = new OpenProjectAPI(config.baseUrl, config.apiToken);
      
      let success = 0;
      let failed = 0;
      
      for (const entry of pending) {
        if (!entry.workPackageId) {
          failed++;
          await db.updateTimeEntry(entry.id, {
            status: "error",
            errorMessage: "Work package não informado",
          });
          continue;
        }
        
        try {
          const payload: any = {
            spentOn: entry.workDate.toISOString().split("T")[0],
            hours: entry.hours,
            _links: {
              workPackage: {
                href: `/api/v3/work_packages/${entry.workPackageId}`,
              },
            },
          };
          
          if (entry.comment) {
            payload.comment = { raw: entry.comment };
          }
          
          if (entry.activityId) {
            payload._links.activity = {
              href: `/api/v3/time_entries/activities/${entry.activityId}`,
            };
          }
          
          const result = await api.createTimeEntry(payload);
          
          await db.updateTimeEntry(entry.id, {
            status: "sent",
            openProjectId: result.id,
          });
          success++;
        } catch (error: any) {
          await db.updateTimeEntry(entry.id, {
            status: "error",
            errorMessage: error.message,
          });
          failed++;
        }
      }
      
      return { success, failed };
    }),
    
    // Estatísticas para o Dashboard
    getStats: publicProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        const entries = await db.getTimeEntries({
          startDate: input.startDate,
          endDate: input.endDate,
        });
        
        const totalHours = entries.reduce((sum, e) => {
          return sum + iso8601ToDecimalHours(e.hours);
        }, 0);
        
        const byDay: Record<string, number> = {};
        const byProject: Record<string, number> = {};
        const byStatus: Record<string, number> = { pending: 0, sent: 0, error: 0 };
        
        entries.forEach(entry => {
          const hours = iso8601ToDecimalHours(entry.hours);
          
          const day = entry.workDate.toISOString().split("T")[0];
          byDay[day] = (byDay[day] || 0) + hours;
          
          const project = entry.projectName || "Sem projeto";
          byProject[project] = (byProject[project] || 0) + hours;
          
          byStatus[entry.status as keyof typeof byStatus]++;
        });
        
        return {
          totalHours,
          totalEntries: entries.length,
          byDay,
          byProject,
          byStatus,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;

