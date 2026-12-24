import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Vibrate,
} from 'lucide-react';
import type {
  AppSettings,
  BookmarkItem,
  TasbihHistoryEntry,
  TasbihPreset,
} from '../types';
import {
  AUTHENTIC_DUAS,
  DAILY_AMAL_TASKS,
  DEFAULT_TASBIH_PRESETS,
  DUA_CATEGORIES,
} from '../data/duas';
import { storage, todayKey } from '../lib/storage';
import { triggerTasbihHaptic } from '../lib/native';

interface WorshipModuleProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: BookmarkItem) => void;
  initialSubTab?: 'tasbih' | 'dua' | 'amal';
  onStatsChange?: () => void;
}

export default function WorshipModule({
  settings,
  onUpdateSettings,
  bookmarks,
  onToggleBookmark,
  initialSubTab = 'tasbih',
  onStatsChange,
}: WorshipModuleProps) {
  const isBn = settings.language === 'bn';
  const [subTab, setSubTab] = useState<'tasbih' | 'dua' | 'amal'>(initialSubTab);

  // Tasbih persistent state
  const [customPresets, setCustomPresets] = useState<TasbihPreset[]>(() => storage.getTasbihCustom());
  const allPresets = useMemo(() => [...DEFAULT_TASBIH_PRESETS, ...customPresets], [customPresets]);
  const [current, setCurrent] = useState(() => storage.getTasbihCurrent());
  const [history, setHistory] = useState<TasbihHistoryEntry[]>(() => storage.getTasbihHistory());
  const [lifetime, setLifetime] = useState<number>(() => storage.getTasbihLifetime());
  const [isPaused, setIsPaused] = useState(false);
  const [customTargetInput, setCustomTargetInput] = useState('');
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [newZikrText, setNewZikrText] = useState('');
  const [newZikrMeaning, setNewZikrMeaning] = useState('');
  const [newZikrTarget, setNewZikrTarget] = useState(33);

  // Dua filter state
  const [duaCategory, setDuaCategory] = useState<string>('all');

  // Daily Amal state
  const today = todayKey();
  const [completedAmal, setCompletedAmal] = useState<string[]>(() => storage.getAmalForDate(today));

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const activePreset =
    allPresets.find((p) => p.id === current.presetId) || allPresets[0];

  const todayEntry = history.find((h) => h.date === today);
  const todayCount = todayEntry?.count || 0;
  const todayTargets = todayEntry?.completedTargets || 0;
  const progressPct = current.target > 0 ? Math.min(100, Math.round((current.count / current.target) * 100)) : 0;

  const persistCurrent = (next: { presetId: string; count: number; target: number }) => {
    setCurrent(next);
    storage.setTasbihCurrent(next);
  };

  const handleTap = () => {
    if (isPaused) return;
    const nextCount = current.count + 1;
    const hitTarget = current.target > 0 && nextCount % current.target === 0;
    void triggerTasbihHaptic(hitTarget, settings.vibrationEnabled);

    persistCurrent({ ...current, count: nextCount });

    const nextLifetime = lifetime + 1;
    setLifetime(nextLifetime);
    storage.setTasbihLifetime(nextLifetime);

    const updatedHistory = [...history];
    const idx = updatedHistory.findIndex((h) => h.date === today);
    if (idx >= 0) {
      const existing = updatedHistory[idx];
      updatedHistory[idx] = {
        ...existing,
        count: existing.count + 1,
        completedTargets: existing.completedTargets + (hitTarget ? 1 : 0),
        byPreset: {
          ...existing.byPreset,
          [activePreset.id]: (existing.byPreset[activePreset.id] || 0) + 1,
        },
      };
    } else {
      updatedHistory.unshift({
        date: today,
        count: 1,
        completedTargets: hitTarget ? 1 : 0,
        byPreset: { [activePreset.id]: 1 },
      });
    }
    const trimmed = updatedHistory.slice(0, 60);
    setHistory(trimmed);
    storage.setTasbihHistory(trimmed);
    onStatsChange?.();
  };

  const handleReset = () => {
    persistCurrent({ ...current, count: 0 });
  };

  const handleSelectPreset = (p: TasbihPreset) => {
    persistCurrent({ presetId: p.id, count: 0, target: p.defaultTarget });
  };

  const handleAddCustomZikr = () => {
    if (!newZikrText.trim()) return;
    const preset: TasbihPreset = {
      id: `custom-${Date.now()}`,
      arabic: newZikrText.trim(),
      transliterationBn: newZikrText.trim(),
      transliterationEn: newZikrText.trim(),
      meaningBn: newZikrMeaning.trim() || 'কাস্টম যিকির',
      meaningEn: newZikrMeaning.trim() || 'Custom Zikr',
      defaultTarget: Math.max(1, Number(newZikrTarget) || 33),
      source: 'Personal Custom Zikr',
      isCustom: true,
    };
    const next = [...customPresets, preset];
    setCustomPresets(next);
    storage.setTasbihCustom(next);
    persistCurrent({ presetId: preset.id, count: 0, target: preset.defaultTarget });
    setNewZikrText('');
    setNewZikrMeaning('');
    setShowAddCustom(false);
  };

  const handleDeleteCustom = (id: string) => {
    const next = customPresets.filter((c) => c.id !== id);
    setCustomPresets(next);
    storage.setTasbihCustom(next);
    if (current.presetId === id) {
      persistCurrent({ presetId: 'subhanallah', count: 0, target: 33 });
    }
  };

  const toggleAmalTask = (taskId: string) => {
    const next = completedAmal.includes(taskId)
      ? completedAmal.filter((id) => id !== taskId)
      : [...completedAmal, taskId];
    setCompletedAmal(next);
    storage.setAmalForDate(today, next);
    onStatsChange?.();
  };

  const filteredDuas = AUTHENTIC_DUAS.filter(
    (d) => duaCategory === 'all' || d.category === duaCategory
  );

  // SVG progress ring geometry
  const ringRadius = 112;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Segmented Sub-Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
            {isBn ? 'ইবাদত, দোয়া ও স্মার্ট তাসবিহ' : 'Daily Worship, Dua & Tasbih'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-bengali mt-0.5">
            {isBn
              ? 'সহীহ হাদিসভিত্তিক মাসনুন দোয়া, দৈনন্দিন আমল ও স্বয়ংক্রিয়ভাবে সংরক্ষিত তাসবিহ কাউন্টার।'
              : 'Authentic Masnun Duas, daily Sunnah practices, and persistent digital Tasbih tracker.'}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit shrink-0">
          <button
            onClick={() => setSubTab('tasbih')}
            className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              subTab === 'tasbih'
                ? 'bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {isBn ? 'তাসবিহ কাউন্টার' : 'Tasbih'}
          </button>
          <button
            onClick={() => setSubTab('dua')}
            className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              subTab === 'dua'
                ? 'bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {isBn ? 'দোয়া ও যিকির' : 'Dua & Azkar'}
          </button>
          <button
            onClick={() => setSubTab('amal')}
            className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              subTab === 'amal'
                ? 'bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {isBn ? 'দৈনন্দিন আমল' : 'Daily Amal'}
          </button>
        </div>
      </div>

      {/* --- SMART DIGITAL TASBIH COUNTER --- */}
      {subTab === 'tasbih' && (
        <div className="space-y-6">
          {/* Mandatory Today Summary Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-[#B8860B]/25 bg-[#1B3B6F] text-white p-6">
            <img
              src="/src/assets/images/tasbih_amber_light_1798038927763.jpg"
              alt="Amber and lapis blue tasbih prayer beads"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#102447]/95 via-[#1B3B6F]/90 to-[#102447]/92" />
            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div>
                <div className="text-sm font-bengali text-[#E7C673]">
                  আজ আপনি কতবার তাসবিহ পড়েছেন
                </div>
                <div className="mt-1 font-mono-num text-4xl font-bold text-white">
                  {todayCount.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-blue-200">
                  {isBn ? 'আজকের পূর্ণ লক্ষ্য (টার্গেট)' : "Today's Completed Targets"}
                </div>
                <div className="mt-1 font-mono-num text-2xl font-semibold text-[#F2D68A]">
                  {todayTargets}
                </div>
              </div>
              <div>
                <div className="text-xs text-blue-200">
                  {isBn ? 'সর্বমোট লাইফটাইম যিকির' : 'Total Lifetime Zikr Count'}
                </div>
                <div className="mt-1 font-mono-num text-2xl font-semibold text-white">
                  {lifetime.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Tactile Tap Circle */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 sm:p-8 flex flex-col items-center text-center">
              <div className="font-arabic text-3xl sm:text-4xl text-[#1B3B6F] dark:text-[#F2D68A] leading-relaxed">
                {activePreset.arabic}
              </div>
              <div className="mt-1 text-base font-semibold font-bengali text-slate-800 dark:text-slate-100">
                {isBn ? activePreset.transliterationBn : activePreset.transliterationEn}
              </div>
              <div className="text-xs text-slate-500 font-bengali mt-0.5">
                {isBn ? activePreset.meaningBn : activePreset.meaningEn} · {activePreset.source}
              </div>

              {/* Tap Target Circle with SVG Ring */}
              <button
                type="button"
                onClick={handleTap}
                disabled={isPaused}
                className="relative my-7 w-64 h-64 rounded-full flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#B8860B]/40 active:scale-[0.97] transition-transform disabled:opacity-60 cursor-pointer"
                aria-label="Increment Tasbih counter"
              >
                <svg viewBox="0 0 256 256" className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="128"
                    cy="128"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="10"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  <circle
                    cx="128"
                    cy="128"
                    r={ringRadius}
                    fill="none"
                    stroke="#B8860B"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-150"
                  />
                </svg>
                <div className="w-48 h-48 rounded-full bg-gradient-to-b from-[#1B3B6F] to-[#12274B] text-white flex flex-col items-center justify-center shadow-lg">
                  <span className="font-mono-num text-5xl font-bold tracking-tight">
                    {current.count}
                  </span>
                  <span className="mt-1 text-xs text-[#E7C673] font-mono-num">
                    / {current.target} ({progressPct}%)
                  </span>
                  <span className="mt-2 text-[11px] text-blue-200 font-bengali">
                    {isPaused ? (isBn ? 'বিরতি চলছে' : 'Paused') : isBn ? 'ট্যাপ করুন' : 'Tap to count'}
                  </span>
                </div>
              </button>

              {/* Target Selector */}
              <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
                {[33, 100, 500, 1000].map((t) => (
                  <button
                    key={t}
                    onClick={() => persistCurrent({ ...current, target: t })}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-mono-num font-semibold border transition-colors ${
                      current.target === t
                        ? 'bg-[#B8860B] border-[#B8860B] text-white'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {t}
                  </button>
                ))}
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    value={customTargetInput}
                    onChange={(e) => setCustomTargetInput(e.target.value)}
                    placeholder={isBn ? 'কাস্টম' : 'Custom'}
                    className="w-20 min-h-[38px] px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num"
                  />
                  <button
                    onClick={() => {
                      const val = Number(customTargetInput);
                      if (val > 0) {
                        persistCurrent({ ...current, target: val });
                        setCustomTargetInput('');
                      }
                    }}
                    className="min-h-[38px] px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Set
                  </button>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={() => setIsPaused((p) => !p)}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {isPaused ? <Play className="w-4 h-4 text-[#1B3B6F]" /> : <Pause className="w-4 h-4 text-[#B8860B]" />}
                  <span>{isPaused ? (isBn ? 'চালু করুন' : 'Resume') : isBn ? 'বিরতি' : 'Pause'}</span>
                </button>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#9F1D2C] dark:text-[#E05A68] hover:bg-[#FDF2F4] dark:hover:bg-[#2B1318]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{isBn ? 'রিসেট' : 'Reset'}</span>
                </button>
                <button
                  onClick={() => onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
                  className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border text-xs font-medium ${
                    settings.vibrationEnabled
                      ? 'border-[#1B3B6F] bg-[#1B3B6F] text-white'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Vibrate className="w-4 h-4" />
                  <span>{isBn ? 'ভাইব্রেশন' : 'Vibrate'}</span>
                </button>
              </div>
            </div>

            {/* Zikr Presets & Daily History */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-[#1B3B6F] dark:text-slate-100">
                    {isBn ? 'যিকির নির্বাচন করুন' : 'Select Zikr'}
                  </h2>
                  <button
                    onClick={() => setShowAddCustom((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#B8860B] dark:text-[#D4A843] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isBn ? 'কাস্টম যিকির' : 'Custom'}</span>
                  </button>
                </div>

                {showAddCustom && (
                  <div className="mb-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <input
                      type="text"
                      value={newZikrText}
                      onChange={(e) => setNewZikrText(e.target.value)}
                      placeholder={isBn ? 'যিকির লিখুন (আরবি বা বাংলা)...' : 'Zikr text (Arabic/English/Bengali)...'}
                      className="w-full min-h-[38px] px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E]"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newZikrMeaning}
                        onChange={(e) => setNewZikrMeaning(e.target.value)}
                        placeholder={isBn ? 'অর্থ (ঐচ্ছিক)' : 'Meaning (optional)'}
                        className="flex-1 min-h-[38px] px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E]"
                      />
                      <input
                        type="number"
                        value={newZikrTarget}
                        onChange={(e) => setNewZikrTarget(Number(e.target.value))}
                        className="w-20 min-h-[38px] px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] font-mono-num"
                      />
                    </div>
                    <button
                      onClick={handleAddCustomZikr}
                      className="w-full min-h-[38px] rounded-lg bg-[#1B3B6F] text-white text-xs font-semibold"
                    >
                      {isBn ? 'সংরক্ষণ করুন' : 'Add Zikr'}
                    </button>
                  </div>
                )}

                <div className="space-y-1.5">
                  {allPresets.map((p) => {
                    const active = p.id === activePreset.id;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-colors ${
                          active
                            ? 'border-[#B8860B] bg-[#FDF8EB] dark:bg-[#261E0C]'
                            : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-900'
                        }`}
                      >
                        <button
                          onClick={() => handleSelectPreset(p)}
                          className="flex-1 text-left min-w-0"
                        >
                          <div className="font-bengali text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {isBn ? p.transliterationBn : p.transliterationEn}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {p.arabic} · Target {p.defaultTarget}
                          </div>
                        </button>
                        {p.isCustom && (
                          <button
                            onClick={() => handleDeleteCustom(p.id)}
                            aria-label="Delete custom zikr"
                            className="p-2 text-slate-400 hover:text-[#9F1D2C]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Daily Zikr History */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-5">
                <h2 className="text-sm font-semibold text-[#1B3B6F] dark:text-slate-100 mb-3">
                  {isBn ? 'দৈনিক যিকির ইতিহাস' : 'Daily Zikr History'}
                </h2>
                {history.length === 0 ? (
                  <p className="text-xs text-slate-500 font-bengali">
                    {isBn ? 'এখনও কোনো ইতিহাস সংরক্ষিত হয়নি। গণনা শুরু করলে স্বয়ংক্রিয়ভাবে সেভ হবে।' : 'History appears automatically as you begin counting.'}
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {history.slice(0, 7).map((entry) => (
                      <div key={entry.date} className="py-2.5 flex items-center justify-between font-mono-num">
                        <span className="text-slate-600 dark:text-slate-400">{entry.date}</span>
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {entry.count}
                          </span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="text-[#926B07] dark:text-[#D4A843]">
                            {entry.completedTargets} targets
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DUA & AZKAR LIBRARY --- */}
      {subTab === 'dua' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {DUA_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setDuaCategory(cat.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  duaCategory === cat.id
                    ? 'bg-[#1B3B6F] text-white border-[#1B3B6F] dark:bg-blue-600 dark:border-blue-600'
                    : 'bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {isBn ? cat.labelBn : cat.labelEn}
              </button>
            ))}
          </div>

          <div className="space-y-5">
            {filteredDuas.map((dua) => {
              const bmId = `dua:${dua.id}`;
              const isBm = bookmarks.some((b) => b.id === bmId);
              return (
                <article
                  key={dua.id}
                  className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#926B07] dark:text-[#D4A843] font-medium">
                        {dua.source}
                      </div>
                      <h3 className="mt-1 text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100">
                        {isBn ? dua.titleBn : dua.titleEn}
                      </h3>
                    </div>
                    <button
                      onClick={() =>
                        onToggleBookmark({
                          id: bmId,
                          type: 'dua',
                          title: isBn ? dua.titleBn : dua.titleEn,
                          subtitle: dua.meaningBn.slice(0, 90),
                          reference: dua.source,
                          arabic: dua.arabic,
                          savedAt: new Date().toISOString(),
                        })
                      }
                      aria-label="Bookmark Dua"
                      className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg ${
                        isBm
                          ? 'text-[#B8860B] bg-[#FDF8EB] dark:bg-[#261E0C]'
                          : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={isBm ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p className="font-arabic text-2xl sm:text-3xl text-right text-slate-900 dark:text-slate-50 leading-loose">
                    {dua.arabic}
                  </p>

                  <div className="space-y-2 text-sm font-bengali">
                    <p className="text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-800 dark:text-slate-200">{isBn ? 'উচ্চারণ:' : 'Pronunciation:'}</strong>{' '}
                      {dua.pronunciationBn}
                    </p>
                    <p className="text-slate-800 dark:text-slate-200 text-[15px] leading-relaxed">
                      <strong>{isBn ? 'অর্থ:' : 'Meaning:'}</strong> {isBn ? dua.meaningBn : dua.meaningEn}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-800 dark:text-slate-200">{isBn ? 'কখন ও কীভাবে পড়বেন:' : 'When & How:'}</strong>{' '}
                      {isBn ? dua.whenAndHowBn : dua.whenAndHowEn}
                    </p>
                  </div>

                  {/* Required Authentic Virtue Section */}
                  <div className="p-4 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] border border-[#B8860B]/25">
                    <div className="flex items-center gap-1.5 text-xs font-semibold font-bengali text-[#926B07] dark:text-[#E7C673] mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>এই দোয়া পাঠ করলে কী হয়?</span>
                    </div>
                    <p className="text-sm font-bengali text-slate-800 dark:text-slate-200 leading-relaxed">
                      {isBn ? dua.virtueQuestionAnswerBn : dua.virtueEn}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* --- DAILY AMAL CHECKLIST --- */}
      {subTab === 'amal' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100">
                {isBn ? 'আজকের দৈনন্দিন আমল তালিকা' : "Today's Sunnah & Amal Checklist"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{today}</p>
            </div>
            <div className="font-mono-num text-sm font-semibold text-[#926B07] dark:text-[#D4A843]">
              {completedAmal.length} / {DAILY_AMAL_TASKS.length}
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#B8860B] transition-all duration-300"
              style={{ width: `${Math.round((completedAmal.length / DAILY_AMAL_TASKS.length) * 100)}%` }}
            />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {DAILY_AMAL_TASKS.map((task) => {
              const done = completedAmal.includes(task.id);
              return (
                <button
                  key={task.id}
                  onClick={() => toggleAmalTask(task.id)}
                  className="w-full py-4 flex items-center justify-between gap-3 text-left min-h-[56px]"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-[#1B3B6F] border-[#1B3B6F] text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {done && <Check className="w-4 h-4" />}
                    </span>
                    <span
                      className={`font-bengali text-sm sm:text-base ${
                        done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {isBn ? task.titleBn : task.titleEn}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 whitespace-nowrap">
                    {isBn ? task.timeWindowBn : task.timeWindowEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
