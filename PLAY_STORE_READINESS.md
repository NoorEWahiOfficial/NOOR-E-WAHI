# Noor-e-Wahi (নূর-এ-ওহী) — Google Play Store Readiness Checklist

## App Identity
- **App Name:** Noor-e-Wahi (নূর-এ-ওহী)
- **Application ID:** `com.noorewahi.app`
- **Version Name:** `1.0.0`
- **Version Code:** `1`
- **Minimum SDK:** API 23 (Android 6.0)
- **Compile / Target SDK:** API 35 (Android 15 — meets current Google Play target API requirements)
- **Category:** Lifestyle / Books & Reference
- **Content Rating:** Everyone (IARC questionnaire required in Play Console)

## Visual Store Assets Generated
- **Play Store Icon (512 × 512 PNG):** `play_store_assets/play_store_icon_512.png`
- **Feature Graphic (1024 × 500 JPG):** `play_store_assets/feature_graphic_1024x500.jpg`
- **Launcher Icons (`mdpi`–`xxxhdpi`, round & adaptive):** `android/app/src/main/res/mipmap-*`
- **Splash Screens (portrait & landscape densities):** `android/app/src/main/res/drawable-*`
- **Notification Small Icon:** `android/app/src/main/res/drawable/ic_stat_noor.png`

*(Take 4–8 phone screenshots on a real device or emulator before submitting in Play Console.)*

## Google Play Data Safety Form Guidance
- **Does your app collect or share required user data types?** No accounts, no ads, no third-party analytics SDKs.
- **Approximate / Precise Location:** Optional, triggered only by user pressing GPS; processed to compute prayer times and Qibla direction; **not sold or shared for advertising**.
- **App Activity / AI Prompts:** Question text sent over HTTPS to the backend server solely to generate the requested educational response; not used to profile users.
- **Security Practices:** Data encrypted in transit (HTTPS-only enforced via `network_security_config.xml` and `usesCleartextTraffic="false"`). Users can clear cached data and export/delete local progress inside the app.

## Permissions Declaration
- `INTERNET`, `ACCESS_NETWORK_STATE` — Online Quran, Hadith, Tafsir, Prayer API, Audio, AI Q&A
- `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` — Optional GPS prayer times & Qibla compass
- `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `RECEIVE_BOOT_COMPLETED` — Optional local prayer reminders
- `VIBRATE` — Optional Digital Tasbih haptic feedback

## Pre-Submission Checklist
1. Host `PRIVACY_POLICY.md` at a public HTTPS URL and enter it in Play Console.
2. Add your real support email in `PRIVACY_POLICY.md` and Play Console store listing.
3. Generate your upload keystore, build the signed `.aab` bundle (`./gradlew bundleRelease`), and enroll in **Play App Signing**.
4. Test on Android 12–15 devices (Quran reading, Tafsir, Hadith chapters, offline mode, Tasbih persistence, back button, Azan reminders, Qibla compass).
5. Confirm your production backend URL (`VITE_API_BASE_URL`) is live over HTTPS with `GEMINI_API_KEY` set server-side only.
