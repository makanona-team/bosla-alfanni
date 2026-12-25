#!/usr/bin/env bash
set -o pipefail
adb install -r app/build/outputs/apk/debug/*.apk && node ci/emu.mjs 2>&1 | tee -a build.log
