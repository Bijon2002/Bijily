# BIJILY: Build Plan for AI Coding Agent

You are a senior full-stack engineer. Read this whole file, then build the project end to end by yourself. Do not ask questions unless something blocks you. When a choice is not covered here, pick the simplest option and note it in `docs/decisions.md`.

## 0. Rules for the agent

- Work in phases (Section 12). Finish and verify each phase before the next.
- After each phase: run `npm run build`, `npm run lint`, `npm test`. Fix all errors. Then `git commit` with a clear message.
- Never copy code, assets, text, or branding from any other site. Write everything original.
- Never use em dashes in any text, UI copy, or docs. Use commas or full stops.
- Keep dependencies minimal. Every extra package must be justified in `docs/decisions.md`.
- Do not build a backend, database, or login. Not needed.
- Do not claim features that do not exist (see Section 8).

## 1. Product

**Name:** Bijily
**Tagline:** Turn any video clip into an animated sticker, with its sound saved separately.
**Flow:** Upload video, pick up to 6 seconds, choose crop mode, create, download.

Everything runs in the user's browser. No video is ever uploaded to any server. No login. No accounts.

## 2. Design goals (most important)

1. **Minimal.** One page, one clear action. No clutter, no popups, no sign-up walls.
2. **Easy.** A first-time user finishes in under 30 seconds with no instructions.
3. **No lag.** Fast load, smooth UI, heavy work off the main thread.
4. **Mobile first.** Most users are on phones.

### UI spec

- Single page. Header (logo "Bijily"), hero, tool, short how-it-works, FAQ, footer.
- Hero: one headline, one sentence, one big upload box.
- Upload box: drag and drop plus a large "Choose video" button. Accept MP4, MOV, WebM, GIF.
- After upload, the same area becomes the editor:
  - Video preview (play, pause, mute)
  - Range slider for start and end (max 6 seconds, show live length)
  - Crop toggle: "Show all" or "Fill square"
  - One primary button: "Create sticker"
- While working: a simple progress bar and a Cancel button.
- Result: animated sticker preview, file size shown, buttons "Download sticker" and "Download audio", and "Start over".
- Style: lots of white space, one accent colour, system font stack (no web font downloads), large tap targets (min 44px), clear error messages in plain English.
- Support light and dark mode with `prefers-color-scheme`.
- Accessibility: keyboard usable, visible focus, labels on all controls, `aria-live` for progress and errors, colour contrast AA.

## 3. Tech stack

- Vite + React + TypeScript (strict mode)
- Tailwind CSS
- Zustand (editor state)
- FFmpeg.wasm (`@ffmpeg/ffmpeg`, `@ffmpeg/util`), **single-thread build only**
- Vitest + React Testing Library, Playwright for e2e
- Hosting: Cloudflare Pages (static only)
- No router (single page). Icons: inline SVG, no icon library needed.

## 4. No-lag performance rules

- Load FFmpeg **only when needed** (after the user picks a file, or on hover or focus of the upload box). Use dynamic `import()`.
- Run FFmpeg in a Web Worker so the UI never freezes.
- **Cloudflare Pages has a 25 MiB per file limit.** `ffmpeg-core.wasm` is larger than that. Do NOT bundle it. Load core files at runtime from a CDN (jsDelivr, pinned version) using `toBlobURL`. Verify current file sizes and limits in official docs.
- Initial JS bundle target: under 150 KB gzipped. Code split the editor.
- Preview the user's video with a Blob URL and the native `<video>` element. Never decode frames in JS for preview.
- Revoke every Blob URL when no longer needed. Free FFmpeg virtual files after each job.
- Cap input: max 50 MB and max 5 minutes source length. Show a friendly message when exceeded.
- Lighthouse targets (mobile): Performance 95+, Accessibility 100, Best Practices 100, SEO 100.
- LCP under 2.0 s, CLS under 0.05, INP under 200 ms.
- No layout shift: reserve space for the tool area and images (set width and height).
- Use `font-display` not needed (system fonts). Inline critical CSS if Vite does not already.
- Preload nothing heavy. Defer everything non-critical.

## 5. Media pipeline

```
Upload -> read metadata (duration, size, audio yes/no)
       -> validate (type, size, length)
       -> user picks start/end (max 6s)
       -> crop mode (contain or cover) to 512x512
       -> job A: animated WebP (video only)
       -> job B: audio extract (selected range)
       -> show results, allow download
```

### Output A: Animated WebP sticker

