import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

/**
 * Configuração do OpenProject (armazenada localmente)
 * Apenas um registro por instalação
 */
export const config = sqliteTable("config", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  apiToken: text("api_token").notNull(),
  baseUrl: text("base_url").notNull().default("https://projetos.pontoid.com.br"),
  userName: text("user_name"), // Nome do usuário do OpenProject
  userEmail: text("user_email"), // Email do usuário do OpenProject
  userId: integer("user_id"), // ID do usuário no OpenProject
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
});

export type Config = typeof config.$inferSelect;
export type InsertConfig = typeof config.$inferInsert;

/**
 * Tabela de atividades/time entries locais
 */
export const timeEntries = sqliteTable("time_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  workDate: integer("work_date", { mode: "timestamp" }).notNull(), // Data do trabalho
  startTime: integer("start_time", { mode: "timestamp" }).notNull(), // Hora de início
  endTime: integer("end_time", { mode: "timestamp" }).notNull(), // Hora de fim
  hours: text("hours").notNull(), // Duração em formato ISO 8601 (ex: PT1H30M)
  projectId: integer("project_id"), // ID do projeto no OpenProject
  projectName: text("project_name"), // Nome do projeto
  workPackageId: integer("work_package_id"), // ID do work package no OpenProject
  workPackageTitle: text("work_package_title"), // Título do work package
  activityId: integer("activity_id"), // ID da atividade no OpenProject
  activityName: text("activity_name"), // Nome da atividade
  comment: text("comment"), // Comentário/descrição
  clientId: integer("client_id"), // ID do cliente (custom option)
  clientName: text("client_name"), // Nome do cliente
  status: text("status").default("pending").notNull(), // pending, sent, error
  openProjectId: integer("open_project_id"), // ID do time entry no OpenProject após envio
  errorMessage: text("error_message"), // Mensagem de erro caso falhe o envio
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
});

export type TimeEntry = typeof timeEntries.$inferSelect;
export type InsertTimeEntry = typeof timeEntries.$inferInsert;

