#!/usr/bin/env bash
# Make the animated cover for an Instagram-numbered post (muted 16:9 loop, ~2.5 s, < 600 KB) + its still poster.
#   scripts/ig/make-loop.sh <source.mp4> <post-number> [start-seconds=3] [seconds=2.5]
# Output: public/media/ig/<n>.mp4 and <n>.jpg, then set `loop: true` for that post in src/config/igPosts.ts.
# To add a loop from an Instagram link:  scripts/ig/add-from-link.sh <post-number> <instagram-post-url> [start]
set -euo pipefail
IN=$1; N=$2; SS=${3:-3}; T=${4:-2.5}
OUT="$(cd "$(dirname "$0")/../.." && pwd)/public/media/ig"; mkdir -p "$OUT"
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$IN"); H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$IN")
# centre-ish 16:9 crop (a bit above centre for portrait clips), then 640x360 @ 15 fps
VF="crop=iw:min(ih\,iw*9/16):0:(ih-min(ih\,iw*9/16))*0.35,scale=640:360,fps=15"
for CRF in 30 33 36 39; do
  ffmpeg -loglevel error -y -ss "$SS" -t "$T" -i "$IN" -an -vf "$VF" -c:v libx264 -profile:v main -pix_fmt yuv420p -crf $CRF -preset slow -movflags +faststart "$OUT/$N.mp4"
  [ "$(stat -c%s "$OUT/$N.mp4")" -lt 600000 ] && break
done
ffmpeg -loglevel error -y -ss "$SS" -i "$IN" -frames:v 1 -vf "$VF" -q:v 4 "$OUT/$N.jpg"
echo "$N: $(stat -c%s "$OUT/$N.mp4") bytes mp4, $(stat -c%s "$OUT/$N.jpg") bytes poster (CRF $CRF)"
