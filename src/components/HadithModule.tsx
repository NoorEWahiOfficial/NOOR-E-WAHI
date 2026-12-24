import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  Download,
  Loader2,
  ScrollText,
  Search,
  Check,
  ShieldCheck,
} from 'lucide-react';
import type {
  AppSettings,
  BookmarkItem,
  HadithChapterPayload,
  HadithCollectionMeta,
  HadithSectionMeta,
} from '../types';
import { offlineDb } from '../lib/storage';
import { apiUrl } from '../lib/api';

interface HadithModuleProps {
  settings: AppSettings;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: BookmarkItem) => void;
}

export default function HadithModule({ settings, bookmarks, onToggleBookmark }: HadithModuleProps) {
  const isBn = settings.language === 'bn';
  const [collections, setCollections] = useState<HadithCollectionMeta[]>([]);
  const [selectedCol, setSelectedCol] = useState<HadithCollectionMeta | null>(null);
  const [sections, setSections] = useState<HadithSectionMeta[]>([]);
  const [loadingSections, setLoadingSections] = useState(false);

  const [selectedSection, setSelectedSection] = useState<number | null>(null);
  const [chapterData, setChapterData] = useState<HadithChapterPayload | null>(null);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterText, setFilterText] = useState('');
  const [offlineKeys, setOfflineKeys] = useState<Set<string>>(new Set());
  const [savingOffline, setSavingOffline] = useState(false);

  useEffect(() => {
    fetch(apiUrl('/api/hadith/collections'))
      .then((r) => r.json())
      .then((data: HadithCollectionMeta[]) => setCollections(data))
      .catch(() => {});
    offlineDb.listMeta().then((m) => setOfflineKeys(new Set(m.map((i) => i.key))));
  }, []);

  const openCollection = async (col: HadithCollectionMeta) => {
    setSelectedCol(col);
    setSelectedSection(null);
    setChapterData(null);
    setErrorMsg(null);
    setLoadingSections(true);
    try {
      const res = await fetch(apiUrl(`/api/hadith/${col.id}/sections`));
      if (!res.ok) throw new Error('Unable to load chapters.');
      const data = (await res.json()) as HadithSectionMeta[];
      setSections(data);
    } catch {
      // Fallback: provide quick chapters 1–10 if metadata index times out
      setSections(
        Array.from({ length: 10 }, (_, i) => ({
          id: i + 1,
          name: `Book / Chapter ${i + 1}`,
          first: null,
          last: null,
        }))
      );
      setErrorMsg(
        isBn
          ? 'অধ্যায় তালিকা পুরোপুরি লোড করা যায়নি; নিচের অধ্যায়গুলো সরাসরি খুলে দেখতে পারেন।'
          : 'Chapter titles could not be loaded completely; you can still open chapters directly.'
      );
    } finally {
      setLoadingSections(false);
    }
  };

  const openSection = async (colId: string, secId: number) => {
    setSelectedSection(secId);
    setChapterData(null);
    setErrorMsg(null);
    setLoadingChapter(true);
    const offlineKey = `hadith:${colId}:${secId}`;
    try {
      const res = await fetch(apiUrl(`/api/hadith/${colId}/section/${secId}`));
      if (!res.ok) throw new Error('Unable to load Hadith chapter.');
      const payload = (await res.json()) as HadithChapterPayload;
      setChapterData(payload);
    } catch {
      const cached = await offlineDb.get<HadithChapterPayload>(offlineKey);
      if (cached) {
        setChapterData(cached);
      } else {
        setErrorMsg(
          isBn
            ? 'হাদিস অধ্যায়টি লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে পুনরায় চেষ্টা করুন।'
            : 'Unable to load this Hadith chapter. Please check your connection and try again.'
        );
      }
    } finally {
      setLoadingChapter(false);
    }
  };

  const handleSaveChapterOffline = async () => {
    if (!chapterData || !selectedCol) return;
    setSavingOffline(true);
    try {
      const key = `hadith:${selectedCol.id}:${chapterData.section}`;
      await offlineDb.put(
        key,
        'hadith',
        `${selectedCol.nameEn} — Book ${chapterData.section}`,
        chapterData
      );
      setOfflineKeys((prev) => new Set(prev).add(key));
    } finally {
      setSavingOffline(false);
    }
  };

  // --- HADITH CHAPTER READER ---
  if (selectedCol && selectedSection !== null) {
    const key = `hadith:${selectedCol.id}:${selectedSection}`;
    const isSaved = offlineKeys.has(key);
    const visibleHadiths = (chapterData?.hadiths || []).filter((h) => {
      if (!filterText.trim()) return true;
      const q = filterText.trim().toLowerCase();
      return (
        String(h.hadithNumber).includes(q) ||
        h.bengali.toLowerCase().includes(q) ||
        h.english.toLowerCase().includes(q) ||
        h.arabic.includes(q)
      );
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => {
              setSelectedSection(null);
              setFilterText('');
            }}
            className="inline-flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium text-[#1B3B6F] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{isBn ? selectedCol.nameBn : selectedCol.nameEn}</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder={isBn ? 'হাদিস নম্বর বা শব্দ...' : 'Number or keyword...'}
                className="min-h-[40px] pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E]"
              />
            </div>
            <button
              onClick={handleSaveChapterOffline}
              disabled={!chapterData || savingOffline}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
                isSaved
                  ? 'border-[#B8860B]/40 bg-[#FDF8EB] dark:bg-[#261E0C] text-[#926B07] dark:text-[#D4A843]'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E]'
              }`}
            >
              {isSaved ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{isSaved ? (isBn ? 'সংরক্ষিত' : 'Saved') : isBn ? 'অফলাইন সেভ' : 'Save Offline'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl p-5 bg-[#1B3B6F] text-white">
          <div className="text-xs text-[#E7C673]">
            {selectedCol.nameEn}
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Book {selectedSection}</span>
            {chapterData && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{chapterData.sourceAttribution}</span>
              </>
            )}
          </div>
          <h2 className="mt-1 text-xl font-semibold">
            {chapterData?.sectionName || `Chapter ${selectedSection}`}
          </h2>
          {chapterData && !chapterData.bengaliAvailable && (
            <p className="mt-1.5 text-xs text-amber-200 font-bengali">
              নোট: এই অধ্যায়ের বাংলা অনুবাদ বর্তমানে ওপেন ডেটাবেসে অনুপস্থিত; মূল আরবি ও প্রামাণ্য ইংরেজি অনুবাদ প্রদর্শিত হচ্ছে।
            </p>
          )}
        </div>

        {loadingChapter && (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-[#1B3B6F] dark:text-blue-400" />
            <span className="text-sm">{isBn ? 'প্রামাণ্য হাদিস লোড হচ্ছে...' : 'Loading verified Hadith narrations...'}</span>
          </div>
        )}

        {errorMsg && !loadingChapter && (
          <div className="p-5 rounded-xl border border-[#9F1D2C]/30 bg-[#FDF2F4] dark:bg-[#2B1318] text-sm text-[#9F1D2C] dark:text-[#F4A6AE]">
            {errorMsg}
          </div>
        )}

        {!loadingChapter && visibleHadiths.length > 0 && (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleHadiths.map((h) => {
              const bmId = `hadith:${selectedCol.id}:${h.hadithNumber}`;
              const isBm = bookmarks.some((b) => b.id === bmId);
              const primaryGrade = h.grades?.[0]?.grade || (selectedCol.id === 'bukhari' || selectedCol.id === 'muslim' ? 'Sahih (Collection Standard)' : 'Verify individual grading');
              return (
                <article key={h.hadithNumber} className="py-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                      <span className="font-semibold text-[#1B3B6F] dark:text-blue-400">
                        {isBn ? selectedCol.nameBn : selectedCol.nameEn} #{h.hadithNumber}
                      </span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>Book {h.reference.book}, Hadith {h.reference.hadith}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#926B07] dark:text-[#D4A843] font-medium font-sans">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {primaryGrade}
                      </span>
                    </div>

                    <button
                      onClick={() =>
                        onToggleBookmark({
                          id: bmId,
                          type: 'hadith',
                          title: `${selectedCol.nameEn} #${h.hadithNumber}`,
                          subtitle: (h.bengali || h.english).slice(0, 110),
                          reference: `${selectedCol.nameEn}, Book ${h.reference.book}, Hadith ${h.reference.hadith}`,
                          arabic: h.arabic,
                          savedAt: new Date().toISOString(),
                        })
                      }
                      aria-label={`Bookmark hadith ${h.hadithNumber}`}
                      className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg ${
                        isBm
                          ? 'text-[#B8860B] dark:text-[#D4A843] bg-[#FDF8EB] dark:bg-[#261E0C]'
                          : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={isBm ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  {h.arabic && (
                    <p className="font-arabic text-2xl text-right text-slate-900 dark:text-slate-50 leading-loose">
                      {h.arabic}
                    </p>
                  )}

                  {h.bengali && (
                    <p className="text-[16px] font-bengali leading-relaxed text-slate-800 dark:text-slate-200 max-w-3xl">
                      {h.bengali}
                    </p>
                  )}

                  {h.english && (
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
                      {h.english}
                    </p>
                  )}

                  {h.grades.length > 0 && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      {isBn ? 'সনদ মূল্যায়ন:' : 'Scholarly Gradings:'}{' '}
                      {h.grades.map((g, idx) => (
                        <span key={idx}>
                          {idx > 0 && <span className="mx-1.5">·</span>}
                          <span>
                            {g.name}: <strong className="font-medium text-slate-700 dark:text-slate-300">{g.grade}</strong>
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // --- SECTION / CHAPTER LIST ---
  if (selectedCol) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => {
            setSelectedCol(null);
            setSections([]);
            setErrorMsg(null);
          }}
          className="inline-flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium text-[#1B3B6F] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{isBn ? 'কুতুবে সিত্তাহ' : 'Kutub al-Sittah'}</span>
        </button>

        <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="font-arabic text-3xl text-[#B8860B] dark:text-[#D4A843] mb-1">
            {selectedCol.nameAr}
          </div>
          <h2 className="text-2xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
            {isBn ? selectedCol.nameBn : selectedCol.nameEn}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 font-bengali">
            {selectedCol.compiler}
            <span className="mx-2" aria-hidden="true">·</span>
            {selectedCol.authenticityNote}
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] border border-[#B8860B]/30 text-xs text-[#926B07] dark:text-[#D4A843]">
            {errorMsg}
          </div>
        )}

        {loadingSections ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-[#1B3B6F]" />
            <span>{isBn ? 'অধ্যায়সমূহ লোড হচ্ছে...' : 'Loading chapters...'}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sections.map((sec) => {
              const saved = offlineKeys.has(`hadith:${selectedCol.id}:${sec.id}`);
              return (
                <button
                  key={sec.id}
                  onClick={() => openSection(selectedCol.id, sec.id)}
                  className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors"
                >
                  <div className="text-xs font-mono-num text-[#926B07] dark:text-[#D4A843]">
                    Book {sec.id}
                    {sec.first && sec.last ? ` · #${sec.first}–${sec.last}` : ''}
                    {saved ? ' · Offline' : ''}
                  </div>
                  <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                    {sec.name}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // --- SIX COLLECTIONS OVERVIEW ---
  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-[#926B07] dark:text-[#D4A843]">
          Verified Open Hadith API · Arabic, Bengali &amp; English
        </p>
        <h1 className="mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'কুতুবে সিত্তাহ — ছয়টি প্রসিদ্ধ হাদিস গ্রন্থ' : 'Kutub al-Sittah — Six Major Hadith Collections'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 font-bengali max-w-2xl">
          {isBn
            ? 'প্রতিটি হাদিসে মূল আরবি, প্রামাণ্য অনুবাদ, অধ্যায় ও হাদিস নম্বর এবং প্রযোজ্য ক্ষেত্রে মুহাদ্দিসীনের সনদ মূল্যায়ন প্রদর্শিত হয়। কোনো কল্পিত বা অযাচাইকৃত হাদিস এখানে যুক্ত করা হয় না।'
            : 'Authentic narrations served directly from verified open Hadith editions with book numbers, hadith numbers, and individual scholarly grading notes.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {collections.map((col, idx) => (
          <button
            key={col.id}
            onClick={() => openCollection(col)}
            className="group text-left p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#1B3B6F]/50 dark:hover:border-blue-400/50 transition-colors flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1B3B6F]/8 dark:bg-blue-500/10 flex items-center justify-center text-[#1B3B6F] dark:text-blue-300">
                  <ScrollText className="w-5 h-5" />
                </div>
                <span className="font-arabic text-2xl text-[#B8860B] dark:text-[#D4A843]">
                  {col.nameAr}
                </span>
              </div>
              <div className="mt-4 text-xs text-slate-500 font-mono-num">
                0{idx + 1} · {col.authenticityNote}
              </div>
              <h2 className="mt-1 text-lg font-bengali-serif font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? col.nameBn : col.nameEn}
              </h2>
              <p className="mt-2 text-sm font-bengali text-slate-600 dark:text-slate-400 leading-relaxed">
                {isBn ? col.descriptionBn : col.descriptionEn}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between">
              <span className="truncate">{col.compiler}</span>
              <span className="text-[#1B3B6F] dark:text-blue-400 font-semibold shrink-0 ml-2">
                {isBn ? 'খুলুন' : 'Browse'} →
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
