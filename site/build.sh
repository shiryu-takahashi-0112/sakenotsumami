#!/usr/bin/env bash
# osakenomitai.com に配るファイルを dist/ に組み立てる（/sakenotsumami/ と、オサケノミタイの説明のページ /lp/ だけ）。
# /lp/ の中身は osakenomitai/lp/。手で直さず、オサケノミタイ側の site/intro.mjs で作り直して写す。
# オサケノミタイの地図（/）は 2026-12-18 に止めた。
# 公開してはいけないもの（設計メモ、ルール、ツール類、git）は除く。
set -euo pipefail
S="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$S/dist"
rm -rf "$OUT"; mkdir -p "$OUT/sakenotsumami"
rsync -a --exclude .git --exclude .github --exclude .gitignore --exclude .claude --exclude CLAUDE.md --exclude README.md --exclude .DS_Store --exclude node_modules \
  --exclude /site --exclude /dist --exclude /osakenomitai --exclude tools --exclude brand --exclude firestore.rules --exclude images/raw --exclude images/PROMPTS.md "$S"/ "$OUT/sakenotsumami"/
cp -R "$S/osakenomitai/lp" "$OUT/lp"
echo "dist: $(find "$OUT" -type f | wc -l | tr -d ' ') files"
