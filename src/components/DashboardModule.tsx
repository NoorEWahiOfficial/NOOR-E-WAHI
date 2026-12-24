import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Library,
  Music2,
  Scale,
  ScrollText,
  Search,
  Sparkles,
  Bookmark,
} from 'lucide-react';
import type {
  AppSettings,
  AppTab,
  BookmarkItem,
  PrayerTimings,
  QuranReadingProgress,
} from '../types';
import {
  PRAYER_NAMES_BN,
  estimateOfflinePrayerTimes,
  formatTime12h,
  getNextPrayer,
} from '../lib/prayerCalc';
import { AUTHENTIC_DUAS, DAILY_AMAL_TASKS } from '../data/duas';
import { BENGALI_SURAH_NAMES } from '../data/surahMeta';
import { storage, todayKey } from '../lib/storage';
import { apiUrl } from '../lib/api';

interface DashboardModuleProps {
  settings: AppSettings;
  bookmarks: BookmarkItem[];
  progress: QuranReadingProgress;
  tasbihTodayCount: number;
  amalCompletedCount: number;
  onNavigate: (tab: AppTab, options?: { surah?: number; subTab?: 'tasbih' | 'dua' | 'amal' }) => void;
}

export default function DashboardModule({
  settings,
  bookmarks,
  progress,
  tasbihTodayCount,
  amalCompletedCount,
  onNavigate,
}: DashboardModuleProps) {
  const isBn = settings.language === 'bn';
  const [timings, setTimings] = useState<PrayerTimings>(() =>
    estimateOfflinePrayerTimes(settings.location.lat, settings.location.lng)
  );
  const [hijriLabel, setHijriLabel] = useState('');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(
      apiUrl(`/api/prayer/timings?lat=${settings.location.lat}&lng=${settings.location.lng}&method=${settings.calcMethod}&school=${settings.asrSchool}`)
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json?.timings) {
          setTimings({
            Fajr: json.timings.Fajr,
            Sunrise: json.timings.Sunrise,
            Dhuhr: json.timings.Dhuhr,
            Asr: json.timings.Asr,
            Maghrib: json.timings.Maghrib,
            Isha: json.timings.Isha,
          });
          if (json.date?.hijri) {
            setHijriLabel(`${json.date.hijri.day} ${json.date.hijri.month.en} ${json.date.hijri.year} AH`);
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [settings.location, settings.calcMethod, settings.asrSchool]);

  const nextPrayer = getNextPrayer(timings, now);
  const dailyDua = AUTHENTIC_DUAS[new Date().getDate() % AUTHENTIC_DUAS.length];
  const today = todayKey();
  const lifetimeTasbih = storage.getTasbihLifetime();

  const quickActions: Array<{
    tab: AppTab;
    subTab?: 'tasbih' | 'dua' | 'amal';
    titleBn: string;
    titleEn: string;
    descBn: string;
    descEn: string;
    icon: typeof BookOpen;
    accent: string;
  }> = [
    {
      tab: 'quran',
      titleBn: 'আল-কুরআন',
      titleEn: 'Holy Quran',
      descBn: '১১৪ সূরা, তাফসীর ও অডিও',
      descEn: '114 Surahs, Tafsir & audio',
      icon: BookOpen,
      accent: 'text-[#1B3B6F] dark:text-blue-400',
    },
    {
      tab: 'hadith',
      titleBn: 'হাদিস শরীফ',
      titleEn: 'Kutub al-Sittah',
      descBn: '৬টি প্রসিদ্ধ হাদিস গ্রন্থ',
      descEn: '6 authentic collections',
      icon: ScrollText,
      accent: 'text-[#926B07] dark:text-[#D4A843]',
    },
    {
      tab: 'prayer',
      titleBn: 'নামাজ ও কিবলা',
      titleEn: 'Prayer & Qibla',
      descBn: 'সময়সূচী ও কম্পাস',
      descEn: 'Timetable & compass',
      icon: Compass,
      accent: 'text-[#9F1D2C] dark:text-[#E05A68]',
    },
    {
      tab: 'masail',
      titleBn: 'মাসায়েল',
      titleEn: 'Masail & Fiqh',
      descBn: '১৩ বিষয়ে ফিকহী সমাধান',
      descEn: '13 Fiqh categories',
      icon: Scale,
      accent: 'text-[#1B3B6F] dark:text-blue-400',
    },
    {
      tab: 'library',
      titleBn: 'জ্ঞানভাণ্ডার',
      titleEn: 'Knowledge',
      descBn: 'নবী, সাহাবী ও ইতিহাস',
      descEn: 'Prophets, Sahaba & history',
      icon: Library,
      accent: 'text-[#926B07] dark:text-[#D4A843]',
    },
    {
      tab: 'ghazals',
      titleBn: 'গজল ও নাশিদ',
      titleEn: 'Ghazals',
      descBn: 'কলরব, কাশমে ইয়ার ও আন্তর্জাতিক',
      descEn: 'Authorized streaming links',
      icon: Music2,
      accent: 'text-[#9F1D2C] dark:text-[#E05A68]',
    },
  ];

  const prayerStripOrder: Array<keyof PrayerTimings> = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  return (
    <div className="space-y-8">
      {/* Sanctuary Hero Split */}
      <section className="relative overflow-hidden rounded-3xl border border-[#B8860B]/30 bg-[#102447] text-white">
        <img
          src="/src/assets/images/noor_hero_sanctuary_1798038925845.jpg"
          alt="Noor-e-Wahi illuminated Islamic courtyard"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C1C38]/95 via-[#102447]/80 to-[#0C1C38]/65" />

        <div className="relative p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-medium text-[#F2D68A]">
              <span>{isBn ? settings.location.nameBn : settings.location.nameEn}</span>
              {hijriLabel && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{hijriLabel}</span>
                </>
              )}
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="font-mono-num">{today}</span>
            </div>

            <div className="font-arabic text-2xl sm:text-3xl text-[#F2D68A]/95 text-left" dir="rtl">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-semibold tracking-tight leading-tight">
              {isBn ? 'নূর-এ-ওহী' : 'Noor-e-Wahi'}
              <span className="block mt-1 text-xl sm:text-2xl font-bengali font-medium text-blue-100">
                {isBn
                  ? 'কুরআন, হাদিস, ইবাদত ও প্রামাণ্য ইসলামী জ্ঞানের আলোকবর্তিকা'
                  : 'Authentic Quran, Hadith, Prayer & Islamic Knowledge Platform'}
              </span>
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('quran', { surah: progress.lastSurah || 1 })}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C99726] hover:bg-[#B8860B] text-[#0B1220] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {isBn ? 'কুরআন পাঠ চালিয়ে যান' : 'Continue Quran'}
                </span>
              </button>
              <button
                onClick={() => onNavigate('search')}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>{isBn ? 'সর্বজনীন অনুসন্ধান' : 'Universal Search'}</span>
              </button>
            </div>
          </div>

          {/* Next Prayer Countdown Anchor */}
          <div className="lg:col-span-5 lg:text-right space-y-2 border-t lg:border-t-0 lg:border-l border-white/15 pt-5 lg:pt-0 lg:pl-8">
            <div className="text-xs font-medium text-[#F2D68A]">
              {isBn ? 'পরবর্তী নামাজের সময়' : 'Next Prayer'}
            </div>
            <div className="text-2xl sm:text-3xl font-bengali-serif font-semibold">
              {isBn ? nextPrayer.nameBn : nextPrayer.name}
            </div>
            <div className="text-sm text-blue-100 font-mono-num">
              {formatTime12h(nextPrayer.time)}
            </div>
            <div className="text-4xl font-mono-num font-bold text-white tracking-tight pt-1">
              {nextPrayer.remainingLabel}
            </div>
            <button
              onClick={() => onNavigate('prayer')}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#F2D68A] hover:underline"
            >
              <span>{isBn ? 'পূর্ণ সময়সূচী ও কিবলা' : 'Full timetable & Qibla'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Today's Full Prayer Times Ribbon */}
      <section className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {prayerStripOrder.map((pKey) => {
          const isNext = nextPrayer.name === pKey;
          return (
            <button
              key={pKey}
              onClick={() => onNavigate('prayer')}
              className={`p-3.5 rounded-xl border text-center transition-colors ${
                isNext
                  ? 'border-[#9F1D2C]/50 bg-[#FDF2F4] dark:bg-[#2B1318]'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/50'
              }`}
            >
              <div
                className={`text-xs font-medium font-bengali ${
                  isNext
                    ? 'text-[#9F1D2C] dark:text-[#E05A68]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isBn ? PRAYER_NAMES_BN[pKey] : pKey}
              </div>
              <div
                className={`mt-1 font-mono-num text-sm font-semibold ${
                  isNext
                    ? 'text-[#9F1D2C] dark:text-[#E05A68]'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatTime12h(timings[pKey] || '')}
              </div>
            </button>
          );
        })}
      </section>

      {/* Personal Progress 4-Column Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('worship', { subTab: 'tasbih' })}
          className="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors"
        >
          <div className="text-xs font-bengali text-[#926B07] dark:text-[#D4A843] font-medium">
            আজ আপনি কতবার তাসবিহ পড়েছেন
          </div>
          <div className="mt-2 font-mono-num text-3xl font-bold text-[#1B3B6F] dark:text-slate-100">
            {tasbihTodayCount.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono-num">
            {isBn ? 'মোট:' : 'Lifetime:'} {lifetimeTasbih.toLocaleString()}
          </div>
        </button>

        <button
          onClick={() => onNavigate('worship', { subTab: 'amal' })}
          className="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors"
        >
          <div className="text-xs font-bengali text-slate-500">
            {isBn ? 'দৈনন্দিন আমল অগ্রগতি' : 'Daily Amal Progress'}
          </div>
          <div className="mt-2 font-mono-num text-3xl font-bold text-[#1B3B6F] dark:text-slate-100">
            {amalCompletedCount} / {DAILY_AMAL_TASKS.length}
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#B8860B]"
              style={{ width: `${Math.round((amalCompletedCount / DAILY_AMAL_TASKS.length) * 100)}%` }}
            />
          </div>
        </button>

        <button
          onClick={() => onNavigate('quran', { surah: progress.lastSurah })}
          className="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors"
        >
          <div className="text-xs font-bengali text-slate-500">
            {isBn ? 'কুরআন পড়ার অগ্রগতি' : 'Quran Reading Progress'}
          </div>
          <div className="mt-2 text-xl font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100 truncate">
            {isBn ? BENGALI_SURAH_NAMES[progress.lastSurah] || progress.lastSurahName : progress.lastSurahName}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono-num">
            {isBn ? 'আয়াত' : 'Ayah'} {progress.lastAyah} · {progress.readSurahs.length}/114 Surahs
          </div>
        </button>

        <button
          onClick={() => onNavigate('settings')}
          className="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors"
        >
          <div className="text-xs font-bengali text-slate-500">
            {isBn ? 'সংরক্ষিত বুকমার্ক' : 'Saved Bookmarks'}
          </div>
          <div className="mt-2 font-mono-num text-3xl font-bold text-[#9F1D2C] dark:text-[#E05A68]">
            {bookmarks.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {isBn ? 'অফলাইন ও ব্যাকআপ' : 'Manage offline & backup'}
          </div>
        </button>
      </section>

      {/* Quick Explore Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
            {isBn ? 'সকল বিভাগসমূহ' : 'Explore Noor-e-Wahi'}
          </h2>
          <button
            onClick={() => onNavigate('ai')}
            className="text-xs font-semibold text-[#926B07] dark:text-[#E7C673] hover:underline inline-flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isBn ? 'ইসলামী এআই প্রশ্নোত্তর' : 'Ask Islamic AI'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                onClick={() => onNavigate(item.tab, { subTab: item.subTab })}
                className="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors space-y-3"
              >
                <Icon className={`w-5 h-5 ${item.accent}`} />
                <div>
                  <div className="font-bengali-serif font-semibold text-base text-slate-900 dark:text-slate-100">
                    {isBn ? item.titleBn : item.titleEn}
                  </div>
                  <div className="text-xs font-bengali text-slate-500 mt-0.5">
                    {isBn ? item.descBn : item.descEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Dua & Daily Hadith Two-Column Editorial Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#926B07] dark:text-[#D4A843]">
              {isBn ? 'আজকের মাসনুন দোয়া' : 'Daily Masnun Dua'} · {dailyDua.source}
            </div>
            <h3 className="text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100">
              {isBn ? dailyDua.titleBn : dailyDua.titleEn}
            </h3>
            <p className="font-arabic text-2xl text-right text-slate-900 dark:text-slate-50 leading-loose">
              {dailyDua.arabic}
            </p>
            <p className="text-sm font-bengali text-slate-700 dark:text-slate-300 leading-relaxed">
              {isBn ? dailyDua.meaningBn : dailyDua.meaningEn}
            </p>
          </div>
          <button
            onClick={() => onNavigate('worship', { subTab: 'dua' })}
            className="text-xs font-semibold text-[#1B3B6F] dark:text-blue-400 hover:underline self-start"
          >
            {isBn ? 'এই দোয়া পাঠ করলে কী হয়? →' : 'Read virtues & full Dua library →'}
          </button>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#9F1D2C] dark:text-[#E05A68]">
              {isBn ? 'আজকের সহীহ হাদিস' : 'Daily Authentic Hadith'} · Sahih al-Bukhari &amp; Sahih Muslim
            </div>
            <h3 className="text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100">
              {isBn ? 'কাজের ফলাফল নিয়তের ওপর নির্ভরশীল' : 'Actions Are Judged by Intentions'}
            </h3>
            <p className="font-arabic text-2xl text-right text-slate-900 dark:text-slate-50 leading-loose">
              إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى
            </p>
            <p className="text-sm font-bengali text-slate-700 dark:text-slate-300 leading-relaxed">
              {isBn
                ? 'রাসূলুল্লাহ ﷺ বলেছেন: "নিশ্চয়ই সকল কাজ নিয়তের ওপর নির্ভরশীল, এবং প্রত্যেক ব্যক্তি তা-ই পাবে যা সে নিয়ত করে।"'
                : 'The Prophet ﷺ said: "Verily, actions are judged by intentions, and every person shall have what they intended."'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('hadith')}
            className="text-xs font-semibold text-[#1B3B6F] dark:text-blue-400 hover:underline self-start"
          >
            {isBn ? 'কুতুবে সিত্তাহ পড়ুন →' : 'Browse Kutub al-Sittah →'}
          </button>
        </div>
      </section>

      {/* Saved Bookmarks Preview */}
      {bookmarks.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#B8860B]" />
            <span>{isBn ? 'সাম্প্রতিক সংরক্ষিত বুকমার্ক' : 'Recently Saved Bookmarks'}</span>
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {bookmarks.slice(0, 5).map((bm) => (
              <div key={bm.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium font-bengali text-slate-900 dark:text-slate-100 truncate">
                    {bm.title}
                  </div>
                  <div className="text-xs text-slate-500 truncate">{bm.reference}</div>
                </div>
                <span className="text-xs text-[#926B07] dark:text-[#D4A843] capitalize shrink-0">
                  {bm.type}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
