import { Capacitor } from '@capacitor/core';

/**
 * Default HTTPS backend URL used only when running as a native Android APK/AAB.
 * Keeping AI & upstream proxy requests on the HTTPS server ensures GEMINI_API_KEY
 * is NEVER bundled inside the Android application binary.
 *
 * Override during build time with VITE_API_BASE_URL in your build environment.
 */
const DEFAULT_NATIVE_API_ORIGIN =
  'https://ais-pre-ipmyuljjwjn3qonvbdpgb4-734564158428.asia-southeast1.run.app';

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (Capacitor.isNativePlatform()) {
    return DEFAULT_NATIVE_API_ORIGIN;
  }
  return '';
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalized}`;
}
