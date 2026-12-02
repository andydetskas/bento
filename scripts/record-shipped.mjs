// Records the four Recently Shipped demos in headless Chrome: a scripted pointer, the page's own
// screencast frames, then ffmpeg. Run from the repo root with the dev server on :4333.
//   node record.mjs [slug ...]
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ORIGIN = 'http://localhost:4333';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Each demo: where, how big, and a script of steps run with the helpers below.
const demos = {
  'andydetskas-com': { url: ORIGIN + '/site/', w: 1280, h: 800, settle: 5000, run: async (p) => {
    await p.wait(600);
    await p.hover('.wt:nth-of-type(3)'); await p.wait(1800);
    await p.scroll(520); await p.wait(700);
    await p.hoverText('.wt', 'Crushing the Basics'); await p.wait(2200);
    await p.scroll(0); await p.wait(500);
    await p.click('[data-menu="leadership"]'); await p.wait(2200);
    await p.click('[data-menu="shipped"]'); await p.wait(2200);
    await p.click('[data-menu="work"]'); await p.wait(1500);
  } },
  'glyph-lab': { url: ORIGIN + '/lab', w: 1280, h: 800, settle: 5000, run: async (p) => {
    await p.wait(800);
    for (const f of ['ridgeline', 'petal', 'pueblo', 'glyphs']) { await p.click(`[data-family="${f}"]`); await p.wait(1900); }
    for (const i of [2, 5, 9]) { await p.clickNth('[data-palette]', i); await p.wait(1700); }
    await p.clickNth('[data-layout]', 0); await p.wait(1800);
  } },
  'display-settings': { url: ORIGIN + '/site/', w: 390, h: 844, mobile: true, settle: 5000, run: async (p) => {
    await p.wait(600);
    await p.click('.site-card [data-display-open]'); await p.wait(1500);
    await p.click('[data-preset="low-vision"]'); await p.wait(2200);
    await p.click('[data-preset="low-vision"]'); await p.wait(1300);
    await p.click('#display-settings input[name="theme"][value="dark"]'); await p.wait(2200);
    await p.click('#display-settings input[name="theme"][value="light"]'); await p.wait(1300);
    await p.click('.display-done'); await p.wait(1200);
  } },
  'gpx-merge': { url: 'https://andydetskas.github.io/gpx-merge/', w: 1280, h: 800, settle: 2500, light: true, run: async (p) => {
    await p.wait(800);
    await p.click('#demo'); await p.wait(2200);
    await p.scrollTo('#sources-section'); await p.wait(2000);
    await p.scrollTo('#preview-section'); await p.wait(2200);
    await p.scrollTo('#download'); await p.wait(2000);
  } },
};

const CURSOR = `(() => {
  if (window.__cur) return;
  const c = document.createElement('div');
  c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(20,20,30,.28);border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);z-index:2147483647;pointer-events:none;transition:scale .15s';
  window.__cur = c;
  const place = () => (document.querySelector('dialog[open]') || document.documentElement).appendChild(c);
  place();
  new MutationObserver(place).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['open'] });
  addEventListener('mousemove', (e) => { c.style.translate = e.clientX + 'px ' + e.clientY + 'px'; }, true);
  addEventListener('mousedown', () => { c.style.scale = '.7'; }, true);
  addEventListener('mouseup', () => { c.style.scale = '1'; }, true);
})()`;

const only = process.argv.slice(2);
const profile = mkdtempSync(join(tmpdir(), 'rec-chrome-'));
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank',
], { stdio: 'ignore' });

