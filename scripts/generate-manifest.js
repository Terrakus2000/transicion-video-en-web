#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_DIR = path.resolve(__dirname, '..');
const FRAMES_DIR = path.join(PROJECT_DIR, 'frames');

// ---- Find source video ----
const videoExts = ['.mp4', '.mov', '.webm', '.m4v', '.avi', '.mkv'];
const files = fs.readdirSync(PROJECT_DIR);
const videoFile = files.find(f => videoExts.includes(path.extname(f).toLowerCase()));

if (!videoFile) {
  console.error('ERROR: No video file found in project root');
  process.exit(1);
}

console.log(`Source video: ${videoFile}`);

// ---- Probe video metadata ----
const probeCmd = `ffprobe -v quiet -print_format json -show_streams -select_streams v:0 "${path.join(PROJECT_DIR, videoFile)}"`;
const probeData = JSON.parse(execSync(probeCmd, { encoding: 'utf8' }));
const stream = probeData.streams[0];

const width = stream.width;
const height = stream.height;
const fpsRaw = stream.r_frame_rate || '24/1';
const fpsParts = fpsRaw.split('/');
const fps = fpsParts.length === 2 ? Math.round(parseInt(fpsParts[0]) / parseInt(fpsParts[1])) : parseInt(fpsRaw);
const duration = parseFloat(stream.duration || '0');

// ---- Scan frames (support webp, jpg, png) ----
const frameFiles = fs.readdirSync(FRAMES_DIR)
  .filter(f => /^frame_\d{4}\.(webp|jpg|png)$/.test(f))
  .sort();

if (frameFiles.length === 0) {
  console.error('ERROR: No frames found in frames/ directory');
  process.exit(1);
}

const ext = path.extname(frameFiles[0]).slice(1);
console.log(`Found ${frameFiles.length} frames (${ext})`);

// ---- Build manifest ----
const manifest = {
  sourceVideo: videoFile,
  width,
  height,
  fps,
  duration: Math.round(duration * 1000) / 1000,
  totalFrames: frameFiles.length,
  framePattern: `frames/frame_{NNNN}.${ext}`,
  frames: frameFiles.map(f => `frames/${f}`)
};

const outPath = path.join(PROJECT_DIR, 'frames.json');
fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2));
console.log(`Manifest written to frames.json (${manifest.totalFrames} frames)`);
