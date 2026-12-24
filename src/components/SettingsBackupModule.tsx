import { useEffect, useRef, useState } from 'react';
import {
  Database,
  Download,
  Moon,
  Sun,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Info,
  ShieldCheck,
} from 'lucide-react';
import type { AppSettings } from '../types';
import { offlineDb, storage, type OfflineEntry } from '../lib/storage';

interface SettingsBackupModuleProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onDataRestored: () => void;
}

export default function SettingsBackupModule({
  settings,
  onUpdateSettings,
  onDataRestored,
}: SettingsBackupModuleProps) {
  const isBn = settings.language === 'bn';
  const [offlineItems, setOfflineItems] = useState<Array<Omit<OfflineEntry, 'data'>>>([]);
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const loadMeta = async () => {
    const meta = await offlineDb.listMeta();
    setOfflineItems(meta);
  };

  useEffect(() => {
    loadMeta();
  }, []);

  const totalKb = Math.round(
    offlineItems.reduce((acc, i) => acc + i.sizeBytes, 0) / 1024
  );

  const handleExport = () => {
    const json = storage.exportAllBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noor-e-wahi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg({
      ok: true,
      text: isBn
        ? 'আপনার সমস্ত অগ্রগতি ও বুকমার্ক ব্যাকআপ ফাইল হিসেবে ডাউনলোড হয়েছে।'
        : 'Backup file downloaded successfully.',
    });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = storage.importBackup(String(reader.result || ''));
      setBackupMsg({ ok: result.ok, text: result.message });
      if (result.ok) onDataRestored();
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'সেটিংস, অফলাইন ও ব্যাকআপ' : 'Settings, Offline & Backup'}
        </h1>
        <p className="mt-1 text-sm font-bengali text-slate-600 dark:text-slate-400">
          {isBn
            ? 'থিম, ভাষা, অফলাইনে সংরক্ষিত কুরআন/হাদিস পরিচালনা এবং ডেটা ব্যাকআপ ও পুনরুদ্ধার।'
            : 'Manage theme, language, offline Quran/Hadith downloads, and portable JSON backup/recovery.'}
        </p>
      </div>

      {/* Appearance & Reading Preferences */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'থিম ও ভাষা পছন্দ' : 'Display & Language'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900">
            <span className="text-sm font-medium">{isBn ? 'ডার্ক / লাইট মোড' : 'Appearance'}</span>
            <button
              onClick={() =>
                onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              className="inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-xs font-semibold"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#D4A843]" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#1B3B6F]" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900">
            <span className="text-sm font-medium">{isBn ? 'অ্যাপের ভাষা' : 'App Language'}</span>
            <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
              <button
                onClick={() => onUpdateSettings({ language: 'bn' })}
                className={`px-3 py-1 rounded-md text-xs font-semibold ${
                  isBn ? 'bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300' : 'text-slate-500'
                }`}
              >
                বাংলা
              </button>
              <button
                onClick={() => onUpdateSettings({ language: 'en' })}
                className={`px-3 py-1 rounded-md text-xs font-semibold ${
                  !isBn ? 'bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300' : 'text-slate-500'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm cursor-pointer">
            <span>{isBn ? 'ইংরেজি অনুবাদ দেখান' : 'Show English Quran Translation'}</span>
            <input
              type="checkbox"
              checked={settings.showEnglishTranslation}
              onChange={(e) => onUpdateSettings({ showEnglishTranslation: e.target.checked })}
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm cursor-pointer">
            <span>{isBn ? 'তাসবিহ ভাইব্রেশন' : 'Tasbih Vibration Feedback'}</span>
            <input
              type="checkbox"
              checked={settings.vibrationEnabled}
              onChange={(e) => onUpdateSettings({ vibrationEnabled: e.target.checked })}
            />
          </label>
        </div>
      </div>

      {/* Backup & Recovery */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'ব্যাকআপ ও পুনরুদ্ধার (Backup & Recovery)' : 'Backup & Recovery'}
        </h2>
        <p className="text-xs font-bengali text-slate-600 dark:text-slate-400">
          {isBn
            ? 'আপনার সমস্ত বুকমার্ক, তাসবিহ ইতিহাস, কুরআন পড়ার অগ্রগতি ও দৈনন্দিন আমল এই ডিভাইসে নিরাপদে সংরক্ষিত থাকে। ক্লাউড সিঙ্ক ছাড়াও যেকোনো সময় JSON ব্যাকআপ ফাইল ডাউনলোড ও রিস্টোর করতে পারেন।'
            : 'All bookmarks, Tasbih history, Quran progress, and Daily Amal records are persisted locally on this device. Export a JSON backup anytime to move across devices.'}
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#1B3B6F] hover:bg-[#142C54] text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>{isBn ? 'ব্যাকআপ ডাউনলোড (JSON)' : 'Export Backup JSON'}</span>
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold"
          >
            <Upload className="w-4 h-4 text-[#B8860B]" />
            <span>{isBn ? 'ব্যাকআপ পুনরুদ্ধার করুন' : 'Restore from Backup'}</span>
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
        </div>

        {backupMsg && (
          <div
            className={`text-xs flex items-center gap-2 ${
              backupMsg.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#9F1D2C] dark:text-[#F4A6AE]'
            }`}
          >
            {backupMsg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{backupMsg.text}</span>
          </div>
        )}
      </div>

      {/* Offline Downloaded Storage Manager */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2">
            <Database className="w-4 h-4 text-[#B8860B]" />
            <span>{isBn ? 'অফলাইন সংরক্ষিত কন্টেন্ট' : 'Offline Cached Library'}</span>
          </h2>
          <span className="text-xs font-mono-num text-slate-500">
            {offlineItems.length} items · {totalKb.toLocaleString()} KB
          </span>
        </div>

        {offlineItems.length === 0 ? (
          <p className="text-xs font-bengali text-slate-500">
            {isBn
              ? 'কোনো সূরা বা হাদিস অধ্যায় এখনও অফলাইনে সেভ করা হয়নি। কুরআন বা হাদিস পড়ার সময় "অফলাইন সেভ" বাটনে ট্যাপ করুন।'
              : 'No Surahs or Hadith chapters saved offline yet. Tap "Save Offline" inside any Surah or Hadith chapter.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {offlineItems.map((item) => (
              <div key={item.key} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-medium text-slate-900 dark:text-slate-100">{item.label}</div>
                  <div className="text-slate-500 font-mono-num">
                    {item.category} · {Math.round(item.sizeBytes / 1024)} KB
                  </div>
                </div>
                <button
                  onClick={async () => {
                    await offlineDb.remove(item.key);
                    loadMeta();
                  }}
                  className="p-2 text-slate-400 hover:text-[#9F1D2C]"
                  aria-label="Remove offline item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {offlineItems.length > 0 && (
          <button
            onClick={async () => {
              await offlineDb.clearAll();
              loadMeta();
            }}
            className="text-xs text-[#9F1D2C] dark:text-[#E05A68] hover:underline"
          >
            {isBn ? 'সমস্ত অফলাইন ক্যাশ মুছুন' : 'Clear all offline cache'}
          </button>
        )}
      </div>

      {/* Transparent API & Data Sources */}
      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs font-bengali text-slate-600 dark:text-slate-400 leading-relaxed">
        <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[#1B3B6F] dark:text-blue-400" />
          <span>{isBn ? 'প্রামাণ্য ডেটাবেস ও এপিআই তথ্য' : 'Data Sources & Transparency'}</span>
        </div>
        <p>• Holy Quran (114 Surahs, 30 Juz, 6,236 verses &amp; audio): AlQuran Cloud Open API (free, no key required).</p>
        <p>• Word-by-Word Bengali &amp; Tafsir: Quran.com Public API v4 (free).</p>
        <p>• Six Major Hadith Collections (Kutub al-Sittah): fawazahmed0/hadith-api Open Editions (free CDN).</p>
        <p>• Prayer Times, Hijri Date &amp; Qibla: Aladhan API (free) with built-in offline astronomical fallback.</p>
        <p>• AI Islamic Q&amp;A: Server-side Gemini API (requires GEMINI_API_KEY configured in Secrets panel).</p>
        <p>• Islamic Ghazals &amp; Nasheeds: Authorized links to official artist platforms to respect copyright.</p>
        <p>• Cloud Sync: Firebase setup was declined; progress persists locally via localStorage &amp; IndexedDB with full JSON backup/restore.</p>
      </div>

      {/* In-App Privacy Policy (Google Play Store Requirement) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs font-bengali text-slate-600 dark:text-slate-400 leading-relaxed">
        <div className="text-sm font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#B8860B]" />
          <span>{isBn ? 'গোপনীয়তা নীতি (Privacy Policy)' : 'Privacy Policy'}</span>
        </div>
        <p>
          {isBn
            ? 'নূর-এ-ওহী আপনার ব্যক্তিগত গোপনীয়তাকে সর্বোচ্চ সম্মান করে। কোনো বিজ্ঞাপন ট্র্যাকার ব্যবহার করা হয় না এবং আপনার বুকমার্ক, তাসবিহ ইতিহাস ও পড়ার অগ্রগতি শুধুমাত্র আপনার ডিভাইসেই সংরক্ষিত থাকে।'
            : 'Noor-e-Wahi respects your privacy. No advertising trackers are used, and your bookmarks, Tasbih history, and reading progress stay locally on your device.'}
        </p>
        <p>
          {isBn
            ? 'লোকেশন (ঐচ্ছিক): কেবল আপনি GPS বাটনে ক্লিক করলে সঠিক নামাজের সময় ও কিবলা নির্ণয়ের জন্য ব্যবহৃত হয়। নোটিফিকেশন (ঐচ্ছিক): কেবল আজান রিমাইন্ডার চালু করলে ব্যবহৃত হয়। এআই প্রশ্নোত্তর: আপনার প্রশ্ন নিরাপদ HTTPS সংযোগের মাধ্যমে আমাদের সার্ভারে পাঠানো হয়।'
            : 'Location (optional): requested only when you tap GPS to compute prayer times and Qibla direction. Notifications (optional): requested only when you enable Azan reminders. AI Q&A: questions are sent securely over HTTPS to our server endpoint so no private keys are stored on your device.'}
        </p>
      </div>
    </div>
  );
}
