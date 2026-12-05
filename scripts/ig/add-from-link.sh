#!/usr/bin/env bash
# Fetch one of Darshan's own PUBLIC Instagram posts (no login) and make its animated cover.
#   scripts/ig/add-from-link.sh 501 https://www.instagram.com/reel/XXXX/ [start-seconds]
# Needs yt-dlp. Afterwards: set `loop: true` (and igUrl / caption if empty) for that number in src/config/igPosts.ts.
set -euo pipefail
N=$1; URL=$2; SS=${3:-3}; TMP=$(mktemp -d)
yt-dlp -q --no-warnings -o "$TMP/%(id)s.%(ext)s" --write-info-json "$URL"
V=$(ls "$TMP"/*.mp4 | head -1)
"$(dirname "$0")/make-loop.sh" "$V" "$N" "$SS"
python3 - "$TMP" <<'PY'
import json,glob,sys
d=json.load(open(glob.glob(sys.argv[1]+'/*.info.json')[0])); print('caption:',(d.get('description') or '')[:300])
PY
