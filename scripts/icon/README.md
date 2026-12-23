# App icon

`make.py <dir>` writes `icon.svg` (rounded tile, browser tab), `mark.svg` (the trough alone on a transparent background: the logo in the site header and admin) and
`icon-square.svg` (full bleed: iOS and Android round the corners themselves, transparent corners
would turn black). `render.py <dir>` renders `icon-180.png`, `icon-192.png`, `icon-512.png` from the
square one with headless Chromium (needs Playwright), so gradients and blurs look as in a browser.
Copy `icon.svg`, `mark.svg` and the three PNGs into `web/`. Style chosen 1/12/2026: between flat and glass (the full glass version was too much).
