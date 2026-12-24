export type AppTab =
  | 'dashboard'
  | 'quran'
  | 'hadith'
  | 'prayer'
  | 'worship'
  | 'masail'
  | 'library'
  | 'ghazals'
  | 'ai'
  | 'search'
  | 'settings';

export type LanguageMode = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan' | string;
}

export interface AyahItem {
  number: number;
  numberInSurah: number;
  juz: number;
  page: number;
  sajda: boolean;
  arabic: string;
  bengali: string;
  english: string;
  audio: string;
}

export interface SurahDetail {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  reciter: string;
  sourceAttribution: string;
  ayahs: AyahItem[];
}

export interface WordItem {
  position: number;
  arabic: string;
  meaning: string;
  transliteration: string;
  lang: string;
}

export interface WbwVerse {
  verseKey: string;
  verseNumber: number;
  words: WordItem[];
}

export interface TafsirResult {
  verseKey: string;
  tafsirs: Array<{ source: string; lang: string; text: string }>;
}

export interface HadithCollectionMeta {
  id: string;
  nameEn: string;
  nameBn: string;
  nameAr: string;
  compiler: string;
  descriptionBn: string;
  descriptionEn: string;
  authenticityNote: string;
}

export interface HadithSectionMeta {
  id: number;
  name: string;
  first: number | null;
  last: number | null;
}

export interface HadithEntry {
  hadithNumber: number;
  arabic: string;
  bengali: string;
  english: string;
  grades: Array<{ name: string; grade: string }>;
  reference: { book: number; hadith: number };
}

export interface HadithChapterPayload {
  collection: string;
  section: number;
  sectionName: string;
  bengaliAvailable: boolean;
  sourceAttribution: string;
  hadiths: HadithEntry[];
}

export interface LocationPreset {
  id: string;
  nameEn: string;
  nameBn: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
}

export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  Imsak?: string;
}

export interface BookmarkItem {
  id: string;
  type: 'quran' | 'hadith' | 'dua' | 'masail';
  title: string;
  subtitle: string;
  reference: string;
  arabic?: string;
  savedAt: string;
}

export interface TasbihPreset {
  id: string;
  arabic: string;
  transliterationBn: string;
  transliterationEn: string;
  meaningBn: string;
  meaningEn: string;
  defaultTarget: number;
  source: string;
  isCustom?: boolean;
}

export interface TasbihHistoryEntry {
  date: string; // YYYY-MM-DD
  count: number;
  completedTargets: number;
  byPreset: Record<string, number>;
}

export interface DailyAmalTask {
  id: string;
  titleBn: string;
  titleEn: string;
  timeWindowBn: string;
  timeWindowEn: string;
}

export interface QuranReadingProgress {
  lastSurah: number;
  lastSurahName: string;
  lastAyah: number;
  totalAyahsRead: number;
  readSurahs: number[];
  updatedAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  language: LanguageMode;
  location: LocationPreset;
  calcMethod: number; // Aladhan method ID (1 = Karachi / BD standard)
  asrSchool: number; // 1 = Hanafi, 0 = Shafi
  reciter: string;
  arabicFontSize: number;
  showWordByWord: boolean;
  showEnglishTranslation: boolean;
  azanNotifications: boolean;
  vibrationEnabled: boolean;
}

export interface AiReference {
  type: 'Quran' | 'Hadith' | 'Scholarly View' | 'Fiqh Note';
  source: string;
  grading: string;
  excerpt: string;
}

export interface AiAnswerPayload {
  summary: string;
  detailedExplanation: string;
  certaintyLevel:
    | 'Established Consensus'
    | 'Scholarly Difference'
    | 'Verification Needed'
    | 'Uncertain / Out of Scope';
  references: AiReference[];
  madhhabDifferences?: string;
  scholarNote: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  answer?: AiAnswerPayload;
  timestamp: string;
  error?: string;
}

export interface DuaItem {
  id: string;
  category:
    | 'morning-evening'
    | 'after-salah'
    | 'sleep-wake'
    | 'eating'
    | 'travel'
    | 'istighfar'
    | 'darood'
    | 'ramadan'
    | 'friday'
    | 'masnun';
  titleBn: string;
  titleEn: string;
  arabic: string;
  pronunciationBn: string;
  meaningBn: string;
  meaningEn: string;
  source: string;
  virtueQuestionAnswerBn: string;
  virtueEn: string;
  whenAndHowBn: string;
  whenAndHowEn: string;
  recommendedCount?: number;
}

export interface MasailItem {
  id: string;
  category: string;
  questionBn: string;
  questionEn: string;
  answerBn: string;
  answerEn: string;
  source: string;
  madhhabNotesBn?: string;
  madhhabNotesEn?: string;
  rulingType: 'Fard / Wajib' | 'Sunnah / Mustahabb' | 'Halal / Permissible' | 'Haram / Prohibited' | 'Scholarly Discussion';
}

export interface KnowledgeArticle {
  id: string;
  category: 'prophets' | 'sahaba' | 'caliphs' | 'history' | 'scholars' | 'events' | 'akhlaq' | 'parenting' | 'lessons';
  titleBn: string;
  titleEn: string;
  eraOrSubtitle: string;
  summaryBn: string;
  summaryEn: string;
  bodyBn: string[];
  bodyEn: string[];
  sources: string[];
  lessonsBn: string[];
}

export interface GhazalEntry {
  id: string;
  title: string;
  artist: string;
  groupOrLabel: string;
  language: 'Bengali' | 'Arabic' | 'Urdu' | 'English' | 'Turkish';
  country: string;
  category: 'Hamd' | 'Naat' | 'Islamic Ghazal' | 'Nasheed' | 'Ramadan';
  noteBn: string;
  officialSearchUrl: string;
  platformName: string;
}

export interface IslamicOccasion {
  id: string;
  nameBn: string;
  nameEn: string;
  hijriDate: string;
  hijriMonth: number;
  hijriDay: number;
  significanceBn: string;
  significanceEn: string;
  recommendedAmalBn: string;
}
