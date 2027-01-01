#!/bin/bash
# Собирает Rakurs.ipa (для телефона) и версию для симулятора. Нужен Mac с Xcode
set -euo pipefail
cd "$(dirname "$0")"; rm -rf out; mkdir -p out
make(){ # sdk, цель, платформа, папка
  local A="out/$4/Rakurs.app"; mkdir -p "$A"
  xcrun -sdk "$1" swiftc -target "$2" -O -swift-version 5 -parse-as-library App.swift -o "$A/Rakurs"
  xcrun actool Assets.xcassets --compile "$A" --platform "$1" --minimum-deployment-target 15.0 --target-device iphone --target-device ipad --app-icon AppIcon --output-partial-info-plist "out/$4.plist" >/dev/null
  cp Info.plist "$A/Info.plist"; /usr/libexec/PlistBuddy -c "Merge out/$4.plist" "$A/Info.plist"
  /usr/libexec/PlistBuddy -c "Add :CFBundleSupportedPlatforms array" -c "Add :CFBundleSupportedPlatforms:0 string $3" -c "Add :DTPlatformName string $1" -c "Add :DTSDKName string $1$(xcrun -sdk $1 --show-sdk-version)" -c "Add :DTPlatformVersion string $(xcrun -sdk $1 --show-sdk-version)" "$A/Info.plist"
  plutil -convert binary1 "$A/Info.plist"; python3 page.py ../index.html "$A/index.html"; printf 'APPL????' > "$A/PkgInfo"
  codesign --force --sign - --timestamp=none "$A"
}
make iphoneos arm64-apple-ios15.0 iPhoneOS Payload
make iphonesimulator "$(uname -m)-apple-ios15.0-simulator" iPhoneSimulator sim
(cd out && zip -qry Rakurs.ipa Payload)
ls -la out out/Payload/Rakurs.app; file out/Payload/Rakurs.app/Rakurs
