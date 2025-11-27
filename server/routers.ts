import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import * as quranApi from "./quranApi";
import * as db from "./db";

export const appRouter = router({
  // Quran data endpoints
  quran: router({
    getAllSurahs: publicProcedure.query(async () => {
      return await quranApi.getAllSurahs();
    }),

    getSurah: publicProcedure
      .input(z.object({ surahNumber: z.number().min(1).max(114) }))
      .query(async ({ input }) => {
        return await quranApi.getSurahWithAyahs(input.surahNumber);
      }),

    getAyah: publicProcedure
      .input(z.object({ surahNumber: z.number(), ayahNumber: z.number() }))
      .query(async ({ input }) => {
        return await quranApi.getAyah(input.surahNumber, input.ayahNumber);
      }),

    search: publicProcedure
      .input(z.object({ query: z.string().min(1) }))
      .query(async ({ input }) => {
        return await quranApi.searchAyahs(input.query);
      }),

    getTafsir: publicProcedure
      .input(z.object({ surahNumber: z.number(), ayahNumber: z.number() }))
      .query(async ({ input }) => {
        return await quranApi.getTafsir(input.surahNumber, input.ayahNumber);
      }),

    getAyahAudio: publicProcedure
      .input(z.object({ surahNumber: z.number(), ayahNumber: z.number() }))
      .query(async ({ input }) => {
        return await quranApi.getAyahAudio(input.surahNumber, input.ayahNumber);
      }),

    getSurahAudio: publicProcedure
      .input(z.object({ surahNumber: z.number() }))
      .query(async ({ input }) => {
        return await quranApi.getSurahAudio(input.surahNumber);
      }),

    getJuz: publicProcedure
      .input(z.object({ juzNumber: z.number().min(1).max(30) }))
      .query(async ({ input }) => {
        return await quranApi.getJuz(input.juzNumber);
      }),

    getHizb: publicProcedure
      .input(z.object({ hizbNumber: z.number() }))
      .query(async ({ input }) => {
        return await quranApi.getHizb(input.hizbNumber);
      }),

    getManzil: publicProcedure
      .input(z.object({ manzilNumber: z.number().min(1).max(7) }))
      .query(async ({ input }) => {
        return await quranApi.getManzil(input.manzilNumber);
      }),

    getReciters: publicProcedure.query(async () => {
      return await quranApi.getReciters();
    }),
  }),

  // User endpoints
  user: router({
    upsert: publicProcedure
      .input(
        z.object({
          telegramId: z.string(),
          firstName: z.string().optional(),
          lastName: z.string().optional(),
          username: z.string().optional(),
          language: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.upsertUser(input);
        return await db.getUserByTelegramId(input.telegramId);
      }),

    getByTelegramId: publicProcedure
      .input(z.object({ telegramId: z.string() }))
      .query(async ({ input }) => {
        return await db.getUserByTelegramId(input.telegramId);
      }),
  }),

  // Favorites endpoints
  favorites: router({
    add: publicProcedure
      .input(z.object({ userId: z.number(), surahNumber: z.number(), ayahNumber: z.number() }))
      .mutation(async ({ input }) => {
        await db.addFavorite(input.userId, input.surahNumber, input.ayahNumber);
        return { success: true };
      }),

    remove: publicProcedure
      .input(z.object({ userId: z.number(), surahNumber: z.number(), ayahNumber: z.number() }))
      .mutation(async ({ input }) => {
        await db.removeFavorite(input.userId, input.surahNumber, input.ayahNumber);
        return { success: true };
      }),

    list: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return await db.getUserFavorites(input.userId);
      }),

    isFavorite: publicProcedure
      .input(z.object({ userId: z.number(), surahNumber: z.number(), ayahNumber: z.number() }))
      .query(async ({ input }) => {
        return await db.isFavorite(input.userId, input.surahNumber, input.ayahNumber);
      }),
  }),

  // Bookmarks endpoints
  bookmarks: router({
    add: publicProcedure
      .input(
        z.object({
          userId: z.number(),
          surahNumber: z.number(),
          ayahNumber: z.number(),
          bookmarkName: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.addBookmark(input.userId, input.surahNumber, input.ayahNumber, input.bookmarkName);
        return { success: true };
      }),

    remove: publicProcedure
      .input(z.object({ bookmarkId: z.number() }))
      .mutation(async ({ input }) => {
        await db.removeBookmark(input.bookmarkId);
        return { success: true };
      }),

    list: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return await db.getUserBookmarks(input.userId);
      }),
  }),

  // User preferences endpoints
  preferences: router({
    get: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return await db.getUserPreferences(input.userId);
      }),

    update: publicProcedure
      .input(
        z.object({
          userId: z.number(),
          fontSize: z.number().optional(),
          reciterPreference: z.string().optional(),
          darkMode: z.boolean().optional(),
          showTafsir: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { userId, ...preferences } = input;
        await db.updateUserPreferences(userId, preferences);
        return { success: true };
      }),
  }),

  // Search history endpoints
  history: router({
    add: publicProcedure
      .input(z.object({ userId: z.number(), query: z.string() }))
      .mutation(async ({ input }) => {
        await db.addSearchHistory(input.userId, input.query);
        return { success: true };
      }),

    list: publicProcedure
      .input(z.object({ userId: z.number(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getSearchHistory(input.userId, input.limit);
      }),
  }),
});

export type AppRouter = typeof appRouter;
