#!/usr/bin/env bash
# Runs the Maestro flows on a booted emulator; on failure prints what was on screen.
# Usage: run-android.sh <out-dir>
set -u
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="$1"; mkdir -p "$OUT"; cd "$OUT"
# Slow CI emulators often raise "System UI / Pixel Launcher isn't responding" over the app.
adb shell settings put global hide_error_dialogs 1
adb shell input keyevent KEYCODE_HOME
sleep 20
status=0
for f in en calculator es; do
  if ! maestro test -e APP_ID=app.vialog.android "$DIR/$f.yaml" --format junit --output "$f-junit.xml"; then
    status=1
    echo "::group::$f failed: on-screen text"
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
    adb shell cat /sdcard/ui.xml | grep -o 'text="[^"]*"\|content-desc="[^"]*"\|resource-id="[^"]*"' | grep -v '=""' | head -80
    echo "::endgroup::"
    echo "::group::$f failed: app log"
    adb logcat -d -s ReactNativeJS:V AndroidRuntime:E ReactNative:E | tail -60
    echo "::endgroup::"
  fi
done
exit $status
