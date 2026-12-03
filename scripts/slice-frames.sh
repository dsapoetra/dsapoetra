#!/bin/sh
# Cut the opening film into scroll frames. Usage: scripts/slice-frames.sh media/opening.mp4
# Every frame of the 8 second, 24fps video: 192. Resampling to another rate drops frames unevenly and the
# fast action judders. Keep the count in step with FRAMES in components/film.tsx.
# Homebrew's ffmpeg has no WebP encoder, so ffmpeg writes PNGs and cwebp converts them.
set -eu
tmp=$(mktemp -d)
rm -rf public/frames
# Mobile is a 4:3 cut from the centre: both figures stay in view and the fusion fills it.
slice() { # <set> <filter> <quality>
  mkdir -p "$tmp/$1" "public/frames/$1"
  ffmpeg -loglevel error -i "$video" -vf "$2" -frames:v 192 "$tmp/$1/f_%04d.png"
  for f in "$tmp/$1"/*.png; do cwebp -quiet -q "$3" "$f" -o "public/frames/$1/$(basename "$f" .png).webp"; done
  echo "$1: $(ls "public/frames/$1" | wc -l | tr -d ' ') frames, $(du -sh "public/frames/$1" | cut -f1)"
}
video=$1
slice desktop "scale=1920:-2:flags=lanczos" 68
slice mobile "crop=ih*4/3:ih,scale=960:720:flags=lanczos" 72
rm -rf "$tmp"
