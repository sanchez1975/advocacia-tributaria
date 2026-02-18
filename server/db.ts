import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, contacts, InsertContact, emailTemplates, InsertEmailTemplate } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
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

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Contatos
export async function createContact(contact: InsertContact) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create contact: database not available");
    throw new Error("Database not available");
  }

  try {
    const result = await db.insert(contacts).values(contact);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create contact:", error);
    throw error;
  }
}

export async function getContacts(limit: number = 50) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get contacts: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(contacts)
      .orderBy(desc(contacts.createdAt))
      .limit(limit);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get contacts:", error);
    return [];
  }
}

export async function updateContactStatus(id: number, status: "novo" | "respondido" | "arquivado") {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update contact: database not available");
    throw new Error("Database not available");
  }

  try {
    await db
      .update(contacts)
      .set({ status })
      .where(eq(contacts.id, id));
  } catch (error) {
    console.error("[Database] Failed to update contact:", error);
    throw error;
  }
}

// Templates de Email
export async function createEmailTemplate(template: InsertEmailTemplate) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create template: database not available");
    throw new Error("Database not available");
  }

  try {
    const result = await db.insert(emailTemplates).values(template);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create template:", error);
    throw error;
  }
}

export async function getEmailTemplates() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get templates: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(emailTemplates)
      .orderBy(desc(emailTemplates.createdAt));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get templates:", error);
    return [];
  }
}

export async function getEmailTemplateById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get template: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(emailTemplates)
      .where(eq(emailTemplates.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get template:", error);
    return undefined;
  }
}

export async function updateEmailTemplate(id: number, template: Partial<InsertEmailTemplate>) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update template: database not available");
    throw new Error("Database not available");
  }

  try {
    await db
      .update(emailTemplates)
      .set(template)
      .where(eq(emailTemplates.id, id));
  } catch (error) {
    console.error("[Database] Failed to update template:", error);
    throw error;
  }
}

export async function deleteEmailTemplate(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete template: database not available");
    throw new Error("Database not available");
  }

  try {
    await db
      .delete(emailTemplates)
      .where(eq(emailTemplates.id, id));
  } catch (error) {
    console.error("[Database] Failed to delete template:", error);
    throw error;
  }
}
