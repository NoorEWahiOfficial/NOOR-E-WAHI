import { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  Calendar,
  Compass,
  Loader2,
  MapPin,
  Navigation,
  Sunrise,
} from 'lucide-react';
import type { AppSettings, PrayerTimings } from '../types';
import {
  PRAYER_CALC_METHODS,
  PRAYER_NAMES_BN,
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  estimateOfflinePrayerTimes,
  formatTime12h,
  getNextPrayer,
} from '../lib/prayerCalc';
import { DEFAULT_LOCATION_PRESETS } from '../lib/storage';
import { ISLAMIC_OCCASIONS } from '../data/knowledgeAndGhazals';
import { apiUrl } from '../lib/api';
import {
  cancelPrayerNotifications,
  enablePrayerNotificationPermission,
  requestCurrentCoordinates,
  scheduleDailyPrayerNotifications,
} from '../lib/native';

interface PrayerModuleProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

interface CalendarDayRow {
  date: {
    readable: string;
    gregorian: { day: string };
    hijri: { day: string; month: { en: string; ar: string }; year: string };
  };
  timings: Record<string, string>;
}

export default function PrayerModule({ settings, onUpdateSettings }: PrayerModuleProps) {
  const isBn = settings.language === 'bn';
  const [timings, setTimings] = useState<PrayerTimings>(() =>
    estimateOfflinePrayerTimes(settings.location.lat, settings.location.lng)
  );
  const [hijriLabel, setHijriLabel] = useState<string>('');
  const [gregorianLabel, setGregorianLabel] = useState<string>('');
  const [dataSource, setDataSource] = useState<'live' | 'offline'>('offline');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(new Date());
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarRows, setCalendarRows] = useState<CalendarDayRow[]>([]);
  const [loadingCal, setLoadingCal] = useState(false);
  const [notifMsg, setNotifMsg] = useState<string | null>(null);

  const qiblaBearing = calculateQiblaBearing(settings.location.lat, settings.location.lng);
  const distanceKm = calculateDistanceToKaabaKm(settings.location.lat, settings.location.lng);
  const nextPrayer = getNextPrayer(timings, now);

  // Live 1-second clock for next prayer countdown
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Fetch accurate Aladhan prayer times
  useEffect(() => {
    let active = true;
    const fetchTimes = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          apiUrl(`/api/prayer/timings?lat=${settings.location.lat}&lng=${settings.location.lng}&method=${settings.calcMethod}&school=${settings.asrSchool}`)
        );
        if (!res.ok) throw new Error('Offline');
        const json = await res.json();
        if (active && json?.timings) {
          setTimings({
            Fajr: json.timings.Fajr,
            Sunrise: json.timings.Sunrise,
            Dhuhr: json.timings.Dhuhr,
            Asr: json.timings.Asr,
            Maghrib: json.timings.Maghrib,
            Isha: json.timings.Isha,
            Imsak: json.timings.Imsak,
          });
          if (json.date?.hijri) {
            const h = json.date.hijri;
            setHijriLabel(`${h.day} ${h.month.en} ${h.year} AH`);
          }
          if (json.date?.readable) setGregorianLabel(json.date.readable);
          setDataSource('live');
        }
      } catch {
        if (active) {
          setTimings(estimateOfflinePrayerTimes(settings.location.lat, settings.location.lng));
          setDataSource('offline');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchTimes();
    return () => {
      active = false;
    };
  }, [settings.location, settings.calcMethod, settings.asrSchool]);

  const loadMonthlyCalendar = async () => {
    setShowCalendar(true);
    if (calendarRows.length > 0) return;
    setLoadingCal(true);
    try {
      const m = new Date().getMonth() + 1;
      const y = new Date().getFullYear();
      const res = await fetch(
        apiUrl(`/api/prayer/calendar?lat=${settings.location.lat}&lng=${settings.location.lng}&method=${settings.calcMethod}&school=${settings.asrSchool}&month=${m}&year=${y}`)
      );
      if (res.ok) {
        const rows = (await res.json()) as CalendarDayRow[];
        setCalendarRows(rows);
      }
    } finally {
      setLoadingCal(false);
    }
  };

  // Device compass listener for mobile browsers
  const enableCompassSensor = async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    const handler = (e: DeviceOrientationEvent) => {
      const compassEvent = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof compassEvent.webkitCompassHeading === 'number') {
        setDeviceHeading(compassEvent.webkitCompassHeading);
      } else if (typeof e.alpha === 'number') {
        setDeviceHeading((360 - e.alpha) % 360);
      }
    };
    const devOri = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof devOri.requestPermission === 'function') {
      const res = await devOri.requestPermission();
      if (res !== 'granted') return;
    }
    window.addEventListener('deviceorientation', handler, true);
  };

  const handleUseGps = async () => {
    setNotifMsg(
      isBn
        ? 'সঠিক নামাজের সময় ও কিবলার দিক নির্ণয়ের জন্য আপনার লোকেশন ব্যবহার করা হচ্ছে...'
        : 'Requesting location only to calculate accurate prayer times and Qibla direction...'
    );
    try {
      const coords = await requestCurrentCoordinates();
      onUpdateSettings({
        location: {
          id: 'gps',
          nameEn: `GPS (${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)})`,
          nameBn: `বর্তমান অবস্থান (${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)})`,
          country: 'Detected',
          lat: coords.lat,
          lng: coords.lng,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      });
      setCalendarRows([]);
      setNotifMsg(isBn ? 'আপনার বর্তমান অবস্থান সফলভাবে আপডেট হয়েছে।' : 'Location updated successfully.');
    } catch {
      setNotifMsg(
        isBn
          ? 'লোকেশন অনুমতি পাওয়া যায়নি; তালিকা থেকে শহর নির্বাচন করুন।'
          : 'Location permission denied; please select a city manually.'
      );
    }
  };

  const toggleAzanNotifications = async () => {
    if (settings.azanNotifications) {
      await cancelPrayerNotifications();
      onUpdateSettings({ azanNotifications: false });
      setNotifMsg(isBn ? 'আজান রিমাইন্ডার বন্ধ করা হয়েছে।' : 'Azan reminders disabled.');
      return;
    }
    const granted = await enablePrayerNotificationPermission();
    if (granted) {
      await scheduleDailyPrayerNotifications(
        timings,
        isBn,
        isBn ? settings.location.nameBn : settings.location.nameEn
      );
      onUpdateSettings({ azanNotifications: true });
      setNotifMsg(
        isBn
          ? 'দৈনিক পাঁচ ওয়াক্ত নামাজের রিমাইন্ডার চালু হয়েছে।'
          : 'Daily prayer-time reminders scheduled.'
      );
    } else {
      setNotifMsg(
        isBn
          ? 'নামাজের রিমাইন্ডার পাঠাতে নোটিফিকেশন অনুমতি প্রয়োজন।'
          : 'Notification permission is required to deliver prayer reminders.'
      );
    }
  };

  const prayerRows: Array<{ key: keyof PrayerTimings; labelEn: string; labelBn: string }> = [
    { key: 'Fajr', labelEn: 'Fajr', labelBn: PRAYER_NAMES_BN.Fajr },
    { key: 'Sunrise', labelEn: 'Sunrise', labelBn: PRAYER_NAMES_BN.Sunrise },
    { key: 'Dhuhr', labelEn: 'Dhuhr', labelBn: PRAYER_NAMES_BN.Dhuhr },
    { key: 'Asr', labelEn: 'Asr', labelBn: PRAYER_NAMES_BN.Asr },
    { key: 'Maghrib', labelEn: 'Maghrib', labelBn: PRAYER_NAMES_BN.Maghrib },
    { key: 'Isha', labelEn: 'Isha', labelBn: PRAYER_NAMES_BN.Isha },
  ];

  const compassNeedleRotation = deviceHeading !== null ? qiblaBearing - deviceHeading : qiblaBearing;

  return (
    <div className="space-y-6">
      {/* Hero Banner with Live Countdown */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1B3B6F] text-white border border-[#B8860B]/25">
        <img
          src="/src/assets/images/mosque_qibla_dawn_1798038927908.jpg"
          alt="White marble mosque arches at dawn"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#102447]/95 via-[#1B3B6F]/85 to-[#102447]/90" />
        <div className="relative p-6 md:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="text-xs text-[#E7C673] font-medium">
              {isBn ? settings.location.nameBn : settings.location.nameEn}
              {hijriLabel && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{hijriLabel}</span>
                </>
              )}
              {gregorianLabel && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{gregorianLabel}</span>
                </>
              )}
            </div>
            <h1 className="mt-2 text-2xl md:text-3xl font-display font-semibold">
              {isBn ? 'নামাজের সময়সূচী ও কিবলা কম্পাস' : 'Prayer Times & Qibla Compass'}
            </h1>
            <p className="mt-1 text-xs text-blue-200">
              {dataSource === 'live'
                ? 'Calculated via Aladhan Prayer API'
                : 'Showing offline astronomical estimate (connect internet for exact local sync)'}
            </p>
          </div>

          <div className="md:text-right">
            <div className="text-xs text-[#E7C673] font-medium">
              {isBn ? 'পরবর্তী নামাজ' : 'Next Prayer'}
            </div>
            <div className="mt-0.5 text-2xl font-bengali-serif font-semibold">
              {isBn ? nextPrayer.nameBn : nextPrayer.name} · {formatTime12h(nextPrayer.time)}
            </div>
            <div className="font-mono-num text-xl text-white/95 mt-0.5">
              {nextPrayer.remainingLabel}
            </div>
          </div>
        </div>
      </div>

      {/* Location & Method Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E]">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500">
            {isBn ? 'শহর / লোকেশন' : 'City / Location'}
          </label>
          <select
            value={settings.location.id}
            onChange={(e) => {
              const found = DEFAULT_LOCATION_PRESETS.find((l) => l.id === e.target.value);
              if (found) {
                onUpdateSettings({ location: found });
                setCalendarRows([]);
              }
            }}
            className="w-full min-h-[40px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          >
            {DEFAULT_LOCATION_PRESETS.map((l) => (
              <option key={l.id} value={l.id}>
                {isBn ? `${l.nameBn} (${l.nameEn})` : `${l.nameEn}, ${l.country}`}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-xs font-medium text-slate-500">
            {isBn ? 'গণনা পদ্ধতি ও মাযহাব (আসর)' : 'Calculation Method & Asr School'}
          </label>
          <div className="flex gap-2">
            <select
              value={settings.calcMethod}
              onChange={(e) => {
                onUpdateSettings({ calcMethod: Number(e.target.value) });
                setCalendarRows([]);
              }}
              className="flex-1 min-h-[40px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            >
              {PRAYER_CALC_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <select
              value={settings.asrSchool}
              onChange={(e) => {
                onUpdateSettings({ asrSchool: Number(e.target.value) });
                setCalendarRows([]);
              }}
              className="min-h-[40px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            >
              <option value={1}>{isBn ? 'হানাফী' : 'Hanafi'}</option>
              <option value={0}>{isBn ? 'শাফেয়ী/জামহুর' : 'Shafi/Standard'}</option>
            </select>
          </div>
        </div>

        <div className="flex items-end gap-2">
          <button
            onClick={handleUseGps}
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <MapPin className="w-3.5 h-3.5 text-[#1B3B6F] dark:text-blue-400" />
            <span>GPS</span>
          </button>
          <button
            onClick={toggleAzanNotifications}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
              settings.azanNotifications
                ? 'bg-[#1B3B6F] text-white border-[#1B3B6F]'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {settings.azanNotifications ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            <span>{isBn ? 'আজান অ্যালার্ট' : 'Azan'}</span>
          </button>
        </div>
      </div>

      {notifMsg && (
        <div className="text-xs text-[#926B07] dark:text-[#D4A843] px-3">{notifMsg}</div>
      )}

      {/* Daily Timetable + Interactive Qibla Compass */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#1B3B6F] dark:text-slate-100">
              {isBn ? 'আজকের নামাজের সময়সূচী' : "Today's Prayer Timetable"}
            </h2>
            {loading && <Loader2 className="w-4 h-4 animate-spin text-[#B8860B]" />}
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {prayerRows.map((row) => {
              const isNext = nextPrayer.name === row.key;
              return (
                <div
                  key={row.key}
                  className={`py-4 px-3 rounded-lg flex items-center justify-between transition-colors ${
                    isNext ? 'bg-[#FDF2F4] dark:bg-[#2B1318]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {row.key === 'Sunrise' && <Sunrise className="w-4 h-4 text-[#B8860B]" />}
                    <div>
                      <div
                        className={`text-sm font-semibold font-bengali ${
                          isNext
                            ? 'text-[#9F1D2C] dark:text-[#E05A68]'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {isBn ? row.labelBn : row.labelEn}
                        {isNext && (
                          <span className="ml-2 text-xs font-medium">
                            · {isBn ? 'পরবর্তী' : 'Next'}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {isBn ? row.labelEn : row.labelBn}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-mono-num text-base font-semibold ${
                      isNext ? 'text-[#9F1D2C] dark:text-[#E05A68]' : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {formatTime12h(timings[row.key] || '')}
                  </div>
                </div>
              );
            })}
          </div>
          {timings.Imsak && (
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
              <span>{isBn ? 'সাহরির শেষ সময় (ইমসাক আনুমানিক)' : 'Sehri End (Imsak)'}</span>
              <span className="font-mono-num font-semibold">{formatTime12h(timings.Imsak)}</span>
            </div>
          )}
        </div>

        {/* Qibla Compass */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 flex flex-col items-center justify-between text-center">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#B8860B]" />
              <span>{isBn ? 'কিবলা দিক' : 'Qibla Compass'}</span>
            </h2>
            <span className="font-mono-num text-xs text-slate-500">
              {qiblaBearing.toFixed(1)}°
            </span>
          </div>

          {/* Crisp SVG Compass Dial */}
          <div className="relative my-6 w-52 h-52 flex items-center justify-center">
            <svg viewBox="0 0 220 220" className="w-full h-full">
              <circle
                cx="110"
                cy="110"
                r="100"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-slate-200 dark:text-slate-700"
              />
              <circle
                cx="110"
                cy="110"
                r="86"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 5"
                className="text-[#B8860B]/60"
              />
              <text x="110" y="28" textAnchor="middle" className="fill-[#1B3B6F] dark:fill-blue-300 text-[12px] font-bold">
                N
              </text>
              <text x="110" y="200" textAnchor="middle" className="fill-slate-400 text-[11px]">
                S
              </text>
              <text x="197" y="114" textAnchor="middle" className="fill-slate-400 text-[11px]">
                E
              </text>
              <text x="23" y="114" textAnchor="middle" className="fill-slate-400 text-[11px]">
                W
              </text>
              <g transform={`rotate(${compassNeedleRotation} 110 110)`} className="transition-transform duration-300">
                <polygon points="110,32 101,110 119,110" fill="#9F1D2C" />
                <polygon points="110,188 103,110 117,110" fill="#CBD5E1" />
                <circle cx="110" cy="110" r="8" fill="#B8860B" />
              </g>
            </svg>
          </div>

          <div className="space-y-2 w-full">
            <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {isBn
                ? `কাবা শরীফের দিক: উত্তর থেকে ${qiblaBearing.toFixed(1)}°`
                : `Kaaba Bearing: ${qiblaBearing.toFixed(1)}° clockwise from North`}
            </div>
            <div className="text-xs text-slate-500 font-mono-num">
              {isBn ? 'দূরত্ব:' : 'Distance:'} {distanceKm.toLocaleString()} km
            </div>
            <button
              onClick={enableCompassSensor}
              className="mt-2 inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Navigation className="w-3.5 h-3.5 text-[#1B3B6F] dark:text-blue-400" />
              <span>
                {deviceHeading !== null
                  ? isBn
                    ? `সেন্সর চালু (${Math.round(deviceHeading)}°)`
                    : `Live Sensor Active (${Math.round(deviceHeading)}°)`
                  : isBn
                    ? 'মোবাইল কম্পাস সেন্সর চালু করুন'
                    : 'Enable Live Compass Sensor'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Monthly Prayer / Ramadan Calendar Drawer Toggle */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#B8860B]" />
              <span>{isBn ? 'মাসিক নামাজ, হিজরি ও সাহরি-ইফতার তালিকা' : 'Monthly Prayer, Hijri & Sehri-Iftar Schedule'}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn ? settings.location.nameBn : settings.location.nameEn}
            </p>
          </div>
          <button
            onClick={() => (showCalendar ? setShowCalendar(false) : loadMonthlyCalendar())}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#1B3B6F] hover:bg-[#142C54] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {showCalendar ? (isBn ? 'তালিকা বন্ধ করুন' : 'Hide Schedule') : isBn ? 'পূর্ণ মাস দেখুন' : 'Load Monthly Schedule'}
          </button>
        </div>

        {showCalendar && (
          <div className="mt-5 overflow-x-auto">
            {loadingCal ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading monthly schedule...</span>
              </div>
            ) : calendarRows.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                {isBn ? 'মাসিক তালিকা লোড করতে ইন্টারনেট সংযোগ প্রয়োজন।' : 'Internet connection required to load monthly schedule.'}
              </p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-3">Date</th>
                    <th className="py-2.5 px-2">Hijri</th>
                    <th className="py-2.5 px-2">Fajr / Sehri</th>
                    <th className="py-2.5 px-2">Dhuhr</th>
                    <th className="py-2.5 px-2">Asr</th>
                    <th className="py-2.5 px-2">Maghrib / Iftar</th>
                    <th className="py-2.5 pl-2">Isha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-num">
                  {calendarRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="py-2.5 pr-3 font-sans font-medium">{row.date.readable}</td>
                      <td className="py-2.5 px-2 font-sans text-slate-500">
                        {row.date.hijri.day} {row.date.hijri.month.en}
                      </td>
                      <td className="py-2.5 px-2">{formatTime12h(row.timings.Fajr)}</td>
                      <td className="py-2.5 px-2">{formatTime12h(row.timings.Dhuhr)}</td>
                      <td className="py-2.5 px-2">{formatTime12h(row.timings.Asr)}</td>
                      <td className="py-2.5 px-2 text-[#9F1D2C] dark:text-[#E05A68] font-semibold">
                        {formatTime12h(row.timings.Maghrib)}
                      </td>
                      <td className="py-2.5 pl-2">{formatTime12h(row.timings.Isha)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Key Islamic Occasions */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#1B3B6F] dark:text-slate-100">
          {isBn ? 'ইসলামী বিশেষ দিবস ও হিজরি উপলক্ষ' : 'Islamic Calendar & Special Days'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ISLAMIC_OCCASIONS.map((occ) => (
            <div
              key={occ.id}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E]"
            >
              <div className="text-xs font-mono-num text-[#926B07] dark:text-[#D4A843] font-medium">
                {occ.hijriDate}
              </div>
              <h3 className="mt-1 font-bengali font-semibold text-base text-slate-900 dark:text-slate-100">
                {isBn ? occ.nameBn : occ.nameEn}
              </h3>
              <p className="mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400 leading-relaxed">
                {isBn ? occ.significanceBn : occ.significanceEn}
              </p>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs font-bengali text-[#1B3B6F] dark:text-blue-300">
                {occ.recommendedAmalBn}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
