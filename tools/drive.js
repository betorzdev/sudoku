#!/usr/bin/env node
/* tools/drive.js: a page in headless Chrome. For the design variants pages
   (design/NN-*-variants.html), not for the app: that one is seen on a phone.
     node tools/drive.js --page design/01-board-variants.html [--url "#a,#b"] [--width 1440,390] [--out <dir>]
   For each url x width it opens index.html, waits for it to settle, counts the console errors
   (uncaught exceptions, console.error, failed loads) and takes a full-height screenshot.
   Exit code 1 if any had errors or didn't load, 2 on a usage mistake.
     --site <dir>    the folder that holds the page (default the repo; a build's output works too)
     --page <file>   the page inside it (default index.html), a design/NN-*-variants.html say
     --http          serve the folder locally instead of opening it over file:// (ES modules need it)
     --url <list>    what follows the page: "#view", "?v=b&w=390"... (default nothing)
     --width <list>  viewport widths in px; under 700 emulates a phone (default 1440,390)
     --seed <file>   a JSON object of localStorage keys, set before the page's scripts run
     --eval <js>     an expression run in the page before the shot (a click, say); its value is printed
     --wait <ms>     how long to let the page settle (default 1000)
     --scale <n>     device pixels per CSS pixel (default 1)
     --out <dir>     where the PNGs go (default a new temp dir, printed; never the repo)
     --port <n>      Chrome's private debug port (default 9446; 9333 is refused, it's Albert's)
     --verbose       also print each console error
   Needs Node 22 and google-chrome or chromium on the PATH, no dependencies. Chrome runs with a
   throwaway profile and is killed at the end. */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn, spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function usage(msg) {
  console.error(msg + '\n(the options are in the header of tools/drive.js)');
  process.exit(2);
}

const opt = { url: '', width: '1440,390', port: '9446', wait: '1000', scale: '1', page: 'index.html' };
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  const m = /^--([a-z]+)$/.exec(args[i]);
  if (!m) usage('unknown argument: ' + args[i]);
  if (m[1] === 'verbose' || m[1] === 'http') { opt[m[1]] = true; continue; }
  if (!['url', 'width', 'out', 'port', 'wait', 'scale', 'eval', 'site', 'page', 'seed'].includes(m[1])) usage('unknown option: ' + args[i]);
  if (i + 1 >= args.length) usage('missing value for ' + args[i]);
  opt[m[1]] = args[++i];
}
const urls = opt.url.split(',').map((x) => x.trim());
const widths = opt.width.split(',').map(Number);
const port = Number(opt.port);
if (widths.some((w) => !(w >= 200 && w <= 4000))) usage('--width takes pixel widths, 200 to 4000');
if (!Number.isInteger(port) || port < 1024 || port > 65535) usage('--port takes a port from 1024 to 65535');
if (port === 9333) usage('port 9333 is Albert\'s other sessions: pick another one');
if (!(Number(opt.scale) >= 1 && Number(opt.scale) <= 4)) usage('--scale takes 1 to 4');
if (!(Number(opt.wait) >= 0)) usage('--wait takes milliseconds');
const SITE = opt.site ? path.resolve(opt.site) : ROOT;
if (!fs.existsSync(path.join(SITE, opt.page))) usage('no ' + opt.page + ' in ' + SITE);
let seed = {};
if (opt.seed) try { seed = JSON.parse(fs.readFileSync(opt.seed, 'utf8')); } catch (e) { usage('not a JSON file: ' + opt.seed); }

// --http: a plain static server for the folder.
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
function serveSite() {
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      let f = path.join(SITE, p);
      if (f !== SITE && !f.startsWith(SITE + path.sep)) { res.writeHead(403); return res.end(); }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}

function findChrome() {
  for (const bin of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    if (spawnSync(bin, ['--version'], { stdio: 'ignore' }).status === 0) return bin;
  }
  return null;
}

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('cannot open ' + wsUrl)); });
  let id = 0;
  const pending = new Map();
  const handlers = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) {
      const { res, rej } = pending.get(d.id);
      pending.delete(d.id);
      if (d.error) rej(new Error(d.error.message)); else res(d.result);
    } else if (d.method) for (const h of handlers) h(d);
  };
  return {
    send: (method, params = {}, sessionId) => new Promise((res, rej) => {
      const i = ++id;
      pending.set(i, { res, rej });
      ws.send(JSON.stringify({ id: i, method, params, sessionId }));
    }),
    on: (h) => handlers.push(h),
    close: () => ws.close(),
  };
}

const text = (a) => (a.value !== undefined ? String(a.value) : a.description || a.type);

