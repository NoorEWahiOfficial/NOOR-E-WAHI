import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  ChevronLeft,
  Download,
  Loader2,
  Pause,
  Play,
  Search,
  Sparkles,
  Volume2,
  X,
  Check,
  Info,
} from 'lucide-react';
import type {
  AppSettings,
  BookmarkItem,
  QuranReadingProgress,
  SurahDetail,
  SurahSummary,
  TafsirResult,
  WbwVerse,
} from '../types';
import { BENGALI_SURAH_NAMES, VERIFIED_SURAH_NOTES } from '../data/surahMeta';
import { QURAN_RECITERS } from '../lib/prayerCalc';
import { offlineDb } from '../lib/storage';
import { apiUrl } from '../lib/api';

interface QuranModuleProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: BookmarkItem) => void;
  progress: QuranReadingProgress;
  onUpdateProgress: (surah: number, surahName: string, ayah: number) => void;
  initialSurah?: number | null;
}

const JUZ_START_SURAH: Array<{ juz: number; surah: number; nameBn: string }> = [
  { juz: 1, surah: 1, nameBn: 'আল-ফাতিহা' },
  { juz: 2, surah: 2, nameBn: 'আল-বাকারা (১৪২)' },
  { juz: 3, surah: 2, nameBn: 'আল-বাকারা (২৫৩)' },
  { juz: 4, surah: 3, nameBn: 'আলে ইমরান (৯৩)' },
  { juz: 5, surah: 4, nameBn: 'আন-নিসা (২৪)' },
  { juz: 6, surah: 4, nameBn: 'আন-নিসা (১৪৮)' },
  { juz: 7, surah: 5, nameBn: 'আল-মায়েদা (৮২)' },
  { juz: 8, surah: 6, nameBn: 'আল-আনআম (১১১)' },
  { juz: 9, surah: 7, nameBn: 'আল-আরাফ (৮৮)' },
  { juz: 10, surah: 8, nameBn: 'আল-আনফাল (৪১)' },
  { juz: 11, surah: 9, nameBn: 'আত-তাওবা (৯৩)' },
  { juz: 12, surah: 11, nameBn: 'হূদ (৬)' },
  { juz: 13, surah: 12, nameBn: 'ইউসুফ (৫৩)' },
  { juz: 14, surah: 15, nameBn: 'আল-হিজর (১)' },
  { juz: 15, surah: 17, nameBn: 'বনী ইসরাঈল (১)' },
  { juz: 16, surah: 18, nameBn: 'আল-কাহফ (৭৫)' },
  { juz: 17, surah: 21, nameBn: 'আল-আম্বিয়া (১)' },
  { juz: 18, surah: 23, nameBn: 'আল-মুমিনূন (১)' },
  { juz: 19, surah: 25, nameBn: 'আল-ফুরকান (২১)' },
  { juz: 20, surah: 27, nameBn: 'আন-নামল (৫৬)' },
  { juz: 21, surah: 29, nameBn: 'আল-আনকাবুত (৪৬)' },
  { juz: 22, surah: 33, nameBn: 'আল-আহযাব (৩১)' },
  { juz: 23, surah: 36, nameBn: 'ইয়াসীন (২৮)' },
  { juz: 24, surah: 39, nameBn: 'আয-যুমার (৩২)' },
  { juz: 25, surah: 41, nameBn: 'হামীম সাজদা (৪৭)' },
  { juz: 26, surah: 46, nameBn: 'আল-আহকাফ (১)' },
  { juz: 27, surah: 51, nameBn: 'আয-যারিয়াত (৩১)' },
  { juz: 28, surah: 58, nameBn: 'আল-মুজাদালা (১)' },
  { juz: 29, surah: 67, nameBn: 'আল-মুলক (১)' },
  { juz: 30, surah: 78, nameBn: 'আন-নাবা (১)' },
];

