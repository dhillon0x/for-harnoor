# For Harnoor Kaur

A quiet, mobile-first cinematic micro-site designed to be opened on a phone with zero installs or apps.

## What's Inside

1. **Title Slate (`I`)** — Opening frame for Harnoor Kaur (`26 · 12 · 2026`) with subtle ambient sound toggle.
2. **Editorial Notes (`II`)** — Two quiet notes with a hidden `"one more line"` whisper reveal.
3. **The Archive / Void (`III`)** — Pitch-black 35mm darkroom space with a backlit silhouette looking upward and 6 floating film prints (`11A`–`28A`). Drag to tilt the camera and shift the gaze; tap any print to open its exhibition plate and message.
4. **Flowers (`IV`)** — Black-and-white hand-heart photograph that opens into the 3D ASCII rose & stargazer lily bouquet with orbiting blue morpho butterfly.
5. **For Today & End Slate (`V`)** — Morning / Midday / Evening grid, minimalist voice-note player slot, optional song link, closing line, and replay.

## How to Customize

- **Option A — Live Editor:** Open the site with `?customize=1` at the end of the URL (e.g. `https://dhillon0x.github.io/for-harnoor/?customize=1`), click **edit config**, tweak lines, preview live, and click **download config.js**, then replace `config.js` in the repo.
- **Option B — Edit `config.js` directly:** All texts, titles, words, song link, and image paths live in `config.js`.

### Replacing Photos & Voice Note

- Default 35mm darkroom stills live in `assets/`. To swap in your own photos, drop them into `photos/` and update the `image` paths in `config.js` (e.g. `"photos/memory1.jpg"`, `"photos/portrait.jpg"`).
- Drop a 2–3 minute recorded voice note at `audio/voice-note.mp3` and set `closingScene.voiceNote.url` to `"audio/voice-note.mp3"`.

## Running Locally

Just open `index.html` in any browser (or serve with `py -m http.server 8000`).
