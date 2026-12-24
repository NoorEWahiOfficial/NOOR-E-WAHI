import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Shared Gemini client per SDK guidelines
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

// Lightweight in-memory TTL cache to reduce upstream latency & rate limits
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}
const cache = new Map<string, CacheEntry<unknown>>();
const CACHE_MAX = 400;

function getCache<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache<T>(key: string, data: T, ttlMs: number): void {
  if (cache.size >= CACHE_MAX) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 15000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Noor-e-Wahi/1.0',
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

const VALID_HADITH_COLLECTIONS = new Set([
  'bukhari',
  'muslim',
  'abudawud',
  'tirmidhi',
  'nasai',
  'ibnmajah',
]);

const HADITH_COLLECTION_META = [
  {
    id: 'bukhari',
    nameEn: 'Sahih al-Bukhari',
    nameBn: 'সহীহ আল-বুখারী',
    nameAr: 'صحيح البخاري',
    compiler: 'Imam Muhammad ibn Ismail al-Bukhari (d. 256 AH)',
    descriptionBn: 'কুরআনের পরে সর্বাধিক বিশুদ্ধ হাদিস গ্রন্থ হিসেবে মুসলিম উম্মাহর ঐকমত্যে স্বীকৃত।',
    descriptionEn: 'Universally recognized as the most authentic collection of prophetic traditions after the Holy Quran.',
    authenticityNote: 'Sahih (Agreed Upon Collection)',
    benEdition: 'ben-bukhari',
    araEdition: 'ara-bukhari',
    engEdition: 'eng-bukhari',
  },
  {
    id: 'muslim',
    nameEn: 'Sahih Muslim',
    nameBn: 'সহীহ মুসলিম',
    nameAr: 'صحيح مسلم',
    compiler: 'Imam Muslim ibn al-Hajjaj (d. 261 AH)',
    descriptionBn: 'সহীহ আল-বুখারীর পর সর্বাধিক বিশুদ্ধ হাদিস সংকলন; বিন্যাস ও সনদ যাচাইয়ে অতুলনীয়।',
    descriptionEn: 'Second most authentic collection, renowned for its rigorous chain verification and clear thematic grouping.',
    authenticityNote: 'Sahih (Agreed Upon Collection)',
    benEdition: 'ben-muslim',
    araEdition: 'ara-muslim',
    engEdition: 'eng-muslim',
  },
  {
    id: 'abudawud',
    nameEn: 'Sunan Abu Dawood',
    nameBn: 'সুনান আবু দাউদ',
    nameAr: 'سنن أبي داود',
    compiler: 'Imam Abu Dawood Sulayman al-Sijistani (d. 275 AH)',
    descriptionBn: 'ইসলামী ফিকহ ও আহকাম-সম্পর্কিত হাদিসের অন্যতম প্রধান সংকলন।',
    descriptionEn: 'Primary legal tradition collection concentrating on jurisprudence (Ahkam) and practical rulings.',
    authenticityNote: 'Mixed — check individual grading',
    benEdition: 'ben-abudawud',
    araEdition: 'ara-abudawud',
    engEdition: 'eng-abudawud',
  },
  {
    id: 'tirmidhi',
    nameEn: "Jami' at-Tirmidhi",
    nameBn: 'জামে আত-তিরমিযী',
    nameAr: 'جامع الترمذي',
    compiler: 'Imam Abu Isa Muhammad at-Tirmidhi (d. 279 AH)',
    descriptionBn: 'প্রতিটি হাদিসের মান (সহীহ/হাসান/যঈফ) এবং ফিকহী মতামত উল্লেখের জন্য প্রসিদ্ধ।',
    descriptionEn: 'Celebrated for noting authenticity gradings and comparing rulings across recognized jurists.',
    authenticityNote: 'Mixed — check individual grading',
    benEdition: 'ben-tirmidhi',
    araEdition: 'ara-tirmidhi',
    engEdition: 'eng-tirmidhi',
  },
  {
    id: 'nasai',
    nameEn: "Sunan an-Nasa'i",
    nameBn: 'সুনান আন-নাসাঈ',
    nameAr: 'سنن النسائي',
    compiler: "Imam Ahmad ibn Shu'ayb an-Nasa'i (d. 303 AH)",
    descriptionBn: 'বর্ণনাকারী যাচাইয়ে অত্যন্ত কঠোর নীতিমালার জন্য সুনান গ্রন্থগুলোর মধ্যে বিশিষ্ট।',
    descriptionEn: 'Distinguished among the Sunan works for its stringent standards in evaluating narrators.',
    authenticityNote: 'Mixed — check individual grading',
    benEdition: 'ben-nasai',
    araEdition: 'ara-nasai',
    engEdition: 'eng-nasai',
  },
  {
    id: 'ibnmajah',
    nameEn: 'Sunan Ibn Majah',
    nameBn: 'সুনান ইবনে মাজাহ',
    nameAr: 'سنن ابن ماجه',
    compiler: 'Imam Muhammad ibn Yazid Ibn Majah (d. 273 AH)',
    descriptionBn: 'কুতুবে সিত্তাহর ষষ্ঠ গ্রন্থ; সংক্ষিপ্ত ও সুবিন্যস্ত অধ্যায় বিন্যাসের জন্য সুপরিচিত।',
    descriptionEn: 'Sixth book of the Kutub al-Sittah, valued for its concise chapter arrangement and unique reports.',
    authenticityNote: 'Mixed — check individual grading',
    benEdition: 'ben-ibnmajah',
    araEdition: 'ara-ibnmajah',
    engEdition: 'eng-ibnmajah',
  },
];

const RECITERS = new Set([
  'ar.alafasy',
  'ar.husary',
  'ar.abdurrahmaansudais',
  'ar.abdulbasitmurattal',
  'ar.minshawi',
]);

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Allow Capacitor Android WebView origin to reach /api/* over HTTPS
  const ALLOWED_ORIGINS = new Set([
    'https://localhost',
    'capacitor://localhost',
    'http://localhost',
    'http://localhost:3000',
  ]);
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'Noor-e-Wahi API' });
  });

  // --- HOLY QURAN API (AlQuran Cloud + Quran.com v4) ---
  app.get('/api/quran/surahs', async (_req: Request, res: Response) => {
    const key = 'quran:surahs';
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    try {
      const json = await fetchJsonWithTimeout<{ code: number; data: unknown }>(
        'https://api.alquran.cloud/v1/surah'
      );
      setCache(key, json.data, 24 * 60 * 60 * 1000);
      res.json(json.data);
    } catch (err) {
      res.status(502).json({
        error: 'Unable to load Surah index from AlQuran Cloud API.',
        detail: err instanceof Error ? err.message : 'Network error',
      });
    }
  });

  app.get('/api/quran/surah/:number', async (req: Request, res: Response) => {
    const num = Number(req.params.number);
    if (!Number.isInteger(num) || num < 1 || num > 114) {
      return res.status(400).json({ error: 'Surah number must be between 1 and 114.' });
    }
    const reciterParam = String(req.query.reciter || 'ar.alafasy');
    const reciter = RECITERS.has(reciterParam) ? reciterParam : 'ar.alafasy';
    const key = `quran:surah:${num}:${reciter}`;
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    try {
      const editions = `quran-uthmani,bn.bengali,en.sahih,${reciter}`;
      const json = await fetchJsonWithTimeout<{
        data: Array<{
          number: number;
          name: string;
          englishName: string;
          englishNameTranslation: string;
          revelationType: string;
          numberOfAyahs: number;
          ayahs: Array<{
            number: number;
            numberInSurah: number;
            juz: number;
            page: number;
            hizbQuarter: number;
            sajda: boolean | object;
            text: string;
            audio?: string;
          }>;
        }>;
      }>(`https://api.alquran.cloud/v1/surah/${num}/editions/${editions}`, 20000);

      if (!Array.isArray(json.data) || json.data.length < 3) {
        throw new Error('Incomplete editions response from AlQuran Cloud.');
      }

      const [arEd, bnEd, enEd, audioEd] = json.data;
      const merged = {
        number: arEd.number,
        name: arEd.name,
        englishName: arEd.englishName,
        englishNameTranslation: arEd.englishNameTranslation,
        revelationType: arEd.revelationType,
        numberOfAyahs: arEd.numberOfAyahs,
        reciter,
        sourceAttribution:
          'AlQuran Cloud API (Uthmani Script · Bengali: Muhiuddin Khan · English: Sahih International)',
        ayahs: arEd.ayahs.map((a, idx) => ({
          number: a.number,
          numberInSurah: a.numberInSurah,
          juz: a.juz,
          page: a.page,
          sajda: Boolean(a.sajda),
          arabic: a.text,
          bengali: bnEd.ayahs[idx]?.text ?? '',
          english: enEd.ayahs[idx]?.text ?? '',
          audio: audioEd?.ayahs[idx]?.audio ?? '',
        })),
      };
      setCache(key, merged, 12 * 60 * 60 * 1000);
      res.json(merged);
    } catch (err) {
      res.status(502).json({
        error: 'Unable to load Surah text from verified Quran database.',
        detail: err instanceof Error ? err.message : 'Network error',
      });
    }
  });

  app.get('/api/quran/wbw/:surah', async (req: Request, res: Response) => {
    const surah = Number(req.params.surah);
    if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
      return res.status(400).json({ error: 'Surah number must be between 1 and 114.' });
    }
    const key = `quran:wbw:${surah}`;
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    try {
      const json = await fetchJsonWithTimeout<{
        verses: Array<{
          verse_key: string;
          verse_number: number;
          words: Array<{
            id: number;
            position: number;
            char_type_name: string;
            text_uthmani?: string;
            translation?: { text?: string; language_name?: string };
            transliteration?: { text?: string };
          }>;
        }>;
      }>(
        `https://api.quran.com/api/v4/verses/by_chapter/${surah}?language=bn&words=true&word_fields=text_uthmani&per_page=300`,
        20000
      );

      const formatted = json.verses.map((v) => ({
        verseKey: v.verse_key,
        verseNumber: v.verse_number,
        words: v.words
          .filter((w) => w.char_type_name === 'word')
          .map((w) => ({
            position: w.position,
            arabic: w.text_uthmani ?? '',
            meaning: w.translation?.text ?? '',
            transliteration: w.transliteration?.text ?? '',
            lang: w.translation?.language_name ?? 'bengali',
          })),
      }));

      const payload = {
        surah,
        source: 'Quran.com API v4 (Word-by-Word Bengali)',
        verses: formatted,
      };
      setCache(key, payload, 24 * 60 * 60 * 1000);
      res.json(payload);
    } catch (err) {
      res.status(502).json({
        error: 'Word-by-word data is temporarily unavailable.',
        detail: err instanceof Error ? err.message : 'Network error',
      });
    }
  });

  app.get('/api/quran/tafsir/:surah/:ayah', async (req: Request, res: Response) => {
    const surah = Number(req.params.surah);
    const ayah = Number(req.params.ayah);
    if (
      !Number.isInteger(surah) ||
      surah < 1 ||
      surah > 114 ||
      !Number.isInteger(ayah) ||
      ayah < 1
    ) {
      return res.status(400).json({ error: 'Invalid Surah or Ayah reference.' });
    }
    const verseKey = `${surah}:${ayah}`;
    const key = `quran:tafsir:${verseKey}`;
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    // Try Bengali Tafsir Ahsanul Bayaan (165), then Tafsir Abu Bakr Zakaria (166), then Ibn Kathir English (169)
    const candidates = [
      { id: 165, label: 'Tafsir Ahsanul Bayaan (Bengali)', lang: 'bn' },
      { id: 166, label: 'Tafsir Abu Bakr Zakaria (Bengali)', lang: 'bn' },
      { id: 164, label: 'Tafsir Ibn Kathir (Bengali)', lang: 'bn' },
      { id: 169, label: 'Tafsir Ibn Kathir (English)', lang: 'en' },
    ];

    const results: Array<{ source: string; lang: string; text: string }> = [];
    for (const c of candidates) {
      try {
        const json = await fetchJsonWithTimeout<{
          tafsir?: { text?: string; resource_name?: string };
        }>(`https://api.quran.com/api/v4/tafsirs/${c.id}/by_ayah/${verseKey}`, 10000);
        const rawText = json.tafsir?.text?.trim();
        if (rawText) {
          // Strip HTML tags safely on server so client renders clean plain text paragraphs
          const cleaned = rawText
            .replace(/<\/?(p|div|br|h[1-6]|li)[^>]*>/gi, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/\n{3,}/g, '\n\n')
            .trim();
          results.push({
            source: json.tafsir?.resource_name || c.label,
            lang: c.lang,
            text: cleaned,
          });
          if (results.length >= 2 || c.lang === 'bn') break;
        }
      } catch {
        // Try next candidate
      }
    }

    if (results.length === 0) {
      return res.status(404).json({
        error: 'Tafsir for this verse is currently unavailable from the verified Tafsir API.',
      });
    }

    const payload = { verseKey, tafsirs: results };
    setCache(key, payload, 24 * 60 * 60 * 1000);
    res.json(payload);
  });

  app.get('/api/quran/search', async (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) {
      return res.json({ count: 0, matches: [] });
    }
    const hasBengali = /[\u0980-\u09FF]/.test(q);
    const edition = hasBengali ? 'bn.bengali' : 'en.sahih';
    const key = `quran:search:${edition}:${q.toLowerCase()}`;
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    try {
      const json = await fetchJsonWithTimeout<{
        data?: {
          count?: number;
          matches?: Array<{
            number: number;
            numberInSurah: number;
            text: string;
            edition: { identifier: string; name: string };
            surah: {
              number: number;
              name: string;
              englishName: string;
              englishNameTranslation: string;
            };
          }>;
        };
      }>(
        `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/${edition}`,
        15000
      );
      const matches = (json.data?.matches || []).slice(0, 30);
      const payload = { count: json.data?.count || matches.length, edition, matches };
      setCache(key, payload, 15 * 60 * 1000);
      res.json(payload);
    } catch {
      res.json({ count: 0, edition, matches: [] });
    }
  });

  // --- SIX MAJOR HADITH COLLECTIONS (fawazahmed0/hadith-api CDN) ---
  app.get('/api/hadith/collections', (_req: Request, res: Response) => {
    res.json(HADITH_COLLECTION_META);
  });

  app.get('/api/hadith/:collection/sections', async (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    if (!VALID_HADITH_COLLECTIONS.has(collection)) {
      return res.status(400).json({ error: 'Unknown Hadith collection.' });
    }
    const key = `hadith:sections:${collection}`;
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    try {
      const infoJson = await fetchJsonWithTimeout<{
        metadata?: {
          name?: string;
          sections?: Record<string, string>;
          section_details?: Record<string, { hadithnumber_first: number; hadithnumber_last: number }>;
        };
      }>(
        `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-${collection}/info.min.json`,
        15000
      );

      // info.min.json may not exist for every edition; fallback to reading sections list from metadata JSON
      const sectionsObj = infoJson.metadata?.sections || {};
      const details = infoJson.metadata?.section_details || {};
      const sections = Object.entries(sectionsObj)
        .filter(([id, name]) => Number(id) > 0 && Boolean(name))
        .map(([id, name]) => ({
          id: Number(id),
          name,
          first: details[id]?.hadithnumber_first ?? null,
          last: details[id]?.hadithnumber_last ?? null,
        }));

      if (sections.length > 0) {
        setCache(key, sections, 24 * 60 * 60 * 1000);
        return res.json(sections);
      }
      throw new Error('Empty sections list');
    } catch {
      try {
        const meta = await fetchJsonWithTimeout<{
          metadata?: {
            sections?: Record<string, string>;
            section_details?: Record<string, { hadithnumber_first: number; hadithnumber_last: number }>;
          };
        }>(
          `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-${collection}/sections/0.min.json`,
          15000
        );
        const sectionsObj = meta.metadata?.sections || {};
        const details = meta.metadata?.section_details || {};
        const sections = Object.entries(sectionsObj)
          .filter(([id, name]) => Number(id) > 0 && Boolean(name))
          .map(([id, name]) => ({
            id: Number(id),
            name,
            first: details[id]?.hadithnumber_first ?? null,
            last: details[id]?.hadithnumber_last ?? null,
          }));
        setCache(key, sections, 24 * 60 * 60 * 1000);
        return res.json(sections);
      } catch (err) {
        return res.status(502).json({
          error: 'Unable to load chapter list from Hadith CDN.',
          detail: err instanceof Error ? err.message : 'Network error',
        });
      }
    }
  });

  app.get('/api/hadith/:collection/section/:section', async (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    const section = Number(req.params.section);
    if (!VALID_HADITH_COLLECTIONS.has(collection) || !Number.isInteger(section) || section < 1) {
      return res.status(400).json({ error: 'Invalid Hadith collection or chapter number.' });
    }
    const key = `hadith:section:${collection}:${section}`;
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    const base = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
    try {
      const [araRes, engRes, benRes] = await Promise.allSettled([
        fetchJsonWithTimeout<{
          metadata?: { name?: string; section?: Record<string, string> };
          hadiths: Array<{
            hadithnumber: number;
            arabicnumber?: number;
            text: string;
            grades?: Array<{ name: string; grade: string }>;
            reference?: { book: number; hadith: number };
          }>;
        }>(`${base}/ara-${collection}/sections/${section}.min.json`, 15000),
        fetchJsonWithTimeout<{
          metadata?: { name?: string; section?: Record<string, string> };
          hadiths: Array<{
            hadithnumber: number;
            arabicnumber?: number;
            text: string;
            grades?: Array<{ name: string; grade: string }>;
            reference?: { book: number; hadith: number };
          }>;
        }>(`${base}/eng-${collection}/sections/${section}.min.json`, 15000),
        fetchJsonWithTimeout<{
          metadata?: { name?: string; section?: Record<string, string> };
          hadiths: Array<{
            hadithnumber: number;
            text: string;
            grades?: Array<{ name: string; grade: string }>;
            reference?: { book: number; hadith: number };
          }>;
        }>(`${base}/ben-${collection}/sections/${section}.min.json`, 15000),
      ]);

      const engData = engRes.status === 'fulfilled' ? engRes.value : null;
      const araData = araRes.status === 'fulfilled' ? araRes.value : null;
      const benData = benRes.status === 'fulfilled' ? benRes.value : null;

      if (!engData && !benData && !araData) {
        return res.status(502).json({ error: 'Unable to fetch Hadith chapter from CDN.' });
      }

      const araMap = new Map<number, string>();
      for (const h of araData?.hadiths || []) {
        araMap.set(h.hadithnumber, h.text);
      }
      const benMap = new Map<number, string>();
      for (const h of benData?.hadiths || []) {
        benMap.set(h.hadithnumber, h.text);
      }
      const primaryList = engData?.hadiths || benData?.hadiths || araData?.hadiths || [];

      const merged = {
        collection,
        section,
        sectionName:
          engData?.metadata?.section?.[String(section)] ||
          benData?.metadata?.section?.[String(section)] ||
          `Chapter ${section}`,
        bengaliAvailable: Boolean(benData && benData.hadiths.length > 0),
        sourceAttribution: 'fawazahmed0/hadith-api (Verified open Hadith editions)',
        hadiths: primaryList.slice(0, 60).map((h) => ({
          hadithNumber: h.hadithnumber,
          arabic: araMap.get(h.hadithnumber) || '',
          bengali: benMap.get(h.hadithnumber) || '',
          english: engData ? h.text : '',
          grades: h.grades || [],
          reference: h.reference || { book: section, hadith: h.hadithnumber },
        })),
      };
      setCache(key, merged, 12 * 60 * 60 * 1000);
      res.json(merged);
    } catch (err) {
      res.status(502).json({
        error: 'Unable to load Hadith chapter.',
        detail: err instanceof Error ? err.message : 'Network error',
      });
    }
  });

  // --- PRAYER TIMES, HIJRI CALENDAR & QIBLA (Aladhan API) ---
  app.get('/api/prayer/timings', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const method = Number(req.query.method ?? 1); // 1 = Karachi (widely used in Bangladesh)
    const school = Number(req.query.school ?? 1); // 1 = Hanafi (standard in Bangladesh)
    const dateParam = String(req.query.date || '');

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
    }

    const now = new Date();
    const formattedDate =
      dateParam && /^\d{2}-\d{2}-\d{4}$/.test(dateParam)
        ? dateParam
        : `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;

    const key = `prayer:timings:${lat.toFixed(2)}:${lng.toFixed(2)}:${method}:${school}:${formattedDate}`;
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    try {
      const json = await fetchJsonWithTimeout<{ data: unknown }>(
        `https://api.aladhan.com/v1/timings/${formattedDate}?latitude=${lat}&longitude=${lng}&method=${method}&school=${school}`,
        12000
      );
      setCache(key, json.data, 6 * 60 * 60 * 1000);
      res.json(json.data);
    } catch (err) {
      res.status(502).json({
        error: 'Unable to fetch prayer times from Aladhan API.',
        detail: err instanceof Error ? err.message : 'Network error',
      });
    }
  });

  app.get('/api/prayer/calendar', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const method = Number(req.query.method ?? 1);
    const school = Number(req.query.school ?? 1);
    const month = Number(req.query.month ?? new Date().getMonth() + 1);
    const year = Number(req.query.year ?? new Date().getFullYear());

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || month < 1 || month > 12 || year < 1900 || year > 2100) {
      return res.status(400).json({ error: 'Invalid calendar query parameters.' });
    }
    const key = `prayer:cal:${lat.toFixed(2)}:${lng.toFixed(2)}:${method}:${school}:${year}:${month}`;
    const cached = getCache<unknown>(key);
    if (cached) return res.json(cached);

    try {
      const json = await fetchJsonWithTimeout<{ data: unknown }>(
        `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${lat}&longitude=${lng}&method=${method}&school=${school}`,
        15000
      );
      setCache(key, json.data, 12 * 60 * 60 * 1000);
      res.json(json.data);
    } catch (err) {
      res.status(502).json({
        error: 'Unable to load monthly prayer calendar.',
        detail: err instanceof Error ? err.message : 'Network error',
      });
    }
  });

  app.get('/api/prayer/qibla', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ error: 'Valid coordinates required.' });
    }
    try {
      const json = await fetchJsonWithTimeout<{ data: { direction: number } }>(
        `https://api.aladhan.com/v1/qibla/${lat}/${lng}`,
        10000
      );
      res.json(json.data);
    } catch (err) {
      res.status(502).json({
        error: 'Unable to fetch Qibla direction from Aladhan API.',
        detail: err instanceof Error ? err.message : 'Network error',
      });
    }
  });

  // --- AI ISLAMIC QUESTION ANSWER SYSTEM (Gemini Interactions API) ---
  app.post('/api/ai/ask', async (req: Request, res: Response) => {
    const question = String(req.body?.question || '').trim();
    const preferredLanguage = String(req.body?.language || 'bn');
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

    if (!question || question.length < 3) {
      return res.status(400).json({ error: 'Please enter an Islamic question.' });
    }
    if (question.length > 2000) {
      return res.status(400).json({ error: 'Question is too long (max 2,000 characters).' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Please configure your key in Settings > Secrets to enable AI Islamic Q&A.',
      });
    }

    const langLabel =
      preferredLanguage === 'ar'
        ? 'Arabic (with Bengali clarification if helpful)'
        : preferredLanguage === 'en'
          ? 'English (clear and respectful)'
          : 'simple, accurate, clear Bengali (সহজ, প্রাঞ্জল ও প্রামাণ্য বাংলা)';

    const systemInstruction = `You are the scholarly research assistant inside Noor-e-Wahi (নূর-এ-ওহী), an Islamic knowledge platform dedicated to the highest standards of Islamic accuracy and honesty.

STRICT RULES (HIGHEST PRIORITY):
1. NEVER invent, fabricate, or approximate Quranic Arabic verses, Hadith texts, book/hadith numbers, or authenticity gradings. Only cite a specific Surah:Ayah or Hadith book/number if you are genuinely confident it is correct. If unsure of an exact Hadith number, state the collection name honestly and note that the exact number should be verified in the Hadith library—NEVER guess a number.
2. ALWAYS distinguish clearly between:
   - Established Quranic command (কুরআন)
   - Authentic (Sahih/Hasan) Hadith (সহীহ/হাসান হাদিস)
   - Weak/disputed narrations (যঈফ বা মতভেদপূর্ণ বর্ণনা)
   - Scholarly opinions / Madhhab differences (মাযহাবগত ও ফিকহী মতভেদ)
3. If a question asks for a personal, legal, medical, financial, inheritance, divorce (talaq), or complex Fatwa ruling, or if you do not know the answer with certainty, explicitly say so and advise consulting a qualified local Alim / Mufti / Islamic scholar.
4. Reply primarily in ${langLabel}. Respond politely to questions asked in Bengali, Arabic, or English.
5. Never claim divine authority or issue a binding Fatwa. You provide educational evidence-based Islamic information only.
6. Return clean JSON matching the requested schema.`;

    const contextBlock =
      history.length > 0
        ? `Previous context:\n${history
            .map((h: { role?: string; text?: string }) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${String(h.text || '').slice(0, 400)}`)
            .join('\n')}\n\n`
        : '';

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `${contextBlock}User Question: ${question}`,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: {
                type: 'string',
                description: 'Direct, respectful summary answer in the requested language.',
              },
              detailedExplanation: {
                type: 'string',
                description: 'Clear, structured explanation covering evidence and practical context.',
              },
              certaintyLevel: {
                type: 'string',
                enum: ['Established Consensus', 'Scholarly Difference', 'Verification Needed', 'Uncertain / Out of Scope'],
              },
              references: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    type: { type: 'string', enum: ['Quran', 'Hadith', 'Scholarly View', 'Fiqh Note'] },
                    source: { type: 'string', description: 'Exact Surah:Ayah or Hadith collection (never invent numbers)' },
                    grading: { type: 'string', description: 'Authenticity grading or note, e.g. Sahih / Consensus / Check Number' },
                    excerpt: { type: 'string', description: 'Brief accurate meaning or paraphrase (do not invent Arabic)' },
                  },
                  required: ['type', 'source', 'grading', 'excerpt'],
                },
              },
              madhhabDifferences: {
                type: 'string',
                description: 'Brief neutral summary of recognized scholarly/madhhab differences if relevant, otherwise empty string.',
              },
              scholarNote: {
                type: 'string',
                description: 'Reminder advising verification with authentic sources or consulting a qualified scholar when appropriate.',
              },
            },
            required: ['summary', 'detailedExplanation', 'certaintyLevel', 'references', 'scholarNote'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        throw new Error('Empty response received from AI model.');
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI request failed';
      res.status(502).json({
        error: 'Unable to generate an answer right now. Please try again shortly.',
        detail: msg,
      });
    }
  });

  // Mount Vite middleware in dev, or serve static build in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Noor-e-Wahi server running at http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start Noor-e-Wahi server:', err);
  process.exit(1);
});
