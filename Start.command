#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
dest="$PWD/Golden Retriever.app"
if [[ -d "$dest" ]]; then open "$dest"; exit 0; fi
case "$(uname -m)" in
 arm64) arch=arm64; hash=25ae0ce40ee462433c1029b8fcc485949fc8a89394b62b70887d7793898edc89 ;;
 x86_64) arch=x64; hash=151d249b646eb8b99f1bea40aff217b10d8e21246ad8c07bb3a5982e2722660f ;;
 *) exit 1 ;;
esac
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
echo 'Preparing Golden Retriever for this Mac…'
curl -fL --retry 3 "https://github.com/electron/electron/releases/download/v45.3.3/electron-v45.3.3-darwin-$arch.zip" -o "$tmp/runtime.zip"
echo "$hash  $tmp/runtime.zip" | shasum -a 256 -c -
ditto -x -k "$tmp/runtime.zip" "$tmp"
bundle="$tmp/Electron.app"
res="$bundle/Contents/Resources"
rm -f "$res/default_app.asar"
mkdir "$res/app"
cp -R package.json mac web "$res/app/"
plutil -replace CFBundleIdentifier -string io.github.surendhargn.goldenRetriever "$bundle/Contents/Info.plist"
plutil -replace CFBundleName -string "Golden Retriever" "$bundle/Contents/Info.plist"
plutil -replace CFBundleDisplayName -string "Golden Retriever" "$bundle/Contents/Info.plist"
codesign --force --deep --sign - "$bundle"
codesign --verify --deep "$bundle"
mv "$bundle" "$dest"
open "$dest"
