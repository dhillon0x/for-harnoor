# For Harnoor Kaur

A quiet, mobile-first cinematic micro-site designed to be opened on a phone with zero installs or apps.

## What's Inside

1. **Landing Screen** — Soft starlit intro (`"Open this when you have 5 quiet minutes"`) with optional gentle ambient sound toggle.
2. **A Little Note** — Minimal poetic opening card.
3. **A Moment I Like** — Late-night memory card with a hidden `"One more thing"` whisper reveal.
4. **The Void Scene** — Pitch-black open space with drifting dust/starlight particles, a backlit silhouette looking upward, and 6 floating 3D Polaroid memory frames. Drag/swipe to tilt the camera — the silhouette's gaze and soft volumetric light beam follow your focus. Tap any floating frame to zoom it forward, dim the rest, and read the message underneath.
5. **Hand-Heart & 3D ASCII Bouquet** — Luminous minimalist hand-heart gesture that blooms into a rotating 3D ASCII rose & stargazer lily bouquet with an orbiting blue Morpho butterfly and sparkle trail (adapted from `dhillon0x/noor`).
6. **Written In Your Name (Word-ASCII & Sketch Reveal)** — Switch between custom Word-ASCII portrait projection (`FOR-UN` / `FOR-U-NOOR` style) and Sobel Sketch Reveal with glowing scanline sweep + typewriter quote (`for-u` style). Works out of the box with a procedural rose-and-moon artwork, or auto-loads `photos/portrait.jpg`, and lets you upload any photo privately in the browser and save as PNG.
7. **Across the Day, Voice Note & Closing** — Morning / Mid-day / Evening pacing cards, optional song link, custom voice-note audio player (`audio/voice-note.mp3`), closing note, and replay.

## How to Customize

- **Option A — Live Editor:** Open the site with `?customize=1` at the end of the URL (e.g. `https://dhillon0x.github.io/for-harnoor/?customize=1`), click **edit config**, tweak lines, preview live, and click **download config.js**, then replace `config.js` in the repo.
- **Option B — Edit `config.js` directly:** All texts, titles, words, song link, and image paths live in `config.js`.

### Replacing Photos & Voice Note

- Default 35mm darkroom stills live in `assets/`. To swap in your own photos, drop them into `photos/` and update the `image` paths in `config.js` (e.g. `"photos/memory1.jpg"`, `"photos/portrait.jpg"`).
- Drop a 2–3 minute recorded voice note at `audio/voice-note.mp3` and set `closingScene.voiceNote.url` to `"audio/voice-note.mp3"`.

## Running Locally

Just open `index.html` in any browser (or serve with `py -m http.server 8000`).
