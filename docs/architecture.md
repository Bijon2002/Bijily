# Bijily Architecture

## Overview
Bijily is a client-side single-page application built with Vite, React, TypeScript, Tailwind CSS, Zustand, and FFmpeg.wasm.

## Media Pipeline
1. **Validation (`src/services/media-validation.ts`):** Checks file size (max 50 MB), MIME type, magic bytes, and video duration (max 5 minutes).
2. **Preview (`src/components/VideoPreview.tsx`):** Uses a native `<video>` element with a Blob URL.
3. **Lazy FFmpeg (`src/services/ffmpeg.ts`):** Dynamically imports `@ffmpeg/ffmpeg` and `@ffmpeg/util` and loads `@ffmpeg/core@0.12.6` (single-thread) from jsDelivr CDN via `toBlobURL`.
4. **Sticker Export (`src/services/sticker-export.ts`):** Encodes a 512 x 512 animated WebP using a size-loop (15 fps / quality 75 down to 8 fps / quality 25) to stay under 500 KB.
5. **Audio Export (`src/services/audio-export.ts`):** Extracts the selected range as an MP3 (`libmp3lame`) if an audio stream is present.
6. **Cleanup:** Revokes all Blob URLs on reset and deletes virtual files from FFmpeg's in-memory filesystem.

> Note: Native sound-sticker support is pending any official WhatsApp support. Bijily outputs a silent animated WebP sticker plus a separate MP3 audio file.
