/**
 * Quran API Service
 * Integrates with multiple Quran APIs for data retrieval
 */

const QURAN_API_BASE = "https://api.alquran.cloud/v1";
const QURAN_API_ARABIC = "https://api.quran.com/api/v4";

interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface Ayah {
  number: number;
  text: string;
  surah: number;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajdah: boolean | null;
}

interface Tafsir {
  text: string;
  author: string;
}

interface Recitation {
  identifier: string;
  name: string;
  englishName: string;
}

/**
 * Get all Surahs
 */
export async function getAllSurahs(): Promise<Surah[]> {
  try {
    const response = await fetch(`${QURAN_API_BASE}/surah`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error("[Quran API] Error fetching Surahs:", error);
    return [];
  }
}

/**
 * Get specific Surah with all Ayahs
 */
export async function getSurahWithAyahs(surahNumber: number): Promise<{ surah: Surah; ayahs: Ayah[] } | null> {
  try {
    const response = await fetch(`${QURAN_API_BASE}/surah/${surahNumber}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data || null;
  } catch (error) {
    console.error(`[Quran API] Error fetching Surah ${surahNumber}:`, error);
    return null;
  }
}

/**
 * Get specific Ayah
 */
export async function getAyah(surahNumber: number, ayahNumber: number): Promise<Ayah | null> {
  try {
    const response = await fetch(`${QURAN_API_BASE}/ayah/${surahNumber}:${ayahNumber}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data || null;
  } catch (error) {
    console.error(`[Quran API] Error fetching Ayah ${surahNumber}:${ayahNumber}:`, error);
    return null;
  }
}

/**
 * Search for Ayahs by keyword
 */
export async function searchAyahs(keyword: string): Promise<Ayah[]> {
  try {
    const response = await fetch(`${QURAN_API_BASE}/search?q=${encodeURIComponent(keyword)}&language=ar`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data?.matches || [];
  } catch (error) {
    console.error("[Quran API] Error searching Ayahs:", error);
    return [];
  }
}

/**
 * Get Tafsir for specific Ayah
 */
export async function getTafsir(surahNumber: number, ayahNumber: number): Promise<Tafsir | null> {
  try {
    // Using Al-Tabari Tafsir
    const response = await fetch(
      `${QURAN_API_BASE}/tafsir/al-tabari/${surahNumber}:${ayahNumber}`
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    if (data.data) {
      return {
        text: data.data.text,
        author: "تفسير الطبري",
      };
    }
    return null;
  } catch (error) {
    console.error(`[Quran API] Error fetching Tafsir ${surahNumber}:${ayahNumber}:`, error);
    return null;
  }
}

/**
 * Get available reciters
 */
export async function getReciters(): Promise<Recitation[]> {
  try {
    const response = await fetch(`${QURAN_API_BASE}/recitations`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error("[Quran API] Error fetching Reciters:", error);
    return [];
  }
}

/**
 * Get audio URL for Ayah
 */
export async function getAyahAudio(surahNumber: number, ayahNumber: number, reciterId: number = 1): Promise<string | null> {
  try {
    const response = await fetch(
      `${QURAN_API_BASE}/ayah/${surahNumber}:${ayahNumber}/ar.alafasy`
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data?.audio || null;
  } catch (error) {
    console.error(`[Quran API] Error fetching Audio ${surahNumber}:${ayahNumber}:`, error);
    return null;
  }
}

/**
 * Get Surah audio
 */
export async function getSurahAudio(surahNumber: number, reciterId: number = 1): Promise<string | null> {
  try {
    const response = await fetch(
      `${QURAN_API_BASE}/surah/${surahNumber}/ar.alafasy`
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data?.audio || null;
  } catch (error) {
    console.error(`[Quran API] Error fetching Surah Audio ${surahNumber}:`, error);
    return null;
  }
}

/**
 * Get Juz (Part) with all Ayahs
 */
export async function getJuz(juzNumber: number): Promise<Ayah[] | null> {
  try {
    const response = await fetch(`${QURAN_API_BASE}/juz/${juzNumber}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data?.ayahs || null;
  } catch (error) {
    console.error(`[Quran API] Error fetching Juz ${juzNumber}:`, error);
    return null;
  }
}

/**
 * Get Hizb (Quarter) with all Ayahs
 */
export async function getHizb(hizbNumber: number): Promise<Ayah[] | null> {
  try {
    const response = await fetch(`${QURAN_API_BASE}/hizb/${hizbNumber}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data?.ayahs || null;
  } catch (error) {
    console.error(`[Quran API] Error fetching Hizb ${hizbNumber}:`, error);
    return null;
  }
}

/**
 * Get Manzil (Station) with all Ayahs
 */
export async function getManzil(manzilNumber: number): Promise<Ayah[] | null> {
  try {
    const response = await fetch(`${QURAN_API_BASE}/manzil/${manzilNumber}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    return data.data?.ayahs || null;
  } catch (error) {
    console.error(`[Quran API] Error fetching Manzil ${manzilNumber}:`, error);
    return null;
  }
}
