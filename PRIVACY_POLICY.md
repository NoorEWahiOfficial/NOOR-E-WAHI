# Privacy Policy — Noor-e-Wahi (নূর-এ-ওহী)

**Effective Date:** December 24, 2026  
**Application ID:** `com.noorewahi.app`

Noor-e-Wahi (নূর-এ-ওহী) is committed to protecting user privacy. We collect the absolute minimum data needed to deliver Islamic knowledge and worship features.

## 1. Data Stored Locally on Your Device
- Bookmarks (Quran, Hadith, Duas, Masail)
- Quran reading progress & offline-saved Surahs / Hadith chapters
- Digital Tasbih counts, targets, and daily Zikr history
- Daily Amal checklist completion & app preferences (language, theme, city)

All of this data is stored locally inside your device using `localStorage` and `IndexedDB`. We do not operate tracking cookies or sell user data to advertisers.

## 2. Optional Permissions & Why We Request Them
- **Location (`ACCESS_COARSE_LOCATION` / `ACCESS_FINE_LOCATION`):** Requested only when you tap **GPS** to calculate accurate local prayer times and Qibla direction. You can also select cities manually without granting location permission.
- **Notifications (`POST_NOTIFICATIONS` / `SCHEDULE_EXACT_ALARM`):** Requested only when you turn on **Azan / Prayer Reminders**.
- **Vibration (`VIBRATE`):** Used for optional tactile feedback on the Digital Tasbih counter.
- **Internet (`INTERNET` / `ACCESS_NETWORK_STATE`):** Used to fetch verified Quran verses, Tafsir, Hadith chapters, live prayer schedules, audio recitation streams, and AI Q&A responses.

## 3. AI Islamic Q&A Requests
When you submit a question to the AI Islamic Q&A assistant, your question text is transmitted over encrypted **HTTPS** to our backend proxy server so our API credentials stay strictly private. Do not enter sensitive personal or identifying information in AI questions.

## 4. External Content & Audio
- Quran text, translations, Tafsir, Hadith, and prayer schedules are fetched over HTTPS from verified public sources (AlQuran Cloud, Quran.com API v4, fawazahmed0/hadith-api, Aladhan API).
- Islamic Ghazal & Nasheed entries open external official artist streaming platforms in your browser; Noor-e-Wahi does not host copyrighted audio files without authorization.

## 5. Data Backup & Deletion
You can export a portable JSON backup or clear all offline cached data anytime inside **Settings > Offline & Backup**. Uninstalling the app removes all local device data.

## 6. Contact
Before publishing on Google Play, replace this line with your official developer support email address (e.g., `support@your-domain.com`) and host this policy at a public HTTPS URL.
