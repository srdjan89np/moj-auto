#!/bin/bash
# Ubuntu: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-21-jdk-headless
set -euo pipefail; cd "$(dirname "$0")"
J=/usr/lib/android-sdk/platforms/android-23/android.jar
python3 build_web.py
rm -rf build; mkdir -p build/gen build/cls dist
aapt package -f -m -J build/gen -M android/AndroidManifest.xml -S android/res -I $J
javac -nowarn --release 8 -encoding UTF-8 -cp $J -d build/cls $(find android/java build/gen -name '*.java')
dalvik-exchange --dex --output=build/classes.dex build/cls
aapt package -f -M android/AndroidManifest.xml -S android/res -A android/assets -I $J -F build/u.apk
(cd build && aapt add u.apk classes.dex >/dev/null)
zipalign -f -p 4 build/u.apk build/a.apk
# Kljuc i lozinka nisu u repou. Svoj kljuc pravis sa:
# keytool -genkeypair -keystore moj-auto.jks -alias mojauto -keyalg RSA -keysize 2048 -validity 10000
[ -f moj-auto.jks ] || { echo "Nedostaje moj-auto.jks"; exit 1; }
: "${KS_PASS:?Postavi KS_PASS na lozinku kljuca}"
apksigner sign --ks moj-auto.jks --ks-pass env:KS_PASS --out dist/Moj_auto.apk build/a.apk
rm -f dist/*.idsig; apksigner verify -v --min-sdk-version 23 dist/Moj_auto.apk | head -5
