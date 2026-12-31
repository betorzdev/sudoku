#!/bin/sh
# Builds Ferdoku as a real app (no dev server needed) and installs it on the Android phone plugged in,
# over the one it had: the game under way is kept. The APK is left in android/app/build/outputs/apk/release.
#   tools/phone.sh          the phone's own processor only, quicker
#   tools/phone.sh --all    an APK for any phone; it is built but not installed
# Needs a JDK 17 and the Android SDK: in ~/Android unless JAVA_HOME and ANDROID_HOME say otherwise.
set -eu
cd "$(dirname "$0")/.."
export JAVA_HOME="${JAVA_HOME:-$HOME/Android/jdk-17}" ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
adb="$ANDROID_HOME/platform-tools/adb"
package=com.betorzdev.ferdoku

if [ "${1:-}" = --all ]; then
  abis=armeabi-v7a,arm64-v8a
else
  # Fails here, before the long build, if there is no phone or it isn't authorised.
  abis=$("$adb" shell getprop ro.product.cpu.abi | tr -d '\r')
fi

CI=1 npx expo prebuild --platform android --no-install
(cd android && ./gradlew --console=plain -q assembleRelease -PreactNativeArchitectures="$abis")
apk=android/app/build/outputs/apk/release/app-release.apk
ls -lh "$apk"
[ "${1:-}" = --all ] && exit 0

"$adb" install -r "$apk"
"$adb" shell am start -n "$package/.MainActivity"
