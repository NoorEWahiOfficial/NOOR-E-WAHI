import type { PrayerTimings } from '../types';

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

/**
 * Computes exact Great-Circle initial bearing from user coordinates to the Kaaba in Makkah.
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const phiK = toRad(KAABA_LAT);
  const lambdaK = toRad(KAABA_LNG);
  const phi = toRad(lat);
  const lambda = toRad(lng);
  const y = Math.sin(lambdaK - lambda);
  const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(lambdaK - lambda);
  const bearing = toDeg(Math.atan2(y, x));
  return (bearing + 360) % 360;
}

/**
 * Computes Great-Circle distance (km) to the Kaaba.
 */
export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRad(KAABA_LAT - lat);
  const dLng = toRad(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/**
 * Parses "HH:MM" (ignoring optional "(BST)" suffixes) into minutes from midnight.
 */
export function parseTimeToMinutes(timeStr: string): number {
  const clean = timeStr.trim().split(' ')[0];
  const [h, m] = clean.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function formatTime12h(timeStr: string): string {
  const clean = timeStr.trim().split(' ')[0];
  const [h, m] = clean.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export interface NextPrayerInfo {
  name: 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
  nameBn: string;
  time: string;
  remainingLabel: string;
  secondsRemaining: number;
}

const PRAYER_BN: Record<string, string> = {
  Fajr: 'ফজর',
  Sunrise: 'সূর্যোদয়',
  Dhuhr: 'যোহর',
  Asr: 'আসর',
  Maghrib: 'মাগরিব',
  Isha: 'ইশা',
};

export function getNextPrayer(timings: PrayerTimings, now: Date = new Date()): NextPrayerInfo {
  const currentSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const order: Array<'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'> = [
    'Fajr',
    'Dhuhr',
    'Asr',
    'Maghrib',
    'Isha',
  ];

  for (const name of order) {
    const tSec = parseTimeToMinutes(timings[name]) * 60;
    if (tSec > currentSec) {
      const diff = tSec - currentSec;
      const hrs = Math.floor(diff / 3600);
      const mins = Math.floor((diff % 3600) / 60);
      const secs = diff % 60;
      return {
        name,
        nameBn: PRAYER_BN[name],
        time: timings[name],
        remainingLabel: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
        secondsRemaining: diff,
      };
    }
  }

  // Next prayer is tomorrow's Fajr
  const fajrSec = parseTimeToMinutes(timings.Fajr) * 60;
  const diff = 86400 - currentSec + fajrSec;
  const hrs = Math.floor(diff / 3600);
  const mins = Math.floor((diff % 3600) / 60);
  const secs = diff % 60;
  return {
    name: 'Fajr',
    nameBn: PRAYER_BN.Fajr,
    time: timings.Fajr,
    remainingLabel: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    secondsRemaining: diff,
  };
}

/**
 * Lightweight offline solar prayer time fallback (approximation using astronomical equations)
 * so the user still sees helpful local estimates if the Aladhan API is temporarily unreachable.
 */
export function estimateOfflinePrayerTimes(lat: number, lng: number, date = new Date()): PrayerTimings {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const eqTime =
    -7.655 * Math.sin(toRad((360 / 365) * (dayOfYear - 81))) +
    9.873 * Math.sin(toRad(2 * (360 / 365) * (dayOfYear - 81)));
  const decl = 23.45 * Math.sin(toRad((360 / 365) * (284 + dayOfYear)));
  const tzOffset = -date.getTimezoneOffset() / 60;
  const solarNoon = 12 + tzOffset - lng / 15 - eqTime / 60;

  const hourAngle = (angle: number) => {
    const cosH =
      (Math.sin(toRad(angle)) - Math.sin(toRad(lat)) * Math.sin(toRad(decl))) /
      (Math.cos(toRad(lat)) * Math.cos(toRad(decl)));
    if (cosH > 1) return 0;
    if (cosH < -1) return 12;
    return toDeg(Math.acos(cosH)) / 15;
  };

  const toHHMM = (hr: number) => {
    const norm = ((hr % 24) + 24) % 24;
    const h = Math.floor(norm);
    const m = Math.round((norm - h) * 60);
    return `${String(h === 24 ? 0 : m === 60 ? (h + 1) % 24 : h).padStart(2, '0')}:${String(m === 60 ? 0 : m).padStart(2, '0')}`;
  };

  const sunriseH = solarNoon - hourAngle(-0.833);
  const sunsetH = solarNoon + hourAngle(-0.833);
  const fajrH = solarNoon - hourAngle(-18);
  const ishaH = solarNoon + hourAngle(-18);
  const asrAngle = toDeg(Math.atan(1 / (2 + Math.tan(toRad(Math.abs(lat - decl))))));
  const asrH = solarNoon + hourAngle(asrAngle);

  return {
    Fajr: toHHMM(fajrH),
    Sunrise: toHHMM(sunriseH),
    Dhuhr: toHHMM(solarNoon + 0.03),
    Asr: toHHMM(asrH),
    Maghrib: toHHMM(sunsetH),
    Isha: toHHMM(ishaH),
  };
}

export const PRAYER_CALC_METHODS = [
  { id: 1, label: 'University of Islamic Sciences, Karachi (Bangladesh Standard)' },
  { id: 3, label: 'Muslim World League (MWL)' },
  { id: 4, label: 'Umm al-Qura University, Makkah' },
  { id: 5, label: 'Egyptian General Authority of Survey' },
  { id: 2, label: 'Islamic Society of North America (ISNA)' },
  { id: 12, label: 'Union Organization Islamic de France' },
];

export const QURAN_RECITERS = [
  { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy', nameBn: 'মিশারি রশিদ আল-আফাসি' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary', nameBn: 'মাহমুদ খলিল আল-হুসারি' },
  { id: 'ar.abdurrahmaansudais', name: 'Abdurrahman As-Sudais', nameBn: 'আব্দুর রহমান আস-সুদাইস' },
  { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit (Murattal)', nameBn: 'আব্দুল বাসিত (মুরাত্তাল)' },
  { id: 'ar.minshawi', name: 'Muhammad Siddiq Al-Minshawi', nameBn: 'মুহাম্মাদ সিদ্দিক আল-মিনশাবি' },
];

export const PRAYER_NAMES_BN = PRAYER_BN;
