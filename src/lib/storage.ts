import type {
  AppSettings,
  BookmarkItem,
  QuranReadingProgress,
  TasbihHistoryEntry,
  TasbihPreset,
} from '../types';

export const DEFAULT_LOCATION_PRESETS = [
  { id: 'dhaka', nameEn: 'Dhaka', nameBn: 'ঢাকা', country: 'Bangladesh', lat: 23.8103, lng: 90.4125, timezone: 'Asia/Dhaka' },
  { id: 'chattogram', nameEn: 'Chattogram', nameBn: 'চট্টগ্রাম', country: 'Bangladesh', lat: 22.3569, lng: 91.7832, timezone: 'Asia/Dhaka' },
  { id: 'sylhet', nameEn: 'Sylhet', nameBn: 'সিলেট', country: 'Bangladesh', lat: 24.8949, lng: 91.8687, timezone: 'Asia/Dhaka' },
  { id: 'rajshahi', nameEn: 'Rajshahi', nameBn: 'রাজশাহী', country: 'Bangladesh', lat: 24.3745, lng: 88.6042, timezone: 'Asia/Dhaka' },
  { id: 'khulna', nameEn: 'Khulna', nameBn: 'খুলনা', country: 'Bangladesh', lat: 22.8456, lng: 89.5403, timezone: 'Asia/Dhaka' },
  { id: 'barishal', nameEn: 'Barishal', nameBn: 'বরিশাল', country: 'Bangladesh', lat: 22.701, lng: 90.3535, timezone: 'Asia/Dhaka' },
  { id: 'rangpur', nameEn: 'Rangpur', nameBn: 'রংপুর', country: 'Bangladesh', lat: 25.7439, lng: 89.2752, timezone: 'Asia/Dhaka' },
  { id: 'mymensingh', nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ', country: 'Bangladesh', lat: 24.7471, lng: 90.4203, timezone: 'Asia/Dhaka' },
  { id: 'makkah', nameEn: 'Makkah', nameBn: 'মক্কা মুকাররমা', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, timezone: 'Asia/Riyadh' },
  { id: 'madinah', nameEn: 'Madinah', nameBn: 'মদিনা মুনাওয়ারা', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6112, timezone: 'Asia/Riyadh' },
  { id: 'london', nameEn: 'London', nameBn: 'লন্ডন', country: 'United Kingdom', lat: 51.5072, lng: -0.1276, timezone: 'Europe/London' },
  { id: 'kolkata', nameEn: 'Kolkata', nameBn: 'কলকাতা', country: 'India', lat: 22.5726, lng: 88.3639, timezone: 'Asia/Kolkata' },
  { id: 'kualalumpur', nameEn: 'Kuala Lumpur', nameBn: 'কুয়ালালামপুর', country: 'Malaysia', lat: 3.139, lng: 101.6869, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'nyc', nameEn: 'New York', nameBn: 'নিউ ইয়র্ক', country: 'United States', lat: 40.7128, lng: -74.006, timezone: 'America/New_York' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'bn',
  location: DEFAULT_LOCATION_PRESETS[0],
  calcMethod: 1, // University of Islamic Sciences, Karachi (standard in Bangladesh)
  asrSchool: 1, // Hanafi
  reciter: 'ar.alafasy',
  arabicFontSize: 28,
  showWordByWord: false,
  showEnglishTranslation: true,
  azanNotifications: false,
  vibrationEnabled: true,
};

export const DEFAULT_PROGRESS: QuranReadingProgress = {
  lastSurah: 1,
  lastSurahName: 'Al-Faatiha',
  lastAyah: 1,
  totalAyahsRead: 0,
  readSurahs: [],
  updatedAt: new Date().toISOString(),
};

const KEYS = {
  settings: 'noor_settings_v1',
  bookmarks: 'noor_bookmarks_v1',
  progress: 'noor_quran_progress_v1',
  tasbihHistory: 'noor_tasbih_history_v1',
  tasbihCustom: 'noor_tasbih_custom_v1',
  tasbihLifetime: 'noor_tasbih_lifetime_v1',
  tasbihCurrent: 'noor_tasbih_current_v1',
  amalByDate: 'noor_amal_by_date_v1',
};

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

export const storage = {
  getSettings: (): AppSettings => ({
    ...DEFAULT_SETTINGS,
    ...loadJson<Partial<AppSettings>>(KEYS.settings, {}),
  }),
  setSettings: (s: AppSettings) => saveJson(KEYS.settings, s),

  getBookmarks: (): BookmarkItem[] => loadJson<BookmarkItem[]>(KEYS.bookmarks, []),
  setBookmarks: (b: BookmarkItem[]) => saveJson(KEYS.bookmarks, b),

  getProgress: (): QuranReadingProgress => ({
    ...DEFAULT_PROGRESS,
    ...loadJson<Partial<QuranReadingProgress>>(KEYS.progress, {}),
  }),
  setProgress: (p: QuranReadingProgress) => saveJson(KEYS.progress, p),

  getTasbihHistory: (): TasbihHistoryEntry[] => loadJson<TasbihHistoryEntry[]>(KEYS.tasbihHistory, []),
  setTasbihHistory: (h: TasbihHistoryEntry[]) => saveJson(KEYS.tasbihHistory, h),

  getTasbihCustom: (): TasbihPreset[] => loadJson<TasbihPreset[]>(KEYS.tasbihCustom, []),
  setTasbihCustom: (c: TasbihPreset[]) => saveJson(KEYS.tasbihCustom, c),

  getTasbihLifetime: (): number => loadJson<number>(KEYS.tasbihLifetime, 0),
  setTasbihLifetime: (n: number) => saveJson(KEYS.tasbihLifetime, n),

  getTasbihCurrent: (): { presetId: string; count: number; target: number } =>
    loadJson(KEYS.tasbihCurrent, { presetId: 'subhanallah', count: 0, target: 33 }),
  setTasbihCurrent: (v: { presetId: string; count: number; target: number }) =>
    saveJson(KEYS.tasbihCurrent, v),

  getAmalForDate: (date: string): string[] => {
    const map = loadJson<Record<string, string[]>>(KEYS.amalByDate, {});
    return map[date] || [];
  },
  setAmalForDate: (date: string, ids: string[]) => {
    const map = loadJson<Record<string, string[]>>(KEYS.amalByDate, {});
    map[date] = ids;
    saveJson(KEYS.amalByDate, map);
  },

  exportAllBackup: (): string => {
    const payload = {
      app: 'Noor-e-Wahi',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        settings: storage.getSettings(),
        bookmarks: storage.getBookmarks(),
        progress: storage.getProgress(),
        tasbihHistory: storage.getTasbihHistory(),
        tasbihCustom: storage.getTasbihCustom(),
        tasbihLifetime: storage.getTasbihLifetime(),
        tasbihCurrent: storage.getTasbihCurrent(),
        amalByDate: loadJson<Record<string, string[]>>(KEYS.amalByDate, {}),
      },
    };
    return JSON.stringify(payload, null, 2);
  },

  importBackup: (rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed || parsed.app !== 'Noor-e-Wahi' || !parsed.data) {
        return { ok: false, message: 'Invalid Noor-e-Wahi backup file format.' };
      }
      const d = parsed.data;
      if (d.settings) storage.setSettings({ ...DEFAULT_SETTINGS, ...d.settings });
      if (Array.isArray(d.bookmarks)) storage.setBookmarks(d.bookmarks);
      if (d.progress) storage.setProgress({ ...DEFAULT_PROGRESS, ...d.progress });
      if (Array.isArray(d.tasbihHistory)) storage.setTasbihHistory(d.tasbihHistory);
      if (Array.isArray(d.tasbihCustom)) storage.setTasbihCustom(d.tasbihCustom);
      if (typeof d.tasbihLifetime === 'number') storage.setTasbihLifetime(d.tasbihLifetime);
      if (d.tasbihCurrent) storage.setTasbihCurrent(d.tasbihCurrent);
      if (d.amalByDate && typeof d.amalByDate === 'object') saveJson(KEYS.amalByDate, d.amalByDate);
      return { ok: true, message: 'Backup restored successfully.' };
    } catch {
      return { ok: false, message: 'Could not parse backup JSON file.' };
    }
  },
};

