#!/bin/sh
# Copies the site's current files from a working folder into this repository, then rebuilds the page to check that nothing is missing.
# Usage: build/sync.sh /path/to/church-tree     Then look at "git diff --stat", commit and push.
set -e
from=${1:?give the working folder}; to=$(cd "$(dirname "$0")/.." && pwd)
cp "$from"/*.txt "$from"/data.js "$from"/tree.js "$from"/index.html "$from"/share.jpg "$to"/
mkdir -p "$to/p"; cp "$from"/p/*.webp "$to/p/"
for f in build.js pack.js map.js page.html world.js cred.txt files.txt pics.txt wiki1.txt; do cp "$from/build/$f" "$to/build/$f"; done
cd "$to"; node build/build.js full; node build/pack.js
cmp index.html "$from/index.html" || { echo "The rebuilt page differs from the working folder's index.html. Check before committing." >&2; exit 1; }
