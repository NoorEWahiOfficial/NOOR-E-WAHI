import { useState } from 'react';
import { BookOpen, Loader2, Music2, Scale, Search, Sparkles } from 'lucide-react';
import type { AppSettings, AppTab } from '../types';
import { AUTHENTIC_DUAS, DEFAULT_TASBIH_PRESETS } from '../data/duas';
import { MASAIL_LIBRARY } from '../data/masail';
import { GHAZAL_DIRECTORY, KNOWLEDGE_ARTICLES } from '../data/knowledgeAndGhazals';
import { BENGALI_SURAH_NAMES } from '../data/surahMeta';
import { apiUrl } from '../lib/api';

interface SearchModuleProps {
  settings: AppSettings;
  onNavigate: (tab: AppTab, options?: { surah?: number; subTab?: 'tasbih' | 'dua' | 'amal' }) => void;
}

interface QuranSearchMatch {
  number: number;
  numberInSurah: number;
  text: string;
  surah: { number: number; englishName: string; name: string };
}

export default function SearchModule({ settings, onNavigate }: SearchModuleProps) {
  const isBn = settings.language === 'bn';
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [quranMatches, setQuranMatches] = useState<QuranSearchMatch[]>([]);
  const [searchingQuran, setSearchingQuran] = useState(false);

  const runSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (q.length < 2) return;
    setSubmitted(q);
    setSearchingQuran(true);
    try {
      const res = await fetch(apiUrl(`/api/quran/search?q=${encodeURIComponent(q)}`));
      if (res.ok) {
        const data = await res.json();
        setQuranMatches(data.matches || []);
      } else {
        setQuranMatches([]);
      }
    } catch {
      setQuranMatches([]);
    } finally {
      setSearchingQuran(false);
    }
  };

  const qLower = submitted.toLowerCase();

  const matchingDuas = submitted
    ? AUTHENTIC_DUAS.filter(
        (d) =>
          d.titleBn.toLowerCase().includes(qLower) ||
          d.titleEn.toLowerCase().includes(qLower) ||
          d.meaningBn.toLowerCase().includes(qLower) ||
          d.meaningEn.toLowerCase().includes(qLower)
      )
    : [];

  const matchingMasail = submitted
    ? MASAIL_LIBRARY.filter(
        (m) =>
          m.questionBn.toLowerCase().includes(qLower) ||
          m.questionEn.toLowerCase().includes(qLower) ||
          m.answerBn.toLowerCase().includes(qLower) ||
          m.answerEn.toLowerCase().includes(qLower)
      )
    : [];

  const matchingArticles = submitted
    ? KNOWLEDGE_ARTICLES.filter(
        (a) =>
          a.titleBn.toLowerCase().includes(qLower) ||
          a.titleEn.toLowerCase().includes(qLower) ||
          a.summaryBn.toLowerCase().includes(qLower) ||
          a.summaryEn.toLowerCase().includes(qLower)
      )
    : [];

  const matchingGhazals = submitted
    ? GHAZAL_DIRECTORY.filter(
        (g) =>
          g.title.toLowerCase().includes(qLower) ||
          g.artist.toLowerCase().includes(qLower) ||
          g.language.toLowerCase().includes(qLower)
      )
    : [];

  const matchingZikr = submitted
    ? DEFAULT_TASBIH_PRESETS.filter(
        (z) =>
          z.transliterationBn.toLowerCase().includes(qLower) ||
          z.transliterationEn.toLowerCase().includes(qLower) ||
          z.meaningBn.toLowerCase().includes(qLower)
      )
    : [];

  const matchingSurahNames = submitted
    ? Object.entries(BENGALI_SURAH_NAMES)
        .filter(([, name]) => name.toLowerCase().includes(qLower))
        .slice(0, 8)
    : [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'সর্বজনীন অনুসন্ধান' : 'Universal Islamic Search'}
        </h1>
        <p className="mt-1 text-sm font-bengali text-slate-600 dark:text-slate-400">
          {isBn
            ? 'কুরআনের আয়াত, সূরা, দোয়া, মাসায়েল, নবীদের জীবনী, যিকির ও ইসলামী গজল একসাথে খুঁজুন।'
            : 'Search across Quran verses, Surahs, Duas, Masail, Prophets’ stories, Zikr, and Ghazal directory.'}
        </p>
      </div>

      <form onSubmit={runSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isBn
                ? 'যেমন: ধৈর্য, রোজা, যাকাত, ইস্তিগফার, mercy, Kalarab...'
                : 'Try: patience, zakat, forgiveness, Ibrahim, Kalarab...'
            }
            className="w-full min-h-[46px] pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-bengali focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]/30"
          />
        </div>
        <button
          type="submit"
          className="min-h-[46px] px-6 rounded-xl bg-[#1B3B6F] hover:bg-[#142C54] text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          {isBn ? 'খুঁজুন' : 'Search'}
        </button>
      </form>

      {!submitted && (
        <div className="flex flex-wrap gap-2">
          {['ধৈর্য', 'যাকাত', 'রোজা', 'ক্ষমা', 'mercy', 'Ibrahim', 'Kalarab'].map((term) => (
            <button
              key={term}
              onClick={() => {
                setQuery(term);
                setSubmitted(term);
                setSearchingQuran(true);
                fetch(apiUrl(`/api/quran/search?q=${encodeURIComponent(term)}`))
                  .then((r) => (r.ok ? r.json() : { matches: [] }))
                  .then((d) => setQuranMatches(d.matches || []))
                  .catch(() => setQuranMatches([]))
                  .finally(() => setSearchingQuran(false));
              }}
              className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-xs hover:border-[#B8860B]"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {submitted && (
        <div className="space-y-6">
          {/* Quran Matches */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#B8860B]" />
              <span>{isBn ? 'পবিত্র কুরআন' : 'Holy Quran'}</span>
              {searchingQuran && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            </h2>

            {matchingSurahNames.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {matchingSurahNames.map(([num, bn]) => (
                  <button
                    key={num}
                    onClick={() => onNavigate('quran', { surah: Number(num) })}
                    className="px-3 py-2 rounded-lg border border-[#B8860B]/35 bg-[#FDF8EB] dark:bg-[#261E0C] text-xs font-bengali font-semibold text-[#926B07] dark:text-[#E7C673]"
                  >
                    {num}. {bn}
                  </button>
                ))}
              </div>
            )}

            {quranMatches.length > 0 ? (
              <div className="space-y-2.5">
                {quranMatches.slice(0, 12).map((m) => (
                  <button
                    key={m.number}
                    onClick={() => onNavigate('quran', { surah: m.surah.number })}
                    className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60"
                  >
                    <div className="text-xs font-mono-num text-[#926B07] dark:text-[#D4A843]">
                      Surah {m.surah.englishName} ({m.surah.number}:{m.numberInSurah})
                    </div>
                    <p className="mt-1 text-sm font-bengali text-slate-800 dark:text-slate-200">
                      {m.text}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              !searchingQuran && (
                <p className="text-xs text-slate-500">
                  {isBn ? 'কুরআনের আয়াতে সরাসরি মিল পাওয়া যায়নি।' : 'No direct Quran verse matches found.'}
                </p>
              )
            )}
          </section>

          {/* Dua Matches */}
          {matchingDuas.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B8860B]" />
                <span>{isBn ? 'দোয়া ও যিকির' : 'Duas & Azkar'}</span>
              </h2>
              {matchingDuas.map((d) => (
                <button
                  key={d.id}
                  onClick={() => onNavigate('worship', { subTab: 'dua' })}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60"
                >
                  <div className="text-xs text-slate-500">{d.source}</div>
                  <div className="text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100 mt-0.5">
                    {isBn ? d.titleBn : d.titleEn}
                  </div>
                </button>
              ))}
            </section>
          )}

          {/* Masail Matches */}
          {matchingMasail.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#9F1D2C]" />
                <span>{isBn ? 'মাসায়েল ও ফিকহ' : 'Fiqh & Masail'}</span>
              </h2>
              {matchingMasail.map((m) => (
                <button
                  key={m.id}
                  onClick={() => onNavigate('masail')}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60"
                >
                  <div className="text-xs text-slate-500">{m.source}</div>
                  <div className="text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100 mt-0.5">
                    {isBn ? m.questionBn : m.questionEn}
                  </div>
                </button>
              ))}
            </section>
          )}

          {/* Knowledge Library Matches */}
          {matchingArticles.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#1B3B6F] dark:text-blue-300">
                {isBn ? 'ইসলামী জ্ঞান ও জীবনী' : 'Knowledge Library'}
              </h2>
              {matchingArticles.map((a) => (
                <button
                  key={a.id}
                  onClick={() => onNavigate('library')}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60"
                >
                  <div className="text-xs text-[#926B07] dark:text-[#D4A843]">{a.eraOrSubtitle}</div>
                  <div className="text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100 mt-0.5">
                    {isBn ? a.titleBn : a.titleEn}
                  </div>
                </button>
              ))}
            </section>
          )}

          {/* Ghazal & Zikr Matches */}
          {(matchingGhazals.length > 0 || matchingZikr.length > 0) && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-2">
                <Music2 className="w-4 h-4 text-[#B8860B]" />
                <span>{isBn ? 'গজল, নাশিদ ও যিকির' : 'Ghazals & Zikr'}</span>
              </h2>
              {matchingGhazals.map((g) => (
                <button
                  key={g.id}
                  onClick={() => onNavigate('ghazals')}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60"
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{g.title}</div>
                  <div className="text-xs text-slate-500">{g.artist} · {g.language}</div>
                </button>
              ))}
              {matchingZikr.map((z) => (
                <button
                  key={z.id}
                  onClick={() => onNavigate('worship', { subTab: 'tasbih' })}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60"
                >
                  <div className="text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100">
                    {z.transliterationBn} · {z.arabic}
                  </div>
                </button>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