- 512 x 512 px, WebP, animated, loop forever.
- **Must be under 500 KB.** Max 10 s (we limit to 6 s). Min frame duration 8 ms.
- Contain mode: scale to fit, pad with transparent background.
- Cover mode: scale to fill, centre crop.
- **Size loop (build this first):** start at 15 fps, quality 75. If output is over 500 KB, retry with lower quality (steps of 10) then lower fps (down to 8). Stop after a fixed number of attempts. If still too big, show a clear error: "This clip is too detailed to fit WhatsApp's 500 KB limit. Try a shorter clip."
- Never silently output a file that breaks the limit.

### Output B: Audio

- Extract audio from the same selected range.
- Export as MP3 or M4A (pick what FFmpeg.wasm core supports reliably; document the choice).
- If the video has no audio, hide the audio download and say "No audio in this clip".
- Provide an audio preview player.

### Prototype first

Before any UI work, create `scripts/poc` or a test page that takes a sample MP4 and produces a valid under-500 KB WebP plus an audio file. Only continue once this works.

## 6. Folder structure

```
bijily/
  public/ (favicon.svg, og-image.png, robots.txt, sitemap.xml, site.webmanifest, _headers)
  src/
    components/ (Header, Hero, UploadZone, VideoPreview, TrimControls,
                 CropSelector, ProcessingStatus, ResultPanel, Faq, Footer)
    services/ (ffmpeg.ts, media-validation.ts, sticker-export.ts, audio-export.ts)
    workers/ (ffmpeg.worker.ts if needed)
    stores/ (editor-store.ts)
    utils/ (format-time.ts, file-size.ts)
    types/ (media.ts)
    App.tsx
    main.tsx
  tests/ (unit, e2e)
  docs/ (architecture.md, decisions.md, deployment.md, seo.md)
  README.md
  package.json
```

## 7. Editor state

```ts
interface EditorState {
  file: File | null;
  duration: number;
  hasAudio: boolean;
  startTime: number;
  endTime: number; // endTime - startTime must be > 0 and <= 6
  cropMode: "contain" | "cover";
  status: "idle" | "loaded" | "processing" | "done" | "error";
  progress: number; // 0 to 1
  stickerUrl: string | null;
  audioUrl: string | null;
  error: string | null;
}
```

Keep preview, trim values, and state in sync. Provide a `reset()` that revokes URLs and clears everything.

## 8. Honest feature rules (important)

- Standard WhatsApp animated stickers are WebP and **do not carry sound**.
- Bijily outputs a silent animated WebP plus a separate audio file. Do **not** call it a "native WhatsApp sound sticker".
- A website cannot push a sticker directly into WhatsApp. Flow is: download the file, then import via a sticker maker app or WhatsApp's supported flow. Add a short help section explaining this in simple steps.
- Do not use unofficial WhatsApp Web automation.
- Use wording like "Make animated stickers for WhatsApp" and "Save the sound separately". Never "send to WhatsApp automatically".
- Add a note in README and docs: native sound-sticker support is pending any official WhatsApp support. Re-check official docs before changing this claim.

## 9. SEO plan (implement fully)

**Primary keywords:** video to sticker maker, animated sticker maker, WhatsApp sticker maker, video to WebP sticker, audio sticker maker, make stickers from video.
**Secondary:** free sticker maker online, GIF to sticker, MP4 to animated WebP, no sign up sticker maker.

### On-page

- `<title>`: "Bijily: Free Video to Animated Sticker Maker (No Sign Up)" (under 60 chars)
- Meta description (under 155 chars): "Turn video clips into animated WebP stickers in your browser. Private, free, no login. Save the sound separately."
- One `<h1>` only, containing the main keyword. Logical `h2` and `h3` after.
- Canonical URL, `lang="en"`, viewport meta, theme-color.
- Open Graph and Twitter Card tags with a 1200 x 630 `og-image.png`.
- Semantic HTML: `header`, `main`, `section`, `footer`.
- Descriptive `alt` text on all images.
- Real crawlable content: a "How it works" section (3 steps), an FAQ with 6 to 8 real questions, and a short privacy section.
- The page content must be visible without JS needing to render the main text. Use **build-time prerendering** (for example `vite-plugin-ssg`, `vite-react-ssg`, or a small prerender script) so the HTML contains the headings and text. Pick the lightest option and document it.

### Structured data (JSON-LD in `index.html`)

- `WebApplication` (name Bijily, applicationCategory MultimediaApplication, operatingSystem Any, offers price 0, browserRequirements)
- `FAQPage` matching the visible FAQ exactly
- `Organization` or `WebSite` with name and URL

### Technical SEO

