import { eq, desc, and, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { config, timeEntries, InsertConfig, InsertTimeEntry } from "../drizzle/schema";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== CONFIG ====================

export async function getConfig() {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(config).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function saveConfig(data: InsertConfig) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getConfig();

  if (existing) {
    await db
      .update(config)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(config.id, existing.id));
  } else {
    await db.insert(config).values(data);
  }
}

export async function deleteConfig() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getConfig();
  if (existing) {
    await db.delete(config).where(eq(config.id, existing.id));
  }
}

// ==================== TIME ENTRIES ====================

export async function createTimeEntry(entry: InsertTimeEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(timeEntries).values(entry).returning();
  return result[0];
}

export async function getTimeEntries(filters?: {
  startDate?: Date;
  endDate?: Date;
  status?: string;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(timeEntries);

  const conditions = [];
  if (filters?.startDate) {
    conditions.push(gte(timeEntries.workDate, filters.startDate));
  }
  if (filters?.endDate) {
    conditions.push(lte(timeEntries.workDate, filters.endDate));
  }
  if (filters?.status) {
    conditions.push(eq(timeEntries.status, filters.status));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  return await query.orderBy(desc(timeEntries.createdAt));
}

export async function getTimeEntryById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(timeEntries).where(eq(timeEntries.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateTimeEntry(id: number, data: Partial<InsertTimeEntry>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(timeEntries)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(timeEntries.id, id));
}

export async function deleteTimeEntry(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(timeEntries).where(eq(timeEntries.id, id));
}

export async function getPendingTimeEntries() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(timeEntries)
    .where(eq(timeEntries.status, "pending"))
    .orderBy(desc(timeEntries.createdAt));
}