async function main() {
  const bin = findChrome();
  if (!bin) { console.error('no google-chrome or chromium on the PATH'); process.exit(2); }
  const out = opt.out ? path.resolve(opt.out) : fs.mkdtempSync(path.join(os.tmpdir(), 'sudoku-drive-'));
  if (path.relative(ROOT, out) === '' || (!path.relative(ROOT, out).startsWith('..') && !path.isAbsolute(path.relative(ROOT, out)))) {
    usage('--out must be outside the repo: ' + out);
  }
  fs.mkdirSync(out, { recursive: true });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'sudoku-chrome-'));
  const chrome = spawn(bin, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore', detached: true });
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    // Chrome's helper processes live in its group: all of them go, then the profile.
    try { process.kill(-chrome.pid, 'SIGKILL'); } catch (e) { /* gone already */ }
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 }); } catch (e) { /* the profile is in tmp anyway */ }
  };
  process.on('exit', cleanup);
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { cleanup(); process.exit(130); });

  let ver = null;
  for (let i = 0; i < 60 && !ver; i++) {
    try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch (e) { await sleep(250); }
  }
  if (!ver) { console.error(`Chrome did not answer on port ${port} (is it taken?)`); cleanup(); process.exit(1); }
  const c = await connect(ver.webSocketDebuggerUrl);
  const srv = opt.http ? await serveSite() : null;
  if (srv) process.on('exit', () => srv.close());
  const origin = srv ? `http://127.0.0.1:${srv.address().port}` : `file://${SITE}`;

  const seedJs = `try { localStorage.clear(); const s = ${JSON.stringify(seed)}; for (const k in s) localStorage.setItem(k, s[k]); } catch (e) {}`;
  console.log(`# ${origin}/${opt.page}, screenshots in ${out}`);
  console.log('url\twidth\terrors\tscreenshot');
  let failed = 0;

  for (const w of widths) {
    for (const [n, url] of urls.entries()) {
      const errs = [];
      let shot = '-';
      const { targetId } = await c.send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await c.send('Target.attachToTarget', { targetId, flatten: true });
      let loaded = false;
      c.on((d) => {
        if (d.sessionId !== sessionId) return;
        if (d.method === 'Page.loadEventFired') loaded = true;
        if (d.method === 'Runtime.exceptionThrown') {
          const x = d.params.exceptionDetails;
          errs.push('exception: ' + ((x.exception && x.exception.description) || x.text));
        }
        if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console.error: ' + d.params.args.map(text).join(' '));
        if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errs.push('log: ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
      });
      try {
        for (const dom of ['Runtime', 'Log', 'Page']) await c.send(dom + '.enable', {}, sessionId);
        await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: Number(opt.scale), mobile: w < 700 }, sessionId);
        await c.send('Page.addScriptToEvaluateOnNewDocument', { source: seedJs }, sessionId);
        const nav = await c.send('Page.navigate', { url: `${origin}/${opt.page}${url}` }, sessionId);
        if (nav.errorText) throw new Error('navigation failed: ' + nav.errorText);
        for (let i = 0; i < 100 && !loaded; i++) await sleep(100);
        if (!loaded) throw new Error('page did not finish loading in 10 s');
        await sleep(Number(opt.wait));
        const q = async (expression) => (await c.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId)).result;
        if (opt.eval) {
          const r = await c.send('Runtime.evaluate', { expression: opt.eval, returnByValue: true, awaitPromise: true }, sessionId);
          if (r.exceptionDetails) errs.push('--eval: ' + ((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text));
          else console.log(`  eval ${url || '-'} ${w}: ${JSON.stringify(r.result.value)}`);
          await sleep(600);
        }
        const h = Math.min(8000, Math.max(900, Math.ceil((await q('document.documentElement.scrollHeight')).value || 900)));
        await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: Number(opt.scale), mobile: w < 700 }, sessionId);
        await sleep(300);
        const png = await c.send('Page.captureScreenshot', { format: 'png' }, sessionId);
        shot = path.join(out, `${n + 1}${url.replace(/[^\w-]+/g, '-')}-${w}.png`);
        fs.writeFileSync(shot, Buffer.from(png.data, 'base64'));
      } catch (e) {
        errs.push('driver: ' + e.message);
      }
      try { await c.send('Target.closeTarget', { targetId }); } catch (e) { /* closed already */ }
      if (errs.length) failed++;
      console.log(`${url || '-'}\t${w}\t${errs.length}\t${shot}`);
      if (opt.verbose || errs.some((x) => x.startsWith('driver:'))) for (const e of errs) console.log('  ' + e);
    }
  }
  c.close();
  if (srv) srv.close();
  cleanup();
  if (failed) console.error(`${failed} page(s) with console errors or not loaded (run with --verbose for the messages)`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
