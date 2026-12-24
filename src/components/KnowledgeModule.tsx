import { useState } from 'react';
import { BookMarked, X } from 'lucide-react';
import type { AppSettings, KnowledgeArticle } from '../types';
import { KNOWLEDGE_ARTICLES, KNOWLEDGE_CATEGORIES } from '../data/knowledgeAndGhazals';

interface KnowledgeModuleProps {
  settings: AppSettings;
}

export default function KnowledgeModule({ settings }: KnowledgeModuleProps) {
  const isBn = settings.language === 'bn';
  const [category, setCategory] = useState<string>('all');
  const [activeArticle, setActiveArticle] = useState<KnowledgeArticle | null>(null);

  const visible = KNOWLEDGE_ARTICLES.filter(
    (a) => category === 'all' || a.category === category
  );

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-[#926B07] dark:text-[#D4A843]">
          Authentic Seerah, History &amp; Character
        </p>
        <h1 className="mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'ইসলামী জ্ঞান ও ইতিহাস লাইব্রেরি' : 'Islamic Knowledge Library'}
        </h1>
        <p className="mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400 max-w-2xl">
          {isBn
            ? 'নবী-রাসূলগণের জীবনী, চার খলিফা, সাহাবীগণ, ইসলামের ইতিহাস, আখলাক, প্যারেন্টিং ও কুরআন-সুন্নাহর চিরন্তন শিক্ষা।'
            : 'Source-backed biographies of the Prophets, Rightly Guided Caliphs, Companions, scholars, history, manners, and parenting.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {KNOWLEDGE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              category === c.id
                ? 'bg-[#1B3B6F] text-white border-[#1B3B6F] dark:bg-blue-600 dark:border-blue-600'
                : 'bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {isBn ? c.bn : c.en}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visible.map((art) => (
          <button
            key={art.id}
            onClick={() => setActiveArticle(art)}
            className="text-left p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors flex flex-col justify-between gap-4"
          >
            <div>
              <div className="text-xs text-[#926B07] dark:text-[#D4A843] font-medium">
                {art.eraOrSubtitle}
              </div>
              <h2 className="mt-2 text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100 leading-snug">
                {isBn ? art.titleBn : art.titleEn}
              </h2>
              <p className="mt-2 text-sm font-bengali text-slate-600 dark:text-slate-400 leading-relaxed">
                {isBn ? art.summaryBn : art.summaryEn}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between">
              <span className="truncate">{art.sources[0]}</span>
              <span className="text-[#1B3B6F] dark:text-blue-400 font-semibold shrink-0 ml-2">
                {isBn ? 'পড়ুন →' : 'Read →'}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-6"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[#926B07] dark:text-[#D4A843] font-medium">
                  {activeArticle.eraOrSubtitle}
                </div>
                <h3 className="mt-0.5 text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100">
                  {isBn ? activeArticle.titleBn : activeArticle.titleEn}
                </h3>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close article"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 font-bengali">
              {(isBn ? activeArticle.bodyBn : activeArticle.bodyEn).map((para, i) => (
                <p key={i} className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                  {para}
                </p>
              ))}

              <div className="p-4 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] border border-[#B8860B]/25 space-y-2">
                <div className="text-xs font-semibold text-[#926B07] dark:text-[#E7C673]">
                  {isBn ? 'আমাদের জন্য শিক্ষা' : 'Key Takeaways'}
                </div>
                <ul className="list-disc pl-5 text-sm text-slate-800 dark:text-slate-200 space-y-1">
                  {activeArticle.lessonsBn.map((l, idx) => (
                    <li key={idx}>{l}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500">
                <BookMarked className="w-3.5 h-3.5 text-[#1B3B6F] dark:text-blue-400" />
                <span>Sources: {activeArticle.sources.join(' · ')}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
