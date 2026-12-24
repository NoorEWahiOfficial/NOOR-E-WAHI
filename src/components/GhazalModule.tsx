import { useMemo, useState } from 'react';
import { ExternalLink, Music2, ShieldCheck } from 'lucide-react';
import type { AppSettings } from '../types';
import { GHAZAL_DIRECTORY } from '../data/knowledgeAndGhazals';

interface GhazalModuleProps {
  settings: AppSettings;
}

export default function GhazalModule({ settings }: GhazalModuleProps) {
  const isBn = settings.language === 'bn';
  const [languageFilter, setLanguageFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const languages = ['All', 'Bengali', 'Arabic', 'Urdu', 'English', 'Turkish'];
  const categories = ['All', 'Islamic Ghazal', 'Hamd', 'Naat', 'Nasheed', 'Ramadan'];

  const list = useMemo(() => {
    return GHAZAL_DIRECTORY.filter(
      (g) =>
        (languageFilter === 'All' || g.language === languageFilter) &&
        (categoryFilter === 'All' || g.category === categoryFilter)
    );
  }, [languageFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-[#926B07] dark:text-[#D4A843]">
          Authorized Official Streaming Directory
        </p>
        <h1 className="mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'ইসলামী গজল ও নাশিদ লাইব্রেরি' : 'Islamic Ghazal & Nasheed Library'}
        </h1>
        <p className="mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400 max-w-2xl">
          {isBn
            ? 'কলরব, কাশমে ইয়ার, সাইমুমসহ বাংলাদেশী, আরবি, উর্দু ও আন্তর্জাতিক ইসলামী গজল ও নাশিদের অনুমোদিত অফিসিয়াল লিংকসমূহ।'
            : 'Curated directory of Bangladeshi, Arabic, Urdu, Turkish, and international devotional artists with authorized official streaming links.'}
        </p>
      </div>

      {/* Transparent Licensing Notice */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs font-bengali text-slate-600 dark:text-slate-400">
        <ShieldCheck className="w-4 h-4 text-[#1B3B6F] dark:text-blue-400 shrink-0 mt-0.5" />
        <span>
          {isBn
            ? 'কপিরাইট ও নৈতিকতা নীতি: নূর-এ-ওহী কোনো শিল্পীর অনুমতিবিহীন অডিও ফাইল নিজ সার্ভারে সংরক্ষণ করে না। প্রতিটি আইটেম আপনাকে সরাসরি শিল্পীর অফিসিয়াল ও অনুমোদিত স্ট্রিমিং প্ল্যাটফর্মে নিয়ে যায়।'
            : 'Copyright notice: Noor-e-Wahi never hosts unauthorized audio files. All entries link directly to official, licensed artist streaming platforms.'}
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguageFilter(lang)}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                languageFilter === lang
                  ? 'bg-[#1B3B6F] text-white border-[#1B3B6F]'
                  : 'bg-white dark:bg-[#111B2E] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-[36px] px-3 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] w-fit"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? (isBn ? 'সকল ক্যাটাগরি' : 'All Categories') : c}
            </option>
          ))}
        </select>
      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((g) => (
          <div
            key={g.id}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-[#926B07] dark:text-[#D4A843] font-medium">
                  {g.language}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {g.country}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {g.category}
                </div>
                <Music2 className="w-4 h-4 text-[#1B3B6F] dark:text-blue-400 shrink-0" />
              </div>
              <h2 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                {g.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {g.artist} · {g.groupOrLabel}
              </p>
              <p className="mt-2 text-sm font-bengali text-slate-600 dark:text-slate-400 leading-relaxed">
                {g.noteBn}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <a
                href={g.officialSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-lg bg-[#1B3B6F] hover:bg-[#142C54] text-white text-xs font-semibold transition-colors"
              >
                <span>{isBn ? `${g.platformName}-এ শুনুন` : `Listen on ${g.platformName}`}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
