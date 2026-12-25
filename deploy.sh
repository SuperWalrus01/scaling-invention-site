#!/bin/bash
# Builds the plain page (this folder) and the 3D room (its own folder), puts
# both together here, and pushes. cPanel copies the result to the live site.
set -e
cd "$(dirname "$0")"
SITE="$PWD"
ROOM="${ROOM:-$HOME/Desktop/3d model/portfolio}"   # the 3D room's source, which is not in this public repo

[ -d "$ROOM" ] || { echo "❌ 3D room folder not found: $ROOM"; exit 1; }

echo "🔨 Building the plain page..."
npm run build

echo "🚪 Building the 3D room with it..."
(cd "$ROOM" && export CLASSIC="$SITE" && node tools/classic.mjs && node tools/words.mjs && npm run build)

echo "📂 Copying the finished site here..."
for d in _astro assets classic favicons fonts images room videos; do
  rsync -a --delete --exclude .DS_Store "$ROOM/dist/$d/" "$d/"
done
for f in index.html llms.txt manifest.webmanifest robots.txt sitemap.xml sw.js; do
  cp "$ROOM/dist/$f" "$f"
done

if [ "$1" = "--no-push" ]; then echo "✅ Built. Nothing committed or pushed."; exit 0; fi

echo "📦 Committing changes..."
git add -A
git commit -m "Deploy: $(date '+%Y-%m-%d %H:%M:%S')"

echo "🚀 Pushing to GitHub..."
git push origin main

echo "✅ Done! Now go to cPanel and click 'Pull or Deploy'"