- `robots.txt` allowing all and pointing to the sitemap.
- `sitemap.xml` with the home page (and any extra pages).
- `site.webmanifest`, favicon set (svg, 32px, 180px apple-touch-icon).
- HTTPS only (Cloudflare handles it). One canonical domain, redirect `www` to non-www or the reverse.
- `_headers` for caching: long cache for hashed assets, short for HTML.
- Core Web Vitals pass (Section 4). Speed is a ranking factor.
- Add extra static pages for long-tail traffic, each with unique title, description, and content (keep them tiny and real, not spam):
  - `/whatsapp-sticker-maker`
  - `/video-to-sticker`
  - `/gif-to-sticker`
  - `/privacy`
  If added, link them in the footer and sitemap, and use the router-free approach (static prerendered HTML files).
- Write `docs/seo.md` with the keyword plan, a checklist, and post-launch steps.

### Post-launch SEO tasks (write these in `docs/seo.md` as a checklist for the owner)

- Add the site to Google Search Console and Bing Webmaster Tools, submit `sitemap.xml`.
- Add Cloudflare Web Analytics (privacy friendly, no cookies, no video data).
- Test with Lighthouse, PageSpeed Insights, and the Rich Results Test.
- Share on relevant communities and build honest backlinks.

## 10. Security and privacy

- Validate file type by MIME and by file signature (magic bytes), not only extension.
- Enforce size and duration limits before loading FFmpeg.
- Never inject user text as HTML. Rely on React escaping.
- Add security headers in `public/_headers`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (disable camera, mic, geolocation), and a Content Security Policy that allows the FFmpeg CDN, `blob:` for media and workers, and `wasm-unsafe-eval` as needed. Test that the app still works with the CSP.
- Privacy page must say the truth: videos are processed on the device and not uploaded.
- Analytics must not collect any file data.

## 11. Testing

Unit (Vitest): validation, time formatting, trim rules (reject 0 or over 6 s), size-loop logic, state reset.
Component: UploadZone, TrimControls, CropSelector, error states.
E2E (Playwright): upload MP4, upload MOV, reject unsupported file, reject oversized file, trim, both crop modes, video with audio, silent video, output is 512 x 512 and under 500 KB, download buttons work, reset revokes URLs, mobile viewport.
Manual list for the owner in `docs/deployment.md`: Chrome, Firefox, Safari, Android Chrome, iPhone Safari, one low-end phone.

## 12. Phases (do in order)

1. **Setup:** Vite React TS, Tailwind, lint, test runner, git, folder structure, README stub. Set the remote and push:
   ```
   git init
   git branch -M main
   git remote add origin https://github.com/Bijon2002/Bijily.git
   git push -u origin main
   ```
   If `origin` already exists, use `git remote set-url origin https://github.com/Bijon2002/Bijily.git`. Push to `main` after each phase.
2. **Proof of concept:** FFmpeg.wasm via CDN, video to under-500 KB WebP plus audio. Include the size retry loop. Verify output with tests.
3. **UI shell:** header, hero, upload zone, responsive layout, light and dark mode.
4. **Editor:** preview, trim slider (max 6 s), crop toggle, state store.
5. **Processing UI:** progress, cancel, error handling, result panel, downloads, cleanup.
6. **SEO:** meta, JSON-LD, prerendering, sitemap, robots, manifest, OG image, FAQ content, extra static pages.
7. **Performance and security:** bundle audit, lazy loading, headers, CSP, Lighthouse run, fix issues.
8. **Tests and docs:** finish test suites, write all docs.
9. **Deploy:** Cloudflare Pages config and instructions.

## 13. Deployment (Cloudflare Pages)

- Build command: `npm run build`
- Output directory: `dist`
- Production branch: `main`
- No environment variables needed.
- Write `docs/deployment.md` with exact steps for the owner: push to GitHub, connect repo in Cloudflare Pages, set the build settings above, add a custom domain, verify HTTPS, then run the SEO post-launch checklist.
- Confirm no single built file exceeds 25 MiB.

## 14. Definition of done

- [ ] Works on desktop and mobile, no visible lag on the main thread.
- [ ] Upload, preview, trim (max 6 s), both crop modes work.
- [ ] Output is animated WebP, 512 x 512, under 500 KB, or a clear error.
- [ ] Audio exports separately; silent videos handled.
- [ ] No upload to any server. No login. No backend.
- [ ] All Blob URLs revoked and FFmpeg files cleared on reset.
- [ ] Lighthouse mobile: Performance 95+, Accessibility 100, Best Practices 100, SEO 100.
- [ ] SEO items in Section 9 complete, JSON-LD validates.
- [ ] Unit, component, and e2e tests pass.
- [ ] Honest wording: no false "sound sticker" or "auto send to WhatsApp" claims.
- [ ] README, `docs/` complete. Deployment guide is clear for a beginner.
- [ ] Project builds clean and is ready to connect to Cloudflare Pages.