// --- IndexedDB Offline Cache for Quran Surahs & Hadith Chapters ---
const DB_NAME = 'noor_e_wahi_offline';
const DB_VERSION = 1;
const STORE_NAME = 'cache_entries';

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export interface OfflineEntry<T = unknown> {
  key: string;
  category: 'quran' | 'hadith';
  label: string;
  savedAt: string;
  sizeBytes: number;
  data: T;
}

export const offlineDb = {
  async put<T>(key: string, category: 'quran' | 'hadith', label: string, data: T): Promise<void> {
    const db = await openOfflineDb();
    const serialized = JSON.stringify(data);
    const entry: OfflineEntry<T> = {
      key,
      category,
      label,
      savedAt: new Date().toISOString(),
      sizeBytes: serialized.length,
      data,
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async get<T>(key: string): Promise<T | null> {
    try {
      const db = await openOfflineDb();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result ? (req.result.data as T) : null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  },

  async listMeta(): Promise<Array<Omit<OfflineEntry, 'data'>>> {
    try {
      const db = await openOfflineDb();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => {
          const items = (req.result || []) as OfflineEntry[];
          resolve(
            items.map(({ key, category, label, savedAt, sizeBytes }) => ({
              key,
              category,
              label,
              savedAt,
              sizeBytes,
            }))
          );
        };
        req.onerror = () => resolve([]);
      });
    } catch {
      return [];
    }
  },

  async remove(key: string): Promise<void> {
    const db = await openOfflineDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async clearAll(): Promise<void> {
    const db = await openOfflineDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },
};
