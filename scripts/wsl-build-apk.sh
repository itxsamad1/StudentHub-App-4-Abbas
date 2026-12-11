#!/usr/bin/env bash
set -euo pipefail
export JAVA_HOME="/mnt/c/Program Files/Android/Android Studio/jbr"
export ANDROID_HOME="/mnt/c/Users/GCS/AppData/Local/Android/Sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"

echo "Java:"
"$JAVA_HOME/bin/java" -version
echo "Building from /mnt/c/shub/android ..."
cd /mnt/c/shub/android
chmod +x gradlew
./gradlew assembleRelease --no-daemon -PreactNativeArchitectures=arm64-v8a
echo "APK search:"
find /mnt/c/shub/android/app/build/outputs -name "*.apk" -print