export default function QuranModule({
  settings,
  onUpdateSettings,
  bookmarks,
  onToggleBookmark,
  progress,
  onUpdateProgress,
  initialSurah,
}: QuranModuleProps) {
  const isBn = settings.language === 'bn';
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [listMode, setListMode] = useState<'surah' | 'juz'>('surah');
  const [filterText, setFilterText] = useState('');

  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(initialSurah ?? null);
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [surahError, setSurahError] = useState<string | null>(null);
  const [isOfflineLoaded, setIsOfflineLoaded] = useState(false);
  const [offlineSavedKeys, setOfflineSavedKeys] = useState<Set<string>>(new Set());
  const [savingOffline, setSavingOffline] = useState(false);

  const [showIntro, setShowIntro] = useState(true);
  const [wbwData, setWbwData] = useState<Record<number, WbwVerse['words']>>({});
  const [loadingWbw, setLoadingWbw] = useState(false);

  const [tafsirOpen, setTafsirOpen] = useState<{ surah: number; ayah: number } | null>(null);
  const [tafsirData, setTafsirData] = useState<TafsirResult | null>(null);
  const [loadingTafsir, setLoadingTafsir] = useState(false);
  const [tafsirError, setTafsirError] = useState<string | null>(null);

  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sync external initialSurah jump
  useEffect(() => {
    if (initialSurah && initialSurah >= 1 && initialSurah <= 114) {
      setSelectedSurahNum(initialSurah);
    }
  }, [initialSurah]);

  // Load 114 Surah directory & offline keys
  useEffect(() => {
    let active = true;
    const loadSurahs = async () => {
      setLoadingList(true);
      setListError(null);
      try {
        const offlineMeta = await offlineDb.listMeta();
        if (active) {
          setOfflineSavedKeys(new Set(offlineMeta.map((m) => m.key)));
        }
        const cachedIndex = await offlineDb.get<SurahSummary[]>('quran:index');
        if (cachedIndex && active) {
          setSurahs(cachedIndex);
        }
        const res = await fetch(apiUrl('/api/quran/surahs'));
        if (!res.ok) throw new Error('Unable to fetch Surah index.');
        const data = (await res.json()) as SurahSummary[];
        if (active) {
          setSurahs(data);
          await offlineDb.put('quran:index', 'quran', '114 Surahs Index', data);
        }
      } catch (err) {
        if (active) {
          setListError((prev) => prev ?? (err instanceof Error ? err.message : 'Network error'));
        }
      } finally {
        if (active) setLoadingList(false);
      }
    };
    loadSurahs();
    return () => {
      active = false;
    };
  }, []);

  // Load selected Surah text (check IndexedDB first when offline)
  useEffect(() => {
    if (!selectedSurahNum) return;
    let active = true;
    const load = async () => {
      setLoadingSurah(true);
      setSurahError(null);
      setIsOfflineLoaded(false);
      setWbwData({});
      stopAudio();

      const offlineKey = `quran:surah:${selectedSurahNum}`;
      try {
        const res = await fetch(
          apiUrl(`/api/quran/surah/${selectedSurahNum}?reciter=${encodeURIComponent(settings.reciter)}`)
        );
        if (!res.ok) throw new Error('Could not reach Quran server.');
        const data = (await res.json()) as SurahDetail;
        if (active) {
          setSurahDetail(data);
          onUpdateProgress(data.number, data.englishName, 1);
        }
      } catch {
        const cached = await offlineDb.get<SurahDetail>(offlineKey);
        if (cached && active) {
          setSurahDetail(cached);
          setIsOfflineLoaded(true);
        } else if (active) {
          setSurahError(
            isBn
              ? 'সূরাটি লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা পূর্বে অফলাইনে সংরক্ষিত সূরা খুলুন।'
              : 'Unable to load this Surah. Check your connection or open an offline-saved Surah.'
          );
        }
      } finally {
        if (active) setLoadingSurah(false);
      }
    };
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSurahNum, settings.reciter]);

  // Lazy load word-by-word meanings when enabled
  useEffect(() => {
    if (!selectedSurahNum || !settings.showWordByWord) return;
    if (Object.keys(wbwData).length > 0) return;
    let active = true;
    setLoadingWbw(true);
    fetch(apiUrl(`/api/quran/wbw/${selectedSurahNum}`))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('WBW unavailable'))))
      .then((payload: { verses: WbwVerse[] }) => {
        if (!active) return;
        const map: Record<number, WbwVerse['words']> = {};
        for (const v of payload.verses || []) {
          map[v.verseNumber] = v.words;
        }
        setWbwData(map);
      })
      .catch(() => {
        // Leave gracefully empty if Quran.com WBW API is temporarily unreachable
      })
      .finally(() => {
        if (active) setLoadingWbw(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSurahNum, settings.showWordByWord, wbwData]);

  // Audio playback
  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingAyah(null);
  };

  const playAyahAudio = (ayahNumberInSurah: number, audioUrl: string) => {
    if (!audioUrl) return;
    if (playingAyah === ayahNumberInSurah && audioRef.current && !audioRef.current.paused) {
      stopAudio();
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;
    audio.src = audioUrl;
    audio.onended = () => {
      if (autoAdvance && surahDetail) {
        const nextIdx = surahDetail.ayahs.findIndex((a) => a.numberInSurah === ayahNumberInSurah) + 1;
        if (nextIdx < surahDetail.ayahs.length && surahDetail.ayahs[nextIdx].audio) {
          playAyahAudio(surahDetail.ayahs[nextIdx].numberInSurah, surahDetail.ayahs[nextIdx].audio);
          return;
        }
      }
      setPlayingAyah(null);
    };
    audio.onerror = () => setPlayingAyah(null);
    audio.play().catch(() => setPlayingAyah(null));
    setPlayingAyah(ayahNumberInSurah);
    if (surahDetail) {
      onUpdateProgress(surahDetail.number, surahDetail.englishName, ayahNumberInSurah);
    }
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const handleOpenTafsir = async (surah: number, ayah: number) => {
    setTafsirOpen({ surah, ayah });
    setTafsirData(null);
    setTafsirError(null);
    setLoadingTafsir(true);
    try {
      const res = await fetch(apiUrl(`/api/quran/tafsir/${surah}/${ayah}`));
      if (!res.ok) throw new Error('Tafsir unavailable for this verse right now.');
      const data = (await res.json()) as TafsirResult;
      setTafsirData(data);
    } catch (err) {
      setTafsirError(err instanceof Error ? err.message : 'Unable to load Tafsir.');
    } finally {
      setLoadingTafsir(false);
    }
  };

  const handleSaveOffline = async () => {
    if (!surahDetail) return;
    setSavingOffline(true);
    try {
      const key = `quran:surah:${surahDetail.number}`;
      await offlineDb.put(
        key,
        'quran',
        `${surahDetail.number}. ${surahDetail.englishName} (${BENGALI_SURAH_NAMES[surahDetail.number] || ''})`,
        surahDetail
      );
      setOfflineSavedKeys((prev) => new Set(prev).add(key));
    } finally {
      setSavingOffline(false);
    }
  };

  const filteredSurahs = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter((s) => {
      const bnName = (BENGALI_SURAH_NAMES[s.number] || '').toLowerCase();
      return (
        String(s.number).includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        bnName.includes(q)
      );
    });
  }, [surahs, filterText]);

  const isBookmarked = (surah: number, ayah: number) =>
    bookmarks.some((b) => b.id === `quran:${surah}:${ayah}`);

  // --- SURAH READER VIEW ---
  if (selectedSurahNum !== null) {
    const intro = VERIFIED_SURAH_NOTES[selectedSurahNum];
    const bnName = BENGALI_SURAH_NAMES[selectedSurahNum] || '';
    const isSaved = offlineSavedKeys.has(`quran:surah:${selectedSurahNum}`);

    return (
      <div className="space-y-6">
        {/* Reader Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => {
              stopAudio();
              setSelectedSurahNum(null);
            }}
            className="inline-flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium text-[#1B3B6F] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{isBn ? 'সূরা তালিকা' : 'All Surahs'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={settings.reciter}
              onChange={(e) => onUpdateSettings({ reciter: e.target.value })}
              aria-label="Select Quran reciter"
              className="min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
            >
              {QURAN_RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {isBn ? r.nameBn : r.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => onUpdateSettings({ showWordByWord: !settings.showWordByWord })}
              className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                settings.showWordByWord
                  ? 'bg-[#1B3B6F] text-white border-[#1B3B6F] dark:bg-blue-600 dark:border-blue-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {isBn ? 'শব্দে শব্দে' : 'Word-by-Word'}
            </button>

            <button
              onClick={() =>
                onUpdateSettings({
                  arabicFontSize: settings.arabicFontSize >= 36 ? 24 : settings.arabicFontSize + 4,
                })
              }
              className="min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              A+ ({settings.arabicFontSize}px)
            </button>

            <button
              onClick={handleSaveOffline}
              disabled={!surahDetail || savingOffline}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                isSaved
                  ? 'border-[#B8860B]/40 text-[#926B07] dark:text-[#D4A843] bg-[#FDF8EB] dark:bg-[#261E0C]'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {isSaved ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{savingOffline ? '...' : isSaved ? (isBn ? 'অফলাইনে সংরক্ষিত' : 'Saved Offline') : isBn ? 'অফলাইন সেভ' : 'Save Offline'}</span>
            </button>
          </div>
        </div>

        {/* Illuminated Surah Header Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-[#B8860B]/25 bg-[#1B3B6F] text-white">
          <img
            src="/src/assets/images/quran_manuscript_art_1798038927507.jpg"
            alt="Illuminated Quran geometric artwork"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#102447]/95 via-[#1B3B6F]/85 to-[#102447]/90" />
          <div className="relative p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs tracking-wide text-[#E7C673] font-medium">
                <span>Surah {selectedSurahNum}</span>
                {surahDetail && (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{surahDetail.revelationType === 'Meccan' ? (isBn ? 'মক্কী' : 'Makki') : (isBn ? 'মাদানী' : 'Madani')}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="tabular-nums">{surahDetail.numberOfAyahs} {isBn ? 'আয়াত' : 'Ayahs'}</span>
                  </>
                )}
                {isOfflineLoaded && (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{isBn ? 'অফলাইন কপি' : 'Offline copy'}</span>
                  </>
                )}
              </div>
              <h2 className="mt-1.5 text-2xl md:text-3xl font-bengali-serif font-semibold">
                {bnName || surahDetail?.englishName}
                {surahDetail && (
                  <span className="ml-3 text-lg font-display font-medium text-blue-100">
                    {surahDetail.englishName}
                  </span>
                )}
              </h2>
              {surahDetail && (
                <p className="mt-1 text-xs text-blue-200">{surahDetail.sourceAttribution}</p>
              )}
            </div>
            <div className="text-right">
              <div className="font-arabic text-3xl md:text-4xl text-[#F2D68A] leading-tight">
                {surahDetail?.name}
              </div>
              <div className="mt-2 flex items-center md:justify-end gap-2">
                {surahDetail && surahDetail.ayahs[0]?.audio && (
                  <button
                    onClick={() =>
                      playingAyah
                        ? stopAudio()
                        : playAyahAudio(surahDetail.ayahs[0].numberInSurah, surahDetail.ayahs[0].audio)
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C99726] hover:bg-[#B8860B] text-[#0B1220] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {playingAyah ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{playingAyah ? (isBn ? 'থামান' : 'Stop') : isBn ? 'তেলাওয়াত শুনুন' : 'Play Surah'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Surah Intro / Fazilat / Asbab al-Nuzul (verified notes only) */}
        {intro && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E]">
            <button
              onClick={() => setShowIntro((v) => !v)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left"
            >
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B3B6F] dark:text-blue-300">
                <Info className="w-4 h-4 text-[#B8860B]" />
                {isBn ? 'সূরার পরিচিতি, ফজিলত ও শানে নুযূল' : 'Surah Introduction, Virtues & Context'}
              </span>
              <span className="text-xs text-slate-500">{showIntro ? (isBn ? 'লুকান' : 'Hide') : (isBn ? 'দেখুন' : 'Show')}</span>
            </button>
            {showIntro && (
              <div className="px-5 pb-5 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 text-sm">
                <div>
                  <div className="text-xs font-semibold text-[#1B3B6F] dark:text-blue-300 mb-1">
                    {isBn ? 'পটভূমি ও পরিচিতি' : 'Background'}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-bengali">
                    {isBn ? intro.introBn : intro.introEn}
                  </p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#926B07] dark:text-[#D4A843] mb-1">
                    {isBn ? 'প্রামাণ্য ফজিলত' : 'Established Virtues'}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-bengali">
                    {intro.fazilatBn}
                  </p>
                  <div className="mt-1.5 text-xs text-slate-500">{intro.fazilatSource}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#9F1D2C] dark:text-[#E05A68] mb-1">
                    {isBn ? 'শানে নুযূল (আসবাবুন নুযূল)' : 'Asbab al-Nuzul'}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-bengali">
                    {intro.asbabAlNuzulBn}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Loading / Error */}
        {loadingSurah && (
          <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-[#1B3B6F] dark:text-blue-400" />
            <span className="text-sm">{isBn ? 'পবিত্র কুরআনের আয়াত লোড হচ্ছে...' : 'Loading verified Quran verses...'}</span>
          </div>
        )}

        {surahError && !loadingSurah && (
          <div className="p-6 rounded-xl border border-[#9F1D2C]/30 bg-[#FDF2F4] dark:bg-[#2B1318] text-[#9F1D2C] dark:text-[#F4A6AE] text-sm">
            {surahError}
          </div>
        )}

        {/* Bismillah (except Surah 1 where it's Ayah 1 and Surah 9 At-Tawbah) */}
        {!loadingSurah && surahDetail && selectedSurahNum !== 9 && selectedSurahNum !== 1 && (
          <div className="text-center py-6 border-b border-slate-200 dark:border-slate-800">
            <p className="font-arabic text-3xl text-[#1B3B6F] dark:text-[#F2D68A]">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
          </div>
        )}

        {/* Ayahs List */}
        {!loadingSurah && surahDetail && (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {surahDetail.ayahs.map((ayah) => {
              const savedBm = isBookmarked(surahDetail.number, ayah.numberInSurah);
              const isPlaying = playingAyah === ayah.numberInSurah;
              const words = wbwData[ayah.numberInSurah];
              return (
                <article
                  key={ayah.number}
                  className={`py-7 px-3 sm:px-5 transition-colors rounded-lg ${
                    isPlaying ? 'bg-[#FDF8EB]/70 dark:bg-[#261E0C]/50' : ''
                  }`}
                >
                  {/* Quiet Reference Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                      <span className="font-semibold text-[#1B3B6F] dark:text-blue-400">
                        {surahDetail.number}:{ayah.numberInSurah}
                      </span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>Juz {ayah.juz}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>Page {ayah.page}</span>
                      {ayah.sajda && (
                        <>
                          <span className="mx-2" aria-hidden="true">·</span>
                          <span className="text-[#9F1D2C] dark:text-[#E05A68] font-medium">
                            {isBn ? 'সিজদার আয়াত' : 'Sajdah'}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {ayah.audio && (
                        <button
                          onClick={() => playAyahAudio(ayah.numberInSurah, ayah.audio)}
                          aria-label={`Play audio for verse ${ayah.numberInSurah}`}
                          className={`min-h-[38px] min-w-[38px] px-2.5 inline-flex items-center justify-center gap-1 rounded-lg text-xs font-medium transition-colors ${
                            isPlaying
                              ? 'bg-[#B8860B] text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span className="hidden sm:inline">{isPlaying ? (isBn ? 'চলছে' : 'Playing') : (isBn ? 'শুনুন' : 'Audio')}</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenTafsir(surahDetail.number, ayah.numberInSurah)}
                        className="min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-lg text-xs font-medium text-[#1B3B6F] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{isBn ? 'তাফসীর' : 'Tafsir'}</span>
                      </button>

                      <button
                        onClick={() =>
                          onToggleBookmark({
                            id: `quran:${surahDetail.number}:${ayah.numberInSurah}`,
                            type: 'quran',
                            title: `${bnName || surahDetail.englishName} — ${ayah.numberInSurah}`,
                            subtitle: ayah.bengali.slice(0, 90),
                            reference: `Quran ${surahDetail.number}:${ayah.numberInSurah}`,
                            arabic: ayah.arabic,
                            savedAt: new Date().toISOString(),
                          })
                        }
                        aria-label={`Bookmark verse ${ayah.numberInSurah}`}
                        className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg transition-colors ${
                          savedBm
                            ? 'text-[#B8860B] dark:text-[#D4A843] bg-[#FDF8EB] dark:bg-[#261E0C]'
                            : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={savedBm ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  {/* Arabic Verse */}
                  <p
                    className="font-arabic text-right text-slate-900 dark:text-slate-50 mb-5 select-text"
                    style={{ fontSize: `${settings.arabicFontSize}px` }}
                  >
                    {ayah.arabic}
                  </p>

                  {/* Optional Word-by-Word Bengali Breakdown */}
                  {settings.showWordByWord && (
                    <div className="mb-5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                      {loadingWbw && !words ? (
                        <div className="text-xs text-slate-500">{isBn ? 'শব্দে শব্দে অর্থ লোড হচ্ছে...' : 'Loading word-by-word meanings...'}</div>
                      ) : words && words.length > 0 ? (
                        <div className="flex flex-wrap flex-row-reverse gap-2.5 justify-start">
                          {words.map((w) => (
                            <div
                              key={`${ayah.numberInSurah}-${w.position}`}
                              className="px-2.5 py-2 rounded-lg bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 text-center min-w-[70px]"
                            >
                              <div className="font-arabic text-lg text-[#1B3B6F] dark:text-blue-300 leading-relaxed">
                                {w.arabic}
                              </div>
                              <div className="text-[11px] font-bengali text-slate-700 dark:text-slate-300 leading-snug">
                                {w.meaning || w.transliteration || '—'}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500">
                          {isBn ? 'এই আয়াতের শব্দে শব্দে তথ্য এই মুহূর্তে পাওয়া যায়নি।' : 'Word-by-word data unavailable for this verse right now.'}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bengali Translation */}
                  <p className="text-[16px] font-bengali text-slate-800 dark:text-slate-200 leading-relaxed max-w-3xl">
                    {ayah.bengali}
                  </p>

                  {/* English Translation */}
                  {settings.showEnglishTranslation && (
                    <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                      {ayah.english}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Audio Auto-advance Toggle Footer */}
        {surahDetail && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={(e) => setAutoAdvance(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>{isBn ? 'এক আয়াত শেষে স্বয়ংক্রিয়ভাবে পরবর্তী আয়াত চালান' : 'Auto-play next Ayah'}</span>
            </label>
            <div className="flex items-center gap-3">
              {selectedSurahNum > 1 && (
                <button
                  onClick={() => setSelectedSurahNum(selectedSurahNum - 1)}
                  className="text-[#1B3B6F] dark:text-blue-400 font-medium hover:underline"
                >
                  {isBn ? 'পূর্ববর্তী সূরা' : 'Previous Surah'}
                </button>
              )}
              {selectedSurahNum < 114 && (
                <button
                  onClick={() => setSelectedSurahNum(selectedSurahNum + 1)}
                  className="text-[#1B3B6F] dark:text-blue-400 font-medium hover:underline"
                >
                  {isBn ? 'পরবর্তী সূরা' : 'Next Surah'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tafsir Modal / Bottom Sheet */}
        {tafsirOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-6"
            onClick={() => setTafsirOpen(null)}
          >
            <div
              className="w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#1B3B6F] dark:text-blue-300">
                    {isBn ? 'বিস্তারিত তাফসীর' : 'Detailed Tafsir'} — {tafsirOpen.surah}:{tafsirOpen.ayah}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {tafsirData?.tafsirs[0]?.source || 'Verified Quran.com Tafsir Library'}
                  </p>
                </div>
                <button
                  onClick={() => setTafsirOpen(null)}
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close Tafsir"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto space-y-5">
                {loadingTafsir && (
                  <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin text-[#B8860B]" />
                    <span>{isBn ? 'তাফসীর লোড হচ্ছে...' : 'Loading Tafsir...'}</span>
                  </div>
                )}
                {tafsirError && (
                  <div className="text-sm text-[#9F1D2C] dark:text-[#F4A6AE] bg-[#FDF2F4] dark:bg-[#2B1318] p-4 rounded-xl">
                    {tafsirError}
                  </div>
                )}
                {tafsirData?.tafsirs.map((t, i) => (
                  <div key={i} className="space-y-2">
                    <div className="text-xs font-semibold text-[#926B07] dark:text-[#D4A843]">
                      {t.source}
                    </div>
                    <p className="text-sm sm:text-[15px] font-bengali leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line">
                      {t.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- SURAH & JUZ DIRECTORY VIEW ---
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#B8860B]/20 bg-[#1B3B6F] text-white p-6 md:p-8">
        <img
          src="/src/assets/images/quran_manuscript_art_1798038927507.jpg"
          alt="Holy Quran manuscript illumination"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#102447]/95 via-[#1B3B6F]/88 to-[#102447]/90" />
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#E7C673] font-medium">
              114 Surahs · 30 Juz · 6,236 Verified Verses
            </p>
            <h1 className="mt-1.5 text-2xl md:text-3xl font-display font-semibold tracking-tight">
              {isBn ? 'আল-কুরআনুল কারীম' : 'The Holy Quran'}
            </h1>
            <p className="mt-1.5 text-sm text-blue-100 max-w-xl font-bengali">
              {isBn
                ? 'মূল আরবি উসমানী লিপি, প্রামাণ্য বাংলা অনুবাদ, শব্দে শব্দে অর্থ, বিস্তারিত তাফসীর ও বিশ্বমানের ক্বারীদের তিলাওয়াত।'
                : 'Authentic Uthmani Arabic script, verified Bengali & English translations, word-by-word meanings, Tafsir, and audio recitation.'}
            </p>
          </div>
          {progress.lastSurah > 0 && (
            <button
              onClick={() => setSelectedSurahNum(progress.lastSurah)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C99726] hover:bg-[#B8860B] text-[#0B1220] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isBn ? 'পড়া চালিয়ে যান:' : 'Continue:'} {BENGALI_SURAH_NAMES[progress.lastSurah] || progress.lastSurahName} ({progress.lastAyah})
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Directory Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit">
          <button
            onClick={() => setListMode('surah')}
            className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              listMode === 'surah'
                ? 'bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {isBn ? '১১৪ সূরা' : '114 Surahs'}
          </button>
          <button
            onClick={() => setListMode('juz')}
            className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              listMode === 'juz'
                ? 'bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {isBn ? '৩০ পারা (জুজ)' : '30 Juz'}
          </button>
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder={isBn ? 'সূরার নাম বা নম্বর খুঁজুন...' : 'Filter Surah by name or number...'}
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]/30"
          />
        </div>
      </div>

      {loadingList && surahs.length === 0 && (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-[#1B3B6F]" />
          <span>{isBn ? 'সূরা তালিকা লোড হচ্ছে...' : 'Loading Surahs...'}</span>
        </div>
      )}

      {listError && surahs.length === 0 && (
        <div className="p-5 rounded-xl border border-[#9F1D2C]/30 bg-[#FDF2F4] dark:bg-[#2B1318] text-sm text-[#9F1D2C] dark:text-[#F4A6AE]">
          {listError}
        </div>
      )}

      {listMode === 'surah' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredSurahs.map((s) => {
            const bnTitle = BENGALI_SURAH_NAMES[s.number] || s.englishName;
            const isOffline = offlineSavedKeys.has(`quran:surah:${s.number}`);
            return (
              <button
                key={s.number}
                onClick={() => setSelectedSurahNum(s.number)}
                className="group text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors flex items-center justify-between gap-3 min-h-[76px]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-lg border border-[#1B3B6F]/20 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-900 flex items-center justify-center font-mono-num text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 group-hover:bg-[#1B3B6F] group-hover:text-white transition-colors">
                    {s.number}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bengali font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {isBn ? bnTitle : s.englishName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {isBn ? s.englishName : bnTitle}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">{s.numberOfAyahs} {isBn ? 'আয়াত' : 'ayahs'}</span>
                      {isOffline && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="text-[#926B07] dark:text-[#D4A843]">{isBn ? 'অফলাইন' : 'Saved'}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="font-arabic text-xl text-[#1B3B6F] dark:text-[#E7C673] shrink-0">
                  {s.name.replace('سُورَةُ ', '')}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {JUZ_START_SURAH.map((j) => (
            <button
              key={j.juz}
              onClick={() => setSelectedSurahNum(j.surah)}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 text-left transition-colors"
            >
              <div className="font-mono-num text-xs text-[#926B07] dark:text-[#D4A843] font-semibold">
                {isBn ? `পারা ${j.juz}` : `Juz ${j.juz}`}
              </div>
              <div className="mt-1 font-bengali text-sm font-medium text-slate-900 dark:text-slate-100">
                {j.nameBn}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
