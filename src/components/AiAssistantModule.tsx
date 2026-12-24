import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AiAnswerPayload, AiMessage, AppSettings } from '../types';
import { apiUrl } from '../lib/api';

interface AiAssistantModuleProps {
  settings: AppSettings;
}

const SAMPLE_QUESTIONS = [
  'ইসলামে সত্যবাদিতার গুরুত্ব কুরআন ও হাদিসের আলোকে বলুন।',
  'রোজার কথা ভুলে কিছু খেয়ে ফেললে কী হয়?',
  'জুমার দিনের প্রামাণ্য সুন্নাহ আমলগুলো কী কী?',
  'What is the difference between Fard and Sunnah prayers?',
];

export default function AiAssistantModule({ settings }: AiAssistantModuleProps) {
  const isBn = settings.language === 'bn';
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const askQuestion = async (questionText?: string) => {
    const q = (questionText ?? input).trim();
    if (!q || loading) return;
    setInput('');

    const userMsg: AiMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await fetch(apiUrl('/api/ai/ask'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          language: settings.language,
          history: nextHistory
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.answer?.summary || m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to get an answer right now.');
      }
      const answer = data as AiAnswerPayload;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: answer.summary,
          answer,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: '',
          error: err instanceof Error ? err.message : 'Network error. Please try again.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const certaintyColor = (level: AiAnswerPayload['certaintyLevel']) => {
    if (level === 'Established Consensus') return 'text-[#1B3B6F] dark:text-blue-300';
    if (level === 'Scholarly Difference') return 'text-[#926B07] dark:text-[#E7C673]';
    return 'text-[#9F1D2C] dark:text-[#E05A68]';
  };

  return (
    <div className="space-y-5 flex flex-col max-w-4xl mx-auto">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-[#926B07] dark:text-[#D4A843]">
          Evidence-Based Research Assistant · Bengali, Arabic &amp; English
        </p>
        <h1 className="mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'ইসলামী প্রশ্নোত্তর সহকারী' : 'Islamic AI Question & Answer'}
        </h1>
        <p className="mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400">
          {isBn
            ? 'বাংলা, আরবি বা ইংরেজিতে প্রশ্ন করুন। উত্তরগুলো কুরআন, সহীহ হাদিস ও প্রতিষ্ঠিত ফিকহী উৎসের ভিত্তিতে প্রদত্ত; জটিল ফতোয়ার জন্য সর্বদা যোগ্য আলেমের পরামর্শ নিন।'
            : 'Ask in Bengali, Arabic, or English. Answers distinguish consensus, scholarly differences, and items needing verification—never fabricating religious rulings.'}
        </p>
      </div>

      {/* Empty State / Suggested Questions */}
      {messages.length === 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] flex items-center justify-center text-[#B8860B] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bengali font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'নির্ভরযোগ্যতা ও সতর্কতার নীতিমালা' : 'Accuracy & Reliability Commitment'}
              </h2>
              <p className="text-xs font-bengali text-slate-600 dark:text-slate-400 leading-relaxed mt-1">
                {isBn
                  ? 'এই সহকারী কোনো মনগড়া আয়াত, হাদিস বা জাল রেফারেন্স তৈরি করে না। কোনো হাদিস নম্বর নিশ্চিত না হলে তা স্পষ্টভাবে জানিয়ে দেয়। এটি ব্যক্তিগত ফতোয়ার বিকল্প নয়।'
                  : 'This assistant avoids fabricating verses, Hadiths, or exact numbers, clearly flags uncertainties, and recommends qualified scholars for personal Fatwas.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => askQuestion(q)}
                className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#B8860B]/60 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs sm:text-sm font-bengali text-slate-700 dark:text-slate-300 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Conversation Stream */}
      <div className="space-y-5">
        {messages.map((m) => (
          <div
            key={m.id}
            className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            {m.role === 'user' ? (
              <div className="max-w-xl px-5 py-3 rounded-2xl bg-[#1B3B6F] text-white text-sm font-bengali leading-relaxed">
                {m.text}
              </div>
            ) : m.error ? (
              <div className="max-w-2xl p-4 rounded-xl border border-[#9F1D2C]/30 bg-[#FDF2F4] dark:bg-[#2B1318] text-sm text-[#9F1D2C] dark:text-[#F4A6AE] flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{m.error}</span>
              </div>
            ) : m.answer ? (
              <div className="w-full max-w-3xl p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] space-y-4">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#B8860B]" />
                  <span className={certaintyColor(m.answer.certaintyLevel)}>
                    {m.answer.certaintyLevel}
                  </span>
                </div>

                <p className="text-base font-bengali font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                  {m.answer.summary}
                </p>

                <p className="text-sm font-bengali text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {m.answer.detailedExplanation}
                </p>

                {m.answer.references?.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <div className="text-xs font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{isBn ? 'সূত্র ও দলীলসমূহ' : 'Cited Sources & Notes'}</span>
                    </div>
                    {m.answer.references.map((ref, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-xs font-bengali space-y-1"
                      >
                        <div className="text-slate-500">
                          <strong className="text-slate-800 dark:text-slate-200">{ref.type}</strong>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{ref.source}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="text-[#926B07] dark:text-[#D4A843]">{ref.grading}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {ref.excerpt}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {m.answer.madhhabDifferences && (
                  <div className="text-xs font-bengali text-slate-600 dark:text-slate-400 p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                    <strong className="text-slate-800 dark:text-slate-200">
                      {isBn ? 'মাযহাবগত মতভেদ:' : 'Scholarly Differences:'}
                    </strong>{' '}
                    {m.answer.madhhabDifferences}
                  </div>
                )}

                <div className="p-3 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] text-xs font-bengali text-[#926B07] dark:text-[#E7C673]">
                  {m.answer.scholarNote}
                </div>
              </div>
            ) : null}
          </div>
        ))}

        {loading && (
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex items-center gap-3 text-sm text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-[#B8860B]" />
            <span className="font-bengali">
              {isBn ? 'প্রামাণ্য সূত্র যাচাই করে উত্তর প্রস্তুত করা হচ্ছে...' : 'Researching reliable sources...'}
            </span>
          </div>
        )}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion();
        }}
        className="sticky bottom-20 lg:bottom-4 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-[#111B2E]/95 backdrop-blur-md shadow-lg flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isBn
              ? 'আপনার ইসলামী প্রশ্ন লিখুন (বাংলা, আরবি বা ইংরেজিতে)...'
              : 'Ask an Islamic question in Bengali, Arabic, or English...'
          }
          className="flex-1 min-h-[44px] px-4 py-2 bg-transparent text-sm font-bengali focus:outline-none text-slate-900 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={loading || input.trim().length < 3}
          className="min-h-[44px] px-5 rounded-xl bg-[#1B3B6F] hover:bg-[#142C54] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">{isBn ? 'জিজ্ঞাসা করুন' : 'Ask'}</span>
        </button>
      </form>
    </div>
  );
}
