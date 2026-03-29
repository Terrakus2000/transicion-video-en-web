# Elevate — Scroll-Driven Landing Page

Premium landing page with scroll-controlled frame-by-frame video animation.

## Quick Start

### Prerequisites
- `ffmpeg` and `ffprobe` installed
- Node.js (for manifest generation and dev server)

### 1. Extract frames from video

```bash
npm run extract
```

### 2. Generate frame manifest

```bash
npm run manifest
```

### 3. Run dev server

```bash
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:3000`).

### One-step build

```bash
npm run build   # extract + manifest
npm run dev     # serve
```

## How It Works

1. **Frame extraction**: `ffmpeg` converts the video into high-quality JPEG frames
2. **Manifest**: `frames.json` maps frame paths + video metadata
3. **Scroll animation**: JavaScript draws frames on a `<canvas>` synced to scroll position
4. **Preloading**: Priority frames load first, remaining frames batch-load in background

## Project Structure

```
├── frames/                 # Extracted video frames
├── scripts/
│   ├── extract-frames.sh   # FFmpeg frame extraction
│   └── generate-manifest.js # Manifest generator
├── index.html              # Landing page
├── styles.css              # Design system
├── main.js                 # Scroll animation engine
├── frames.json             # Frame manifest
├── package.json
└── README.md
```
