#!/usr/bin/env bash
# يحفظ نتيجة التشغيل ولقطات الشاشة في فرع مستقل لمراجعتها
B=$1; R=$(mktemp -d)
cd "${GITHUB_WORKSPACE:-.}"
{ echo "status: $2 sha: $GITHUB_SHA run: $GITHUB_RUN_ID"; grep -nE "error:|^BAD|❌ |FAILED|What went wrong|Exception|AAPT|::error" build.log 2>/dev/null | head -80; echo "== tail"; tail -n 160 build.log 2>/dev/null; } > "$R/last.txt"
cp -r shots "$R/" 2>/dev/null
cd "$R" && git init -q && git checkout -q -b "$B" && git add -A
git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qm "log $GITHUB_RUN_ID"
git push -qf "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "$B"
