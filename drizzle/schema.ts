import { integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

/**
 * Configuração do OpenProject (apenas um registro por instalação)
 * Autenticação via token OpenProject
 */
export const config = pgTable("config", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  apiToken: varchar("api_token", { length: 255 }).notNull(),
  baseUrl: varchar("base_url", { length: 255 }).notNull().default("https://projetos.pontoid.com.br"),
  userName: varchar("user_name", { length: 255 }),
  userEmail: varchar("user_email", { length: 320 }),
  userId: integer("user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Config = typeof config.$inferSelect;
export type InsertConfig = typeof config.$inferInsert;

/**
 * Time Entries - Atividades registradas localmente
 */
export const timeEntries = pgTable("time_entries", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workDate: timestamp("work_date").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  hours: varchar("hours", { length: 20 }).notNull(),
  projectId: integer("project_id"),
  projectName: varchar("project_name", { length: 255 }),
  workPackageId: integer("work_package_id"),
  workPackageTitle: varchar("work_package_title", { length: 500 }),
  activityId: integer("activity_id"),
  activityName: varchar("activity_name", { length: 255 }),
  comment: text("comment"),
  clientId: integer("client_id"),
  clientName: varchar("client_name", { length: 255 }),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  openProjectId: integer("open_project_id"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type TimeEntry = typeof timeEntries.$inferSelect;
export type InsertTimeEntry = typeof timeEntries.$inferInsert;

