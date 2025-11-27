import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Users table for Telegram mini app
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  telegramId: varchar("telegramId", { length: 64 }).notNull().unique(),
  firstName: text("firstName"),
  lastName: text("lastName"),
  username: varchar("username", { length: 128 }),
  language: varchar("language", { length: 10 }).default("ar").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Favorites table for storing user's favorite Ayahs
 */
export const favorites = mysqlTable("favorites", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  surahNumber: int("surahNumber").notNull(),
  ayahNumber: int("ayahNumber").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = typeof favorites.$inferInsert;

/**
 * Bookmarks table for storing user's reading progress
 */
export const bookmarks = mysqlTable("bookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  surahNumber: int("surahNumber").notNull(),
  ayahNumber: int("ayahNumber").notNull(),
  bookmarkName: varchar("bookmarkName", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Bookmark = typeof bookmarks.$inferSelect;
export type InsertBookmark = typeof bookmarks.$inferInsert;

/**
 * User preferences table
 */
export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  fontSize: int("fontSize").default(16).notNull(),
  reciterPreference: varchar("reciterPreference", { length: 128 }).default("ar.alafasy").notNull(),
  darkMode: boolean("darkMode").default(true).notNull(),
  showTafsir: boolean("showTafsir").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;

/**
 * Search history table
 */
export const searchHistory = mysqlTable("searchHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  query: text("query").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SearchHistoryRecord = typeof searchHistory.$inferSelect;
export type InsertSearchHistoryRecord = typeof searchHistory.$inferInsert;