try {
  let info;
  for (let i = 0; i < 50 && !info; i++) { await sleep(100); info = await fetch(`http://127.0.0.1:${port}/json/version`).then((r) => r.json()).catch(() => null); }
  for (const [slug, demo] of Object.entries(demos)) {
    if (only.length && !only.includes(slug)) continue;
    const target = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json());
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let id = 0; const pending = new Map(); const waiters = []; const frames = [];
    const send = (method, params = {}) => new Promise((res, rej) => { pending.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
      else if (msg.method === 'Page.screencastFrame') { frames.push({ t: msg.params.metadata.timestamp, data: msg.params.data }); send('Page.screencastFrameAck', { sessionId: msg.params.sessionId }).catch(() => {}); }
      else if (msg.method) for (const w of waiters) if (w.method === msg.method) { waiters.splice(waiters.indexOf(w), 1); w.res(msg.params); break; }
    });
    const once = (method) => new Promise((res) => waiters.push({ method, res }));
    const ev = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(`${slug}: ${expression.slice(0, 80)}: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
      return r.result.value;
    };
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: demo.w, height: demo.h, deviceScaleFactor: demo.mobile ? 2 : 1, mobile: false });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
    const loaded = once('Page.loadEventFired');
    await send('Page.navigate', { url: demo.url });
    await loaded;
    await sleep(demo.settle);
    await ev(CURSOR);

    let mx = demo.w * 0.5, my = demo.h * 0.6;
    const move = async (x, y, ms = 650) => {
      const n = Math.max(8, Math.round(ms / 22)); const x0 = mx, y0 = my;
      for (let i = 1; i <= n; i++) {
        const k = i / n; const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        mx = x0 + (x - x0) * e; my = y0 + (y - y0) * e;
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my });
        await sleep(22);
      }
    };
    const center = async (expr) => {
      const r = await ev(`(() => { const el = ${expr}; if (!el) return null; el.scrollIntoView({ block: 'nearest', behavior: 'instant' }); const b = el.getBoundingClientRect(); const t = Math.max(b.top, 0), e = Math.min(b.bottom, innerHeight); return [b.left + b.width / 2, (t + e) / 2]; })()`);
      if (!r) throw new Error(`${slug}: not found: ${expr}`);
      return r;
    };
    const press = async () => {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: mx, y: my, button: 'left', clickCount: 1 });
      await sleep(90);
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: mx, y: my, button: 'left', clickCount: 1 });
    };
    const q = (sel) => `document.querySelector(${JSON.stringify(sel)})`;
    const p = {
      wait: sleep,
      hover: async (sel) => { const [x, y] = await center(q(sel)); await move(x, y); },
      hoverText: async (sel, text) => { const [x, y] = await center(`[...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.textContent.includes(${JSON.stringify(text)}))`); await move(x, y); },
      click: async (sel) => { const [x, y] = await center(q(sel)); await move(x, y); await sleep(150); await press(); },
      clickNth: async (sel, n) => { const [x, y] = await center(`document.querySelectorAll(${JSON.stringify(sel)})[${n}]`); await move(x, y); await sleep(150); await press(); },
      scroll: async (top) => { await ev(`window.scrollTo({ top: ${top}, behavior: 'smooth' })`); await sleep(900); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my }); },
      scrollTo: async (sel) => { await ev(`${q(sel)}.scrollIntoView({ block: 'start', behavior: 'smooth' })`); await sleep(1000); },
    };
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my });
    await send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
    await sleep(300);
    await demo.run(p);
    await sleep(400);
    await send('Page.stopScreencast');
    await sleep(300);
    ws.close();

    // Frames arrive only when the page changes, each with its own time: hold each one until the next.
    const dir = mkdtempSync(join(tmpdir(), `rec-${slug}-`));
    let list = '';
    frames.forEach((f, i) => {
      const file = join(dir, `${String(i).padStart(5, '0')}.jpg`);
      writeFileSync(file, Buffer.from(f.data, 'base64'));
      const d = i < frames.length - 1 ? Math.max(0.01, frames[i + 1].t - f.t) : 0.6;
      list += `file '${file}'\nduration ${d.toFixed(3)}\n`;
    });
    list += `file '${join(dir, `${String(frames.length - 1).padStart(5, '0')}.jpg`)}'\n`;
    writeFileSync(join(dir, 'list.txt'), list);
    const out = resolve(`public/site/shipped/${slug}`);
    mkdirSync(resolve(out, '..'), { recursive: true });
    const ow = demo.mobile ? 780 : 1280; const oh = demo.mobile ? 1688 : 800;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-vf', `fps=30,scale=${ow}:${oh}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-crf', '26', '-preset', 'slow', '-movflags', '+faststart', '-an', `${out}.mp4`]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '0.2', '-i', `${out}.mp4`, '-frames:v', '1', '-q:v', '3', `${out}.jpg`]);
    const secs = frames.length > 1 ? (frames.at(-1).t - frames[0].t).toFixed(1) : 0;
    console.log(slug, `${frames.length} frames`, `${secs}s`);
    rmSync(dir, { recursive: true, force: true });
  }
} finally {
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
