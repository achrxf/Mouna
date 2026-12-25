#!/bin/sh
# Makes android/mouna.apk. On Ubuntu:
#   apt install default-jdk-headless aapt apksigner zipalign android-sdk-platform-23 dalvik-exchange
# KEY is the signing key file and KEY_PASS its password. Every update must be signed with the same key.
# Before an update, raise versionCode and versionName in AndroidManifest.xml.
set -eu
cd "$(dirname "$0")"
: "${KEY:?path of the signing key}" "${KEY_PASS:?its password}"
export KEY_PASS
SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
OUT=$(mktemp -d)
mkdir -p "$OUT/assets/www" "$OUT/gen" "$OUT/classes" "$OUT/stubs"
(cd .. && cp -r index.html css js lang img fonts icons ml legal LICENSE manifest.webmanifest "$OUT/assets/www/")
rm -f "$OUT/assets/www/ml/cut.c"
aapt package -f -m -J "$OUT/gen" -M AndroidManifest.xml -S res -A "$OUT/assets" -I "$SDK" -0 arsc -0 webp -0 woff2 -F "$OUT/a.apk"
javac -nowarn -source 8 -target 8 -bootclasspath "$SDK" -d "$OUT/stubs" $(find stubs -name '*.java')
javac -nowarn -source 8 -target 8 -bootclasspath "$SDK" -classpath "$OUT/stubs" -d "$OUT/classes" $(find src "$OUT/gen" -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output="$OUT/classes.dex" "$OUT/classes"
(cd "$OUT" && aapt add a.apk classes.dex >/dev/null)
zipalign -f -p 4 "$OUT/a.apk" "$OUT/b.apk"
apksigner sign --ks "$KEY" --ks-pass env:KEY_PASS --min-sdk-version 26 --out mouna.apk "$OUT/b.apk"
rm -f mouna.apk.idsig
echo "made android/mouna.apk"
