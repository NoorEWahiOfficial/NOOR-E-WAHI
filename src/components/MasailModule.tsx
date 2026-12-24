import { useMemo, useState } from 'react';
import { Bookmark, Scale, Search } from 'lucide-react';
import type { AppSettings, BookmarkItem } from '../types';
import { MASAIL_CATEGORIES, MASAIL_LIBRARY } from '../data/masail';

interface MasailModuleProps {
  settings: AppSettings;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: BookmarkItem) => void;
}

export default function MasailModule({ settings, bookmarks, onToggleBookmark }: MasailModuleProps) {
  const isBn = settings.language === 'bn';
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MASAIL_LIBRARY.filter((item) => {
      const catOk = category === 'all' || item.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.questionBn.toLowerCase().includes(q) ||
        item.questionEn.toLowerCase().includes(q) ||
        item.answerBn.toLowerCase().includes(q) ||
        item.answerEn.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-[#926B07] dark:text-[#D4A843]">
          Comparative Fiqh · Clear Source Attribution
        </p>
        <h1 className="mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'সম্পূর্ণ মাসায়েল ও ফিকহ লাইব্রেরি' : 'Islamic Fiqh & Masail Library'}
        </h1>
        <p className="mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400 max-w-2xl">
          {isBn
            ? 'কুরআন ও সহীহ হাদিসের দলীলসহ দৈনন্দিন ফিকহী মাসআলা। প্রযোজ্য ক্ষেত্রে চার মাযহাবের মতপার্থক্য সম্মানজনকভাবে তুলে ধরা হয়েছে।'
            : 'Source-cited Islamic rulings covering worship, family, finance, and daily life, noting differences across recognized schools where relevant.'}
        </p>
      </div>

      {/* Search & Category Buttons */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isBn ? 'মাসআলা খুঁজুন (যেমন: যাকাত, অজু, রোজা)...' : 'Search Masail (e.g. Zakat, Wudu, Salah)...'}
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {MASAIL_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                category === c.id
                  ? 'bg-[#1B3B6F] text-white border-[#1B3B6F] dark:bg-blue-600 dark:border-blue-600'
                  : 'bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {isBn ? c.bn : c.en}
            </button>
          ))}
        </div>
      </div>

      {/* Masail Cards */}
      <div className="space-y-4">
        {items.map((item) => {
          const bmId = `masail:${item.id}`;
          const isBm = bookmarks.some((b) => b.id === bmId);
          return (
            <article
              key={item.id}
              className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">
                    <span className="text-[#9F1D2C] dark:text-[#E05A68] font-medium">
                      {item.rulingType}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{item.source}</span>
                  </div>
                  <h2 className="mt-1 text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100">
                    {isBn ? item.questionBn : item.questionEn}
                  </h2>
                </div>
                <button
                  onClick={() =>
                    onToggleBookmark({
                      id: bmId,
                      type: 'masail',
                      title: isBn ? item.questionBn : item.questionEn,
                      subtitle: item.answerBn.slice(0, 100),
                      reference: item.source,
                      savedAt: new Date().toISOString(),
                    })
                  }
                  className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg ${
                    isBm
                      ? 'text-[#B8860B] bg-[#FDF8EB] dark:bg-[#261E0C]'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  aria-label="Bookmark Masail"
                >
                  <Bookmark className="w-4 h-4" fill={isBm ? 'currentColor' : 'none'} />
                </button>
              </div>

              <p className="text-[15px] font-bengali leading-relaxed text-slate-800 dark:text-slate-200">
                {isBn ? item.answerBn : item.answerEn}
              </p>

              {(item.madhhabNotesBn || item.madhhabNotesEn) && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-xs sm:text-sm font-bengali text-slate-700 dark:text-slate-300">
                  <div className="flex items-center gap-1.5 font-semibold text-[#1B3B6F] dark:text-blue-300 mb-1">
                    <Scale className="w-3.5 h-3.5" />
                    <span>{isBn ? 'মাযহাবগত মতামত ও টীকা' : 'Recognized Madhhab Differences'}</span>
                  </div>
                  <p className="leading-relaxed">
                    {isBn ? item.madhhabNotesBn : item.madhhabNotesEn}
                  </p>
                </div>
              )}
            </article>
          );
        })}

        {items.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-500">
            {isBn ? 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো মাসআলা পাওয়া যায়নি।' : 'No rulings matched your search.'}
          </div>
        )}
      </div>

      {/* Scholarly Notice */}
      <div className="p-4 rounded-xl border border-[#9F1D2C]/25 bg-[#FDF2F4] dark:bg-[#2B1318] text-xs font-bengali text-[#9F1D2C] dark:text-[#F4A6AE] leading-relaxed">
        {isBn
          ? 'গুরুত্বপূর্ণ সতর্কতা: ব্যক্তিগত তালাক, উত্তরাধিকার (ফারায়েজ), বড় ব্যবসায়িক চুক্তি বা জটিল ফতোয়ার ক্ষেত্রে সর্বদা একজন যোগ্য স্থানীয় মুফতি বা স্বীকৃত দারুল ইফতার সাথে সরাসরি পরামর্শ করুন।'
          : 'Note: For sensitive personal, divorce, inheritance, contract, or complex Fatwa rulings, always consult a qualified local scholar directly.'}
      </div>
    </div>
  );
}
