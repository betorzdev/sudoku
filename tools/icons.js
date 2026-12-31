#!/usr/bin/env node
/* tools/icons.js: makes the app's PNGs from assets/icon.svg, in headless Chrome. Run it after changing the
   drawing and commit what it writes; app.json points at those in assets/, and public/manifest.json and
   public/index.html at those in public/.
     node tools/icons.js
   Needs Node 22 and google-chrome or chromium on the PATH, no dependencies. */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SIZE = 1024;
// The layers each file shows, the part of the drawing it takes (x, y, width and height) and its size if not SIZE.
const FILES = {
  // iOS and everything else: opaque and square, the phone rounds it. The middle 72 is what Android's masks show.
  'assets/icon.png': { layers: ['ground', 'art'], box: '18 18 72 72', opaque: true },
  // Android puts the ground under these two as a flat colour (backgroundColor in app.json).
  'assets/android-icon-foreground.png': { layers: ['art'], box: '0 0 108 108' },
  'assets/android-icon-monochrome.png': { layers: ['monochrome'], box: '0 0 108 108' },
  // Shown 128 dp wide (imageWidth in app.json), inside the circle that Android 12 cuts.
  'assets/splash-icon.png': { layers: ['frame', 'art'], box: '25 25 58 58' },
  // The web version's: the iPhone's home screen, the browser, and Android's, which cuts the last one to a circle
  // of 80%, the middle 72 here.
  'public/apple-touch-icon.png': { layers: ['ground', 'art'], box: '18 18 72 72', opaque: true, size: 180 },
  'public/icon-192.png': { layers: ['ground', 'art'], box: '18 18 72 72', opaque: true, size: 192 },
  'public/icon-512.png': { layers: ['ground', 'art'], box: '18 18 72 72', opaque: true, size: 512 },
  'public/icon-maskable-512.png': { layers: ['ground', 'art'], box: '9 9 90 90', opaque: true, size: 512 },
};

// Runs in the page: draws each file on a canvas and leaves it in the document as base64.
async function draw(svg, files, usual) {
  for (const [name, { layers, box, opaque, size = usual }] of Object.entries(files)) {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
    for (const id of ['ground', 'frame', 'art', 'monochrome']) {
      if (layers.includes(id)) doc.getElementById(id).removeAttribute('display');
      else doc.getElementById(id).setAttribute('display', 'none');
    }
    for (const [key, value] of Object.entries({ viewBox: box, width: size, height: size })) doc.documentElement.setAttribute(key, value);
    const image = new Image();
    image.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(doc));
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    canvas.getContext('2d', { alpha: !opaque }).drawImage(image, 0, 0);
    document.body.append(`[${name} ${canvas.toDataURL('image/png').split(',')[1]}]`);
  }
}

const bin = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].find((b) => spawnSync(b, ['--version'], { stdio: 'ignore' }).status === 0);
if (!bin) { console.error('no google-chrome or chromium on the PATH'); process.exit(2); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ferdoku-icons-'));
try {
  const page = path.join(tmp, 'page.html');
  const data = [fs.readFileSync(path.join(ROOT, 'assets', 'icon.svg'), 'utf8'), FILES, SIZE].map((x) => JSON.stringify(x).replace(/</g, '\\u003c'));
  fs.writeFileSync(page, `<!DOCTYPE html><meta charset="utf-8"><body><script>(${draw})(${data})</script>`);
  const run = spawnSync(bin, ['--headless=new', `--user-data-dir=${path.join(tmp, 'profile')}`, '--no-first-run', '--virtual-time-budget=20000', '--dump-dom', `file://${page}`],
    { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 60000 });
  for (const [name, { size = SIZE }] of Object.entries(FILES)) {
    const found = new RegExp(`\\[${name} ([A-Za-z0-9+/=]+)\\]`).exec(run.stdout || '');
    if (!found) throw new Error(`Chrome did not draw ${name}\n${run.stderr || run.error || ''}`);
    const png = Buffer.from(found[1], 'base64');
    fs.writeFileSync(path.join(ROOT, name), png);
    console.log(`${name}  ${size} x ${size}, ${Math.ceil(png.length / 1024)} KB`);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
}
