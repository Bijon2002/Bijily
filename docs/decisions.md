# Architecture and Design Decisions

## 1. Tailwind CSS v4 with `@tailwindcss/vite`
- Chose Tailwind CSS v4 via `@tailwindcss/vite` for zero-config CSS generation and minimal devDependencies.

## 2. Vitest + React Testing Library + jsdom
- Chose Vitest with `jsdom` for fast unit and component tests integrated with `vite.config.ts`.

## 3. FFmpeg.wasm single-thread via jsDelivr CDN
- Loaded `@ffmpeg/core@0.12.6` (single-thread) at runtime from `cdn.jsdelivr.net` via `toBlobURL` so `ffmpeg-core.wasm` (>25 MiB) is never bundled into Cloudflare Pages.
- Single-thread avoids requiring COOP/COEP headers on the initial release.

## 4. Audio export format: MP3 (`libmp3lame`)
- Chose MP3 (`-c:a libmp3lame -q:a 4`) over M4A because `libmp3lame` is reliably compiled into `@ffmpeg/core` 0.12.x and MP3 plays natively across Android, iOS, and desktop browsers.
