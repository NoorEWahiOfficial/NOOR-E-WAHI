import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { Geolocation } from '@capacitor/geolocation';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { PrayerTimings, ThemeMode } from '../types';
import { parseTimeToMinutes } from './prayerCalc';

export const isNativeAndroid = (): boolean =>
  Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

/**
 * Tracks live internet connectivity across Android (Capacitor Network plugin)
 * and standard web browsers.
 */
export function useNetworkStatus(): boolean {
  const [connected, setConnected] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    if (Capacitor.isNativePlatform()) {
      Network.getStatus()
        .then((status) => setConnected(status.connected))
        .catch(() => {});

      const listenerPromise = Network.addListener('networkStatusChange', (status) => {
        setConnected(status.connected);
      });
      cleanup = () => {
        listenerPromise.then((h) => h.remove()).catch(() => {});
      };
    } else {
      const onOnline = () => setConnected(true);
      const onOffline = () => setConnected(false);
      window.addEventListener('online', onOnline);
      window.addEventListener('offline', onOffline);
      cleanup = () => {
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
      };
    }

    return () => {
      cleanup?.();
    };
  }, []);

  return connected;
}

/**
 * Synchronizes Android status bar colors & icon contrast with Light/Dark theme.
 */
export async function syncStatusBar(theme: ThemeMode): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    if (theme === 'dark') {
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: '#0B1220' });
    } else {
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: '#1B3B6F' });
    }
  } catch {
    // Ignore on platforms that don't expose StatusBar
  }
}

export async function hideSplashScreenSafely(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await SplashScreen.hide();
  } catch {
    // Ignore if unavailable
  }
}

/**
 * Registers Android hardware back-button handler and app foreground/background lifecycle.
 */
export function registerAndroidLifecycle(options: {
  onBackButton: () => boolean; // Return true if handled internally, false to exit app
  onResume?: () => void;
  onPause?: () => void;
}): () => void {
  if (!Capacitor.isNativePlatform()) return () => {};

  const backPromise = CapApp.addListener('backButton', ({ canGoBack }) => {
    const handled = options.onBackButton();
    if (!handled) {
      if (canGoBack) {
        window.history.back();
      } else {
        CapApp.exitApp();
      }
    }
  });

  const statePromise = CapApp.addListener('appStateChange', ({ isActive }) => {
    if (isActive) {
      options.onResume?.();
    } else {
      options.onPause?.();
    }
  });

  return () => {
    backPromise.then((h) => h.remove()).catch(() => {});
    statePromise.then((h) => h.remove()).catch(() => {});
  };
}

/**
 * Requests location permission only on explicit user action (GPS button).
 */
export async function requestCurrentCoordinates(): Promise<{
  lat: number;
  lng: number;
}> {
  if (Capacitor.isNativePlatform()) {
    const perm = await Geolocation.checkPermissions();
    if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
      const requested = await Geolocation.requestPermissions();
      if (requested.location !== 'granted' && requested.coarseLocation !== 'granted') {
        throw new Error('Location permission denied.');
      }
    }
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 12000,
    });
    return { lat: pos.coords.latitude, lng: pos.coords.longitude };
  }

  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation unavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 12000 }
    );
  });
}

/**
 * Requests notification permission only when user enables Azan reminders.
 */
export async function enablePrayerNotificationPermission(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    const check = await LocalNotifications.checkPermissions();
    if (check.display === 'granted') return true;
    const req = await LocalNotifications.requestPermissions();
    return req.display === 'granted';
  }
  if (!('Notification' in window)) return false;
  const perm = await Notification.requestPermission();
  return perm === 'granted';
}

const PRAYER_NOTIF_IDS: Array<{ key: keyof PrayerTimings; id: number; labelBn: string; labelEn: string }> = [
  { key: 'Fajr', id: 101, labelBn: 'ফজরের নামাজের সময় হয়েছে', labelEn: 'Time for Fajr Prayer' },
  { key: 'Dhuhr', id: 102, labelBn: 'যোহরের নামাজের সময় হয়েছে', labelEn: 'Time for Dhuhr Prayer' },
  { key: 'Asr', id: 103, labelBn: 'আসরের নামাজের সময় হয়েছে', labelEn: 'Time for Asr Prayer' },
  { key: 'Maghrib', id: 104, labelBn: 'মাগরিবের নামাজের সময় হয়েছে', labelEn: 'Time for Maghrib Prayer' },
  { key: 'Isha', id: 105, labelBn: 'ইশার নামাজের সময় হয়েছে', labelEn: 'Time for Isha Prayer' },
];

export async function scheduleDailyPrayerNotifications(
  timings: PrayerTimings,
  isBn: boolean,
  cityName: string
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true;
  try {
    await cancelPrayerNotifications();
    const now = new Date();
    const notifications = PRAYER_NOTIF_IDS.map((p) => {
      const timeVal = timings[p.key];
      const mins = timeVal ? parseTimeToMinutes(timeVal) : 0;
      const fireDate = new Date(now);
      fireDate.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
      if (fireDate.getTime() <= now.getTime()) {
        fireDate.setDate(fireDate.getDate() + 1);
      }
      return {
        id: p.id,
        title: `Noor-e-Wahi · ${isBn ? p.labelBn : p.labelEn}`,
        body: isBn
          ? `${cityName} — আসসালাতু খাইরুম মিনান নাউম / নামাজে শরিক হোন।`
          : `${cityName} — It is time to offer your obligatory Salah.`,
        schedule: { at: fireDate, repeats: true, every: 'day' as const },
      };
    });

    await LocalNotifications.schedule({ notifications });
    return true;
  } catch {
    return false;
  }
}

export async function cancelPrayerNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({
      notifications: PRAYER_NOTIF_IDS.map((p) => ({ id: p.id })),
    });
  } catch {
    // Ignore
  }
}

/**
 * Tactile haptic feedback for Digital Tasbih taps (Capacitor Haptics on Android,
 * navigator.vibrate fallback on mobile browsers).
 */
export async function triggerTasbihHaptic(isTargetHit: boolean, enabled: boolean): Promise<void> {
  if (!enabled) return;
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({
        style: isTargetHit ? ImpactStyle.Heavy : ImpactStyle.Light,
      });
      return;
    } catch {
      // Fallback below
    }
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(isTargetHit ? [40, 60, 80] : 25);
  }
}
