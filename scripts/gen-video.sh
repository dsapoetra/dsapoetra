#!/bin/sh
# Image-to-video via OpenRouter. Usage: scripts/gen-video.sh <model> <resolution> <out.mp4>
# Reads OPENROUTER_API_KEY from the environment, prompt from media/video.prompt.txt, first frame from media/keyframe-1080.jpg.
set -eu
: "${OPENROUTER_API_KEY:?set OPENROUTER_API_KEY}"
req=$(mktemp)
{ printf 'data:image/jpeg;base64,'; base64 < media/keyframe-1080.jpg | tr -d '\n'; } > "$req.img"
jq -n --arg m "$1" --arg r "$2" --arg p "$(cat media/video.prompt.txt media/style.txt)" --rawfile img "$req.img" \
  '{model:$m,prompt:$p,duration:8,resolution:$r,aspect_ratio:"16:9",generate_audio:false,
    frame_images:[{type:"image_url",image_url:{url:$img},frame_type:"first_frame"}]}' > "$req"
job=$(curl -sS https://openrouter.ai/api/v1/videos -H "Authorization: Bearer $OPENROUTER_API_KEY" -H "Content-Type: application/json" -d @"$req")
rm -f "$req" "$req.img"
id=$(echo "$job" | jq -r '.id // empty')
[ -n "$id" ] || { echo "submit failed: $job" >&2; exit 1; }
echo "job $id"
i=0
while [ $i -lt 60 ]; do
  sleep 15; i=$((i+1))
  job=$(curl -sS "https://openrouter.ai/api/v1/videos/$id" -H "Authorization: Bearer $OPENROUTER_API_KEY")
  s=$(echo "$job" | jq -r '.status')
  case "$s" in
    completed) break ;;
    failed|cancelled|expired) echo "$job" >&2; exit 1 ;;
  esac
done
[ "$s" = completed ] || { echo "timed out; job $id still $s" >&2; exit 1; }
echo "$job" | jq '{status, usage}'
curl -sSL "https://openrouter.ai/api/v1/videos/$id/content?index=0" -H "Authorization: Bearer $OPENROUTER_API_KEY" -o "$3"
ffprobe -v error -show_entries stream=width,height,nb_frames,duration,r_frame_rate -of csv=p=0 "$3"