## 15. Final report

When done, print a short report: what was built, test and Lighthouse results, known limits, and the exact steps the owner must do manually (GitHub push, Cloudflare connect, domain, Search Console).

## 16. Big vision roadmap (build AFTER Section 14 is done)

Goal: grow Bijily from a single tool into the fastest, easiest sticker studio on the web. **Hard rule for every feature below:** it must be lazy loaded, run off the main thread, and must not make the first load slower. Re-run Lighthouse after each feature. If a score drops below the Section 4 targets, fix it or cut the feature. Verify every external spec (WhatsApp, Telegram, browser APIs) in official docs before building.

### v1.1: Share and convenience (small, high impact)

- **Web Share API with files.** On supported phones, add a "Share" button that opens the system share sheet with the sticker file, so users can send it to WhatsApp and other apps in one tap. Feature detect with `navigator.canShare({ files })`. Hide the button when unsupported.
- **PWA.** Installable, works offline after first visit (cache app shell and FFmpeg core with a service worker). Add a proper manifest and icons.
- **Paste and drag from anywhere.** Paste a video from the clipboard, drop onto the whole page.
- **Remember last settings** (crop mode) in `localStorage`.
- **Instant start.** Begin loading FFmpeg while the user is still choosing the file.

### v1.2: Creative tools (all optional, each in its own lazy chunk)

- **Text and emoji overlay** drawn on a canvas layer, baked in at export.
- **Speed control** (0.5x to 2x), **reverse**, and **boomerang** loop.
- **Simple filters** (brightness, contrast, black and white), done with FFmpeg filters or canvas.
- **Static sticker export** (single frame WebP) for users who want a still.
- **Transparent background option** for contain mode.

### v1.3: Sticker packs

- Build a pack of several stickers in one session (keep them in memory or IndexedDB, never upload).
- Export a ZIP with all stickers.
- Create a **tray icon** automatically (check the current WhatsApp pack rules for tray icon size and file limits in the official docs).
- Pack metadata form: pack name, author.
- Help page: how to import the pack with a sticker app.

### v1.4: More formats and audio

- **Telegram sticker export** (video stickers use WebM VP9 with their own size and length limits; read Telegram's current docs first).
- **Short video with sound export** (small MP4) as an honest way to share a clip with its audio, since native WhatsApp sound stickers are not supported.
- **Audio tools:** trim, fade in and out, volume, and export as a voice-note friendly format (for example Opus in an OGG container; verify what WhatsApp accepts).

### v2: Smarter and bigger reach

- **Background remover** as an opt-in download. Only load the model when the user clicks it. Use WebGPU or WASM in a worker. Show a clear "downloading model" progress. Never load it by default.
- **Multi-language UI** and per-language SEO pages with `hreflang` (start with English plus 2 or 3 more languages with large WhatsApp audiences). Keep translations in small JSON files loaded on demand.
- **Programmatic SEO pages**, each with unique and useful content, not spam: "video to sticker for WhatsApp", "GIF to sticker", "MP4 to animated WebP", "make a sticker from a TikTok clip you own", and so on. Add a short blog or guides section (static pages, prerendered).
- **Local history** of recent stickers in IndexedDB with a clear "Delete all" button. Still no server, no login.
- **Optional anonymous, privacy friendly analytics** (Cloudflare Web Analytics) to see which features are used.
- **Embeddable widget** idea: a tiny script other sites can embed. Only if there is demand.

### Speed upgrades to evaluate (the "no lag" playbook)

- **WebCodecs** for fast frame decoding where supported, falling back to FFmpeg.wasm. Benchmark before adopting.
- **OffscreenCanvas in a worker** for crop and resize, so the main thread stays free.
- **Multi-thread FFmpeg.wasm** only after adding the needed cross-origin isolation headers (COOP and COEP) and confirming nothing else on the page breaks. Keep single-thread as the fallback.
- **Streaming progress** and a responsive UI at all times: no job may block clicks.
- **Memory guard:** check `navigator.deviceMemory` where available and lower limits on weak devices.
- **Performance budget in CI:** fail the build if the initial JS bundle grows past the limit.

### Quality and trust

- **Preview before export** that matches the final output.
- **Clear error messages** with one suggested fix each.
- **Accessibility audit** with keyboard only and a screen reader.
- **Public changelog** page.
- **Honest limits page:** what Bijily can and cannot do with WhatsApp.

### How the agent should handle this section

1. Finish Sections 0 to 15 first and ship.
2. Then implement v1.1, test, deploy. Then v1.2, and so on.
3. After each version: Lighthouse, tests, update `docs/`, commit, push to `main`.
4. Record every trade-off in `docs/decisions.md`.