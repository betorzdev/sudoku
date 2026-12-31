#!/bin/sh
# Builds Ferdoku as a real app, signed with its own key.
#   tools/release.sh            for the phone plugged in: installs it over the one it had, the game is kept
#   tools/release.sh --publish  for any phone: a GitHub release that the QR in the README always points to,
#                               and the same APK on the phone plugged in, if there is one
# Needs a JDK 17 and the Android SDK (~/Android unless JAVA_HOME and ANDROID_HOME say otherwise), and the
# signing key in ~/Android/ferdoku-signing, which is never in the repo. Without that same key, a phone that
# has the app can't update it.
set -eu
cd "$(dirname "$0")/.."
export JAVA_HOME="${JAVA_HOME:-$HOME/Android/jdk-17}" ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export PATH="$JAVA_HOME/bin:$PATH" # apksigner looks for java there
signing="$HOME/Android/ferdoku-signing"
adb="$ANDROID_HOME/platform-tools/adb"
tools="$ANDROID_HOME/build-tools/37.0.0"
package=com.betorzdev.ferdoku
publish=${1:-}
git fetch -q origin dev

if [ "$publish" = --publish ]; then
  abis=armeabi-v7a,arm64-v8a
  [ -z "$(git status --porcelain)" ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/dev)" ] || {
    echo 'Only what is in origin/dev is published, with nothing uncommitted' >&2
    exit 1
  }
else
  # Fails here, before the long build, if there is no phone or it isn't authorised.
  abis=$("$adb" shell getprop ro.product.cpu.abi | tr -d '\r')
fi

# Every merge into dev adds one commit, so the number always grows, as Android asks of an update. A branch
# takes dev's number, or the version published afterwards would be older than the one tried from it.
build=$(git rev-list --count origin/dev)
version=1.0.$build

CI=1 npx expo prebuild --platform android --no-install
sed -i "s/versionCode [0-9]*/versionCode $build/; s/versionName \"[^\"]*\"/versionName \"$version\"/" android/app/build.gradle
(cd android && ./gradlew --console=plain -q assembleRelease -PreactNativeArchitectures="$abis")

. "$signing/password.env"
export FERDOKU_KEY_PASSWORD
apk=android/app/build/outputs/apk/release/ferdoku.apk
"$tools/apksigner" sign --ks "$signing/release.keystore" --ks-pass env:FERDOKU_KEY_PASSWORD \
  --out "$apk" android/app/build/outputs/apk/release/app-release.apk
"$tools/apksigner" verify "$apk"
"$tools/aapt2" dump badging "$apk" | head -1
ls -lh "$apk"

if [ "$publish" = --publish ]; then
  gh release create "v$version" "$apk" --target "$(git rev-parse HEAD)" --title "Ferdoku $version" --generate-notes
  "$adb" get-state >/dev/null 2>&1 || exit 0
fi
"$adb" install -r "$apk"
"$adb" shell am start -n "$package/.MainActivity"
