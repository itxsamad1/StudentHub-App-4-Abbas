# StudentHub APK — will it work if the laptop is off?

**Yes.** The APK talks to **Firebase cloud** (Auth + Firestore + Storage).  
Once installed on a phone, classmates can use the app with internet even if your laptop is shut down. Expo Go / Metro is only for development.

## Fastest path (recommended): EAS cloud build

```bash
npx eas-cli login
npx eas-cli build -p android --profile preview
```

`eas.json` is already configured for an **APK** (`preview` profile).  
EAS will give you a download link you can share.

## Local Windows build note

Native CMake modules hit Windows `MAX_PATH` on this machine. If you want a local APK:

1. Enable long paths (Admin PowerShell):

```powershell
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force
```

2. Restart the terminal, then:

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd android
.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a
```

3. APK output:

`android/app/build/outputs/apk/release/app-release.apk`

(Copy it to `docs/` and share.)
