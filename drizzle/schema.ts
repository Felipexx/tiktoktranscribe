import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const transcriptions = mysqlTable("transcriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  tiktokUrl: varchar("tiktokUrl", { length: 512 }).notNull(),
  tiktokVideoId: varchar("tiktokVideoId", { length: 128 }).notNull(),
  language: varchar("language", { length: 10 }).default("pt").notNull(),
  transcriptText: text("transcriptText").notNull(),
  audioUrl: varchar("audioUrl", { length: 512 }),
  audioKey: varchar("audioKey", { length: 256 }),
  duration: int("duration"), // em segundos
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transcription = typeof transcriptions.$inferSelect;
export type InsertTranscription = typeof transcriptions.$inferInsert;

export const trendingVideos = mysqlTable("trendingVideos", {
  id: int("id").autoincrement().primaryKey(),
  tiktokVideoId: varchar("tiktokVideoId", { length: 128 }).notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  videoUrl: varchar("videoUrl", { length: 512 }).notNull(),
  thumbnailUrl: varchar("thumbnailUrl", { length: 512 }),
  authorName: varchar("authorName", { length: 256 }).notNull(),
  authorHandle: varchar("authorHandle", { length: 256 }).notNull(),
  authorAvatar: varchar("authorAvatar", { length: 512 }),
  sales: int("sales").default(0).notNull(),
  views: int("views").default(0).notNull(),
  likes: int("likes").default(0).notNull(),
  comments: int("comments").default(0).notNull(),
  shares: int("shares").default(0).notNull(),
  duration: int("duration"),
  musicTitle: varchar("musicTitle", { length: 256 }),
  musicArtist: varchar("musicArtist", { length: 256 }),
  hashtags: text("hashtags"),
  productName: varchar("productName", { length: 256 }),
  productPrice: varchar("productPrice", { length: 50 }),
  productImage: varchar("productImage", { length: 512 }),
  rank: int("rank"),
  fetchedAt: timestamp("fetchedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TrendingVideo = typeof trendingVideos.$inferSelect;
export type InsertTrendingVideo = typeof trendingVideos.$inferInsert;