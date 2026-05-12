import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, transcriptions, InsertTranscription, trendingVideos, InsertTrendingVideo, TrendingVideo } from "../drizzle/schema";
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

export async function createTranscription(data: InsertTranscription) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(transcriptions).values(data);
  return result;
}

export async function getTranscriptionsByUserId(userId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db
    .select()
    .from(transcriptions)
    .where(eq(transcriptions.userId, userId))
    .orderBy(transcriptions.createdAt);
}

export async function getTranscriptionById(id: number, userId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db
    .select()
    .from(transcriptions)
    .where(eq(transcriptions.id, id))
    .limit(1);

  if (result.length === 0) return undefined;
  if (result[0].userId !== userId) return undefined;
  return result[0];
}

export async function updateTranscriptionStatus(
  id: number,
  status: "pending" | "processing" | "completed" | "failed",
  updates?: { transcriptText?: string; errorMessage?: string; duration?: number }
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const updateData: any = { status };
  if (updates?.transcriptText) updateData.transcriptText = updates.transcriptText;
  if (updates?.errorMessage) updateData.errorMessage = updates.errorMessage;
  if (updates?.duration) updateData.duration = updates.duration;

  return await db
    .update(transcriptions)
    .set(updateData)
    .where(eq(transcriptions.id, id));
}

export async function deleteTranscription(id: number, userId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Verify ownership before deleting
  const trans = await getTranscriptionById(id, userId);
  if (!trans) return false;

  await db.delete(transcriptions).where(eq(transcriptions.id, id));
  return true;
}


// Trending Videos helpers
export async function getTrendingVideos(limit: number = 20): Promise<TrendingVideo[]> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db
    .select()
    .from(trendingVideos)
    .orderBy(desc(trendingVideos.sales))
    .limit(limit);
}

export async function getTrendingVideoById(id: number): Promise<TrendingVideo | undefined> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db
    .select()
    .from(trendingVideos)
    .where(eq(trendingVideos.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function upsertTrendingVideo(data: InsertTrendingVideo): Promise<TrendingVideo> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db
    .insert(trendingVideos)
    .values(data)
    .onDuplicateKeyUpdate({
      set: {
        title: data.title,
        description: data.description,
        sales: data.sales,
        views: data.views,
        likes: data.likes,
        comments: data.comments,
        shares: data.shares,
        updatedAt: new Date(),
      },
    });

  const result = await db
    .select()
    .from(trendingVideos)
    .where(eq(trendingVideos.tiktokVideoId, data.tiktokVideoId!))
    .limit(1);

  return result[0];
}
