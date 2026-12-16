# Android debug build

HanziSpace is currently a web app packaged for Android with Capacitor. The native shell loads the production web bundle from the APK, so the APK does not need a hosted website to open.

## Requirements

- Node.js 24 or later and npm
- JDK 21
- Android SDK Platform 37
- Android SDK Build-Tools 36.0.0 or later

The Android project uses application ID `com.tieuly1370.hanzispace` and currently targets Android API 37, with a minimum supported API level of 26.

## Build

From the repository root:

```sh
npm ci
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

On Windows, run `gradlew.bat assembleDebug` from the `android` directory. Android Studio can also open the `android` folder and build the `app` debug variant.

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Android signs it with a debug key for installation and evaluation. A release build needs a separately managed signing key and has not been configured.

## Current limits

This is a packaging prototype. The app has not yet been exercised on an Android emulator or a Xiaomi/HyperOS device. It does not claim release readiness, HSK content verification, or certified pronunciation scoring.
