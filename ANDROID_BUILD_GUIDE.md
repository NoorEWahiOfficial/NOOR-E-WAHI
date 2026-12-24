# Noor-e-Wahi (নূর-এ-ওহী) — Android Build & Signing Guide

> **Honest Build Environment Note:** This workspace container runs Node.js v22 without Java JDK, Gradle, or the Android SDK, so **no `.apk` or `.aab` binary could be compiled inside this container**. The complete, synced **Android Studio project (`android/`)** with Capacitor 7, native plugins, icons, splash screens, HTTPS security config, and release signing configuration is fully generated and ready to build on your computer or CI runner.

## Prerequisites (on your computer)
1. **Android Studio** (latest stable, includes JDK 17/21 and Android SDK 35)
2. **Node.js 20 or 22**

## Step 1: Sync Latest Web Build (Optional — already synced)
If you change any web code or set a custom HTTPS backend URL:
```bash
export VITE_API_BASE_URL="https://YOUR-LIVE-HTTPS-SERVER.run.app"
npm install
npm run build
npx cap sync android
```

## Step 2: Build Debug APK (for testing on Android phone)
### Option A — Android Studio
1. Open the `android/` folder inside **Android Studio**.
2. Wait for Gradle Sync to finish.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Output path: `android/app/build/outputs/apk/debug/app-debug.apk`.

### Option B — Command Line (macOS/Linux)
```bash
cd android
./gradlew assembleDebug
```
*(Windows PowerShell: `.\gradlew.bat assembleDebug`)*

## Step 3: Create Private Release Keystore (Keep Safe!)
Run once (never commit the `.jks` file or passwords to Git):
```bash
keytool -genkey -v -keystore noor-e-wahi-upload.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias noor-e-wahi
```

## Step 4: Configure Release Signing
Copy the example properties file:
```bash
cp android/keystore.properties.example android/keystore.properties
```
Fill in `storeFile`, `storePassword`, `keyAlias`, and `keyPassword`. (`android/keystore.properties` is already listed in `.gitignore`.)

## Step 5: Build Signed Release APK & Google Play AAB Bundle
- **Signed Release APK** (direct sideload install):
  ```bash
  cd android
  ./gradlew assembleRelease
  ```
  Output: `android/app/build/outputs/apk/release/app-release.apk`

- **Signed Android App Bundle (AAB)** (required for Google Play Store):
  ```bash
  cd android
  ./gradlew bundleRelease
  ```
  Output: `android/app/build/outputs/bundle/release/app-release.aab`

Or in Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle**.
