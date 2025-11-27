import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  users, 
  favorites, 
  bookmarks, 
  userPreferences,
  searchHistory,
  InsertUser, 
  InsertFavorite, 
  InsertBookmark,
  InsertUserPreference,
  InsertSearchHistoryRecord
} from "../drizzle/schema";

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

/**
 * User operations
 */
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.telegramId) {
    throw new Error("User telegramId is required");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      telegramId: user.telegramId,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      language: user.language || "ar",
    };

    const updateSet: Record<string, unknown> = {
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      updatedAt: new Date(),
    };

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByTelegramId(telegramId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.telegramId, telegramId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Favorites operations
 */
export async function addFavorite(userId: number, surahNumber: number, ayahNumber: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(favorites).values({
    userId,
    surahNumber,
    ayahNumber,
  });
}

export async function removeFavorite(userId: number, surahNumber: number, ayahNumber: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(favorites)
    .where(
      and(
        eq(favorites.userId, userId),
        eq(favorites.surahNumber, surahNumber),
        eq(favorites.ayahNumber, ayahNumber)
      )
    );
}

export async function getUserFavorites(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(favorites)
    .where(eq(favorites.userId, userId));
}

export async function isFavorite(userId: number, surahNumber: number, ayahNumber: number) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(favorites)
    .where(
      and(
        eq(favorites.userId, userId),
        eq(favorites.surahNumber, surahNumber),
        eq(favorites.ayahNumber, ayahNumber)
      )
    )
    .limit(1);

  return result.length > 0;
}

/**
 * Bookmarks operations
 */
export async function addBookmark(userId: number, surahNumber: number, ayahNumber: number, bookmarkName?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(bookmarks).values({
    userId,
    surahNumber,
    ayahNumber,
    bookmarkName,
  });
}

export async function removeBookmark(bookmarkId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(bookmarks).where(eq(bookmarks.id, bookmarkId));
}

export async function getUserBookmarks(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId));
}

/**
 * User preferences operations
 */
export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function updateUserPreferences(userId: number, preferences: Partial<InsertUserPreference>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserPreferences(userId);
  
  if (existing) {
    await db
      .update(userPreferences)
      .set(preferences)
      .where(eq(userPreferences.userId, userId));
  } else {
    await db.insert(userPreferences).values({
      userId,
      ...preferences,
    } as InsertUserPreference);
  }
}

/**
 * Search history operations
 */
export async function addSearchHistory(userId: number, query: string) {
  const db = await getDb();
  if (!db) return;

  await db.insert(searchHistory).values({
    userId,
    query,
  });
}

export async function getSearchHistory(userId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(searchHistory)
    .where(eq(searchHistory.userId, userId))
    .orderBy((sh) => sh.createdAt)
    .limit(limit);
}
