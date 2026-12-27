# bang-render

GitHub Actions render repo for Bang Animation Roblox shorts.

Layout:
- `project/three/` — film scene (three.js, frame 1 = 0.00 s, 30 fps)
- `project/captions.json` — pop captions burned in the stitch job
- `project/audio/soundtrack.wav.b64.part-*` — soundtrack, base64 in parts
  (the connector used to push this repo only accepts UTF-8 text; the
  workflow decodes it back to `soundtrack.wav` before stitching)
- `project/three/lib/fonts/Bangers-Regular.ttf.b64` — caption/end-card
  font, base64 for the same reason; decoded by the workflow
- `scripts/` — render.py / captions.py / encoders.py
- `chrome-no-sandbox.sh` — headless Chrome wrapper for the runner
- `.github/workflows/render-bang.yml` — parallel chunk render + stitch
  (added via the GitHub web editor; the connector has no workflows
  permission)

Current film: Sang Terpilih Empat Elemen Eps 1 — 107.71 s, 3231 frames,
1080x1920. First run should be a small speed test (e.g. 90 frames,
3 chunks) before the full render.
