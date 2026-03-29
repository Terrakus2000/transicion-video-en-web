#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
FRAMES_DIR="$PROJECT_DIR/frames"

# ---- Find source video ----
VIDEO_FILE=""
for ext in mp4 mov webm m4v avi mkv; do
  found=$(find "$PROJECT_DIR" -maxdepth 1 -type f -name "*.$ext" | head -1)
  if [[ -n "$found" ]]; then
    VIDEO_FILE="$found"
    break
  fi
done

if [[ -z "$VIDEO_FILE" ]]; then
  echo "ERROR: No video file found in $PROJECT_DIR"
  exit 1
fi

echo "==> Source video: $(basename "$VIDEO_FILE")"

# ---- Inspect with ffprobe ----
echo ""
echo "==> Video information:"
ffprobe -v quiet -print_format json -show_streams -select_streams v:0 "$VIDEO_FILE" | \
  python3 -c "
import json, sys
d = json.load(sys.stdin)['streams'][0]
w, h = d['width'], d['height']
fps = d.get('r_frame_rate', 'unknown')
dur = d.get('duration', 'unknown')
frames = d.get('nb_frames', 'unknown')
print(f'  Resolution : {w}x{h}')
print(f'  Frame rate : {fps}')
print(f'  Duration   : {dur}s')
print(f'  Frames     : {frames}')
"

# ---- Extract frames ----
mkdir -p "$FRAMES_DIR"

# Try WebP first, fall back to JPEG
echo ""
echo "==> Extracting frames..."

if ffmpeg -y -i "$VIDEO_FILE" -frames:v 1 -q:v 80 "$FRAMES_DIR/_test.webp" 2>/dev/null; then
  echo "    Format: WebP"
  rm -f "$FRAMES_DIR/_test.webp"
  ffmpeg -y -i "$VIDEO_FILE" \
    -vsync 0 \
    -q:v 80 \
    "$FRAMES_DIR/frame_%04d.webp" \
    2>&1 | tail -3
  EXT="webp"
else
  echo "    WebP encoder not available, using JPEG (quality 2 = high)"
  rm -f "$FRAMES_DIR/_test.webp"
  ffmpeg -y -i "$VIDEO_FILE" \
    -vsync 0 \
    -q:v 2 \
    "$FRAMES_DIR/frame_%04d.jpg" \
    2>&1 | tail -3
  EXT="jpg"
fi

FRAME_COUNT=$(find "$FRAMES_DIR" -name "frame_*.$EXT" | wc -l | tr -d ' ')
echo ""
echo "==> Done! Extracted $FRAME_COUNT frames ($EXT) to frames/"
