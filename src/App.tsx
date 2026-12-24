import { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Home,
  Moon,
  ScrollText,
  Search,
  Settings,
  Sparkles,
  Sun,
  WifiOff,
} from 'lucide-react';
import type {
  AppSettings,
  AppTab,
  BookmarkItem,
  QuranReadingProgress,
} from './types';
import { storage, todayKey } from './lib/storage';
import {
  hideSplashScreenSafely,
  registerAndroidLifecycle,
  syncStatusBar,
  useNetworkStatus,
} from './lib/native';
import DashboardModule from './components/DashboardModule';
import QuranModule from './components/QuranModule';
import HadithModule from './components/HadithModule';
import PrayerModule from './components/PrayerModule';
import WorshipModule from './components/WorshipModule';
import MasailModule from './components/MasailModule';
import KnowledgeModule from './components/KnowledgeModule';
import GhazalModule from './components/GhazalModule';
import AiAssistantModule from './components/AiAssistantModule';
import SearchModule from './components/SearchModule';
import SettingsBackupModule from './components/SettingsBackupModule';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings());
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [quranJumpSurah, setQuranJumpSurah] = useState<number | null>(null);
  const [worshipSubTab, setWorshipSubTab] = useState<'tasbih' | 'dua' | 'amal'>('tasbih');

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => storage.getBookmarks());
  const [progress, setProgress] = useState<QuranReadingProgress>(() => storage.getProgress());
  const [statsTick, setStatsTick] = useState(0);
  const isOnline = useNetworkStatus();

  const isBn = settings.language === 'bn';

  // Keep <html> .dark class & Android StatusBar strictly synced with settings.theme
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    void syncStatusBar(settings.theme);
  }, [settings.theme]);

  // Hide native splash screen once React mounts and wire Android back button + lifecycle
  useEffect(() => {
    void hideSplashScreenSafely();
    return registerAndroidLifecycle({
      onBackButton: () => {
        if (activeTab !== 'dashboard') {
          setActiveTab('dashboard');
          return true;
        }
        return false;
      },
      onResume: () => setStatsTick((t) => t + 1),
    });
  }, [activeTab]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      storage.setSettings(next);
      return next;
    });
  };

  const toggleBookmark = (item: BookmarkItem) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.id === item.id);
      const next = exists ? prev.filter((b) => b.id !== item.id) : [item, ...prev];
      storage.setBookmarks(next);
      return next;
    });
  };

  const updateReadingProgress = (surah: number, surahName: string, ayah: number) => {
    setProgress((prev) => {
      const readSurahs = prev.readSurahs.includes(surah)
        ? prev.readSurahs
        : [...prev.readSurahs, surah];
      const next: QuranReadingProgress = {
        lastSurah: surah,
        lastSurahName: surahName,
        lastAyah: ayah,
        totalAyahsRead: prev.totalAyahsRead + 1,
        readSurahs,
        updatedAt: new Date().toISOString(),
      };
      storage.setProgress(next);
      return next;
    });
  };

  const handleNavigate = (
    tab: AppTab,
    options?: { surah?: number; subTab?: 'tasbih' | 'dua' | 'amal' }
  ) => {
    if (options?.surah) setQuranJumpSurah(options.surah);
    if (options?.subTab) setWorshipSubTab(options.subTab);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDataRestored = () => {
    setSettings(storage.getSettings());
    setBookmarks(storage.getBookmarks());
    setProgress(storage.getProgress());
    setStatsTick((t) => t + 1);
  };

  // Compute today's live dashboard stats
  const today = todayKey();
  const tasbihTodayCount =
    storage.getTasbihHistory().find((h) => h.date === today)?.count || 0;
  const amalCompletedCount = storage.getAmalForDate(today).length;
  void statsTick; // trigger recompute when worship stats update

  const primaryNavItems: Array<{ tab: AppTab; labelBn: string; labelEn: string }> = [
    { tab: 'dashboard', labelBn: 'হোম', labelEn: 'Dashboard' },
    { tab: 'quran', labelBn: 'কুরআন', labelEn: 'Quran' },
    { tab: 'hadith', labelBn: 'হাদিস', labelEn: 'Hadith' },
    { tab: 'worship', labelBn: 'ইবাদত', labelEn: 'Worship' },
    { tab: 'library', labelBn: 'লাইব্রেরি', labelEn: 'Library' },
  ];

  const isNavActive = (tab: AppTab) => {
    if (tab === 'library' && (activeTab === 'masail' || activeTab === 'ghazals')) return true;
    if (tab === 'worship' && activeTab === 'prayer') return true;
    return activeTab === tab;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100 islamic-geo-pattern transition-colors">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-14 bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            onClick={() => handleNavigate('dashboard')}
            className="text-lg font-display font-bold tracking-tight text-[#1B3B6F] dark:text-[#F2D68A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Noor-e-Wahi
          </button>

          {/* Zone 2: 5 concise single-line desktop nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {primaryNavItems.map((item) => {
              const active = isNavActive(item.tab);
              return (
                <button
                  key={item.tab}
                  onClick={() => handleNavigate(item.tab)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                    active
                      ? 'text-[#1B3B6F] dark:text-[#F2D68A] border-[#B8860B]'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-[#1B3B6F] dark:hover:text-slate-100'
                  }`}
                >
                  {isBn ? item.labelBn : item.labelEn}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              onClick={() => handleNavigate('ai')}
              className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#1B3B6F] hover:bg-[#142C54] dark:bg-[#C99726] dark:hover:bg-[#B8860B] text-white dark:text-[#0B1220] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isBn ? 'এআই প্রশ্ন' : 'Ask AI'}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Workspace Utility Ribbon (non-sticky so mobile sticky height stays well under 15%) */}
      <div className="border-b border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-[#111B2E]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 text-xs font-medium shrink-0">
            {[
              { tab: 'prayer' as AppTab, bn: 'নামাজ ও কিবলা', en: 'Prayer' },
              { tab: 'masail' as AppTab, bn: 'মাসায়েল', en: 'Masail' },
              { tab: 'ghazals' as AppTab, bn: 'গজল ও নাশিদ', en: 'Ghazals' },
              { tab: 'library' as AppTab, bn: 'জ্ঞানভাণ্ডার', en: 'Knowledge' },
            ].map((link) => (
              <button
                key={link.tab}
                onClick={() => handleNavigate(link.tab)}
                className={`px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                  activeTab === link.tab
                    ? 'bg-[#1B3B6F]/10 dark:bg-blue-500/20 text-[#1B3B6F] dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {isBn ? link.bn : link.en}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => handleNavigate('search')}
              aria-label="Universal Search"
              className="min-h-[34px] px-2.5 inline-flex items-center gap-1 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isBn ? 'খুঁজুন' : 'Search'}</span>
            </button>
            <button
              onClick={() => updateSettings({ language: isBn ? 'en' : 'bn' })}
              className="min-h-[34px] px-2.5 rounded-md text-xs font-semibold text-[#1B3B6F] dark:text-[#F2D68A] hover:bg-slate-200/60 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {isBn ? 'EN' : 'বাংলা'}
            </button>
            <button
              onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              aria-label="Toggle Light or Dark mode"
              className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#D4A843]" />
              ) : (
                <Moon className="w-4 h-4 text-[#1B3B6F]" />
              )}
            </button>
            <button
              onClick={() => handleNavigate('settings')}
              aria-label="Settings and Offline Backup"
              className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Offline Connectivity Banner (only shown when disconnected) */}
      {!isOnline && (
        <div
          role="status"
          className="bg-[#9F1D2C] text-white text-xs font-bengali px-4 py-2"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isBn
                ? 'ইন্টারনেট সংযোগ নেই। পূর্বে সংরক্ষিত কুরআন, হাদিস, দোয়া ও তাসবিহ অফলাইনে ব্যবহার করতে পারবেন।'
                : 'No internet connection. Previously downloaded Quran, Hadith, Duas, and Tasbih remain available offline.'}
            </span>
          </div>
        </div>
      )}

      {/* Main Content Canvas */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-14">
        {activeTab === 'dashboard' && (
          <DashboardModule
            settings={settings}
            bookmarks={bookmarks}
            progress={progress}
            tasbihTodayCount={tasbihTodayCount}
            amalCompletedCount={amalCompletedCount}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'quran' && (
          <QuranModule
            settings={settings}
            onUpdateSettings={updateSettings}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            progress={progress}
            onUpdateProgress={updateReadingProgress}
            initialSurah={quranJumpSurah}
          />
        )}
        {activeTab === 'hadith' && (
          <HadithModule
            settings={settings}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
          />
        )}
        {activeTab === 'prayer' && (
          <PrayerModule settings={settings} onUpdateSettings={updateSettings} />
        )}
        {activeTab === 'worship' && (
          <WorshipModule
            settings={settings}
            onUpdateSettings={updateSettings}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            initialSubTab={worshipSubTab}
            onStatsChange={() => setStatsTick((t) => t + 1)}
          />
        )}
        {activeTab === 'masail' && (
          <MasailModule
            settings={settings}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
          />
        )}
        {activeTab === 'library' && <KnowledgeModule settings={settings} />}
        {activeTab === 'ghazals' && <GhazalModule settings={settings} />}
        {activeTab === 'ai' && <AiAssistantModule settings={settings} />}
        {activeTab === 'search' && (
          <SearchModule settings={settings} onNavigate={handleNavigate} />
        )}
        {activeTab === 'settings' && (
          <SettingsBackupModule
            settings={settings}
            onUpdateSettings={updateSettings}
            onDataRestored={handleDataRestored}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-bengali">
            Noor-e-Wahi (নূর-এ-ওহী) · প্রামাণ্য কুরআন, সহীহ হাদিস ও ইসলামী জ্ঞানের প্ল্যাটফর্ম
          </span>
          <div className="flex items-center gap-4">
            <button onClick={() => handleNavigate('search')} className="hover:underline">
              Search
            </button>
            <button onClick={() => handleNavigate('settings')} className="hover:underline">
              Offline &amp; Backup
            </button>
            <button onClick={() => handleNavigate('ai')} className="hover:underline">
              Ask AI
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (54px + safe-area so combined sticky height stays <= 15%) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 pb-safe bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        {[
          { tab: 'dashboard' as AppTab, label: isBn ? 'হোম' : 'Home', icon: Home },
          { tab: 'quran' as AppTab, label: isBn ? 'কুরআন' : 'Quran', icon: BookOpen },
          { tab: 'hadith' as AppTab, label: isBn ? 'হাদিস' : 'Hadith', icon: ScrollText },
          { tab: 'prayer' as AppTab, label: isBn ? 'নামাজ' : 'Prayer', icon: Compass },
          { tab: 'worship' as AppTab, label: isBn ? 'তাসবিহ' : 'Worship', icon: Sparkles },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => handleNavigate(item.tab, item.tab === 'worship' ? { subTab: 'tasbih' } : undefined)}
              className={`flex flex-col items-center justify-center h-full transition-colors ${
                active
                  ? 'text-[#1B3B6F] dark:text-[#F2D68A]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
