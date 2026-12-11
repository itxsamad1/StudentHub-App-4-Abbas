# StudentHub APK — will it work if the laptop is off?

**Yes.** The APK talks to **Firebase cloud** (Auth + Firestore + Storage).  
Once installed on a phone, classmates can use the app with internet even if your laptop is shut down. Expo Go / Metro is only for development.

## Ready APK (this machine)

```
docs/apk/StudentHub-release.apk
```

~44 MB, arm64-v8a, debug-signed (fine for class demo / sideload).

## Why local Windows builds failed (and how we fixed it)

Root cause was **not** Expo/Firebase. It was Windows + Android NDK CMake:

1. React Native native modules generate **very long object paths**
2. Stock Android SDK `ninja.exe` (3.22.1) does **not** honor Windows long-paths well
3. Error looked like: `ninja: error: mkdir(...rngesturehandler_codegen...): No such file or directory`

Fix that worked here:

1. Enable Windows long paths (`LongPathsEnabled = 1`)
2. Build from a short folder (`C:\a`) so path stays shorter
3. Replace `%LOCALAPPDATA%\Android\Sdk\cmake\3.22.1\bin\ninja.exe` with **Ninja 1.12.1**
4. `gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a`

## Rebuild later

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
# Prefer the short copy if present:
cd C:\a\android
.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a
# APK lands under C:\b\outputs\apk\release\ (custom buildDir) or android/app/build/outputs/apk/release/
```
