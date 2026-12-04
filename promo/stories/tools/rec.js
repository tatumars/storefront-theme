// Запись живого сайта: CDP screencast → кадры с таймстампами → mp4 30fps
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

async function makePage(b) {
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    userAgent: devices['iPhone 13'].userAgent, locale: 'ru-RU',
  });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('sg_cookie_ok', '1'); } catch (e) {}
    document.cookie = 'sg_cookie_ok=1; path=/';
    // мягкий индикатор касания для записи
    window.__ripple = (x, y) => {
      const d = document.createElement('div');
      d.style.cssText = `position:fixed;left:${x - 26}px;top:${y - 26}px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 0 0 2px rgba(0,0,0,.25),0 6px 24px rgba(0,0,0,.25);z-index:2147483647;pointer-events:none;transform:scale(.4);opacity:0;transition:transform .45s cubic-bezier(.16,1,.3,1),opacity .45s`;
      document.documentElement.appendChild(d);
      requestAnimationFrame(() => { d.style.transform = 'scale(1)'; d.style.opacity = '1'; });
      setTimeout(() => { d.style.opacity = '0'; d.style.transform = 'scale(1.5)'; }, 380);
      setTimeout(() => d.remove(), 900);
    };
  });
  const page = await ctx.newPage();
  return { ctx, page };
}

async function record(page, name, fn, outDir) {
  const dir = path.join(outDir, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async (e) => {
    const i = frames.length; const f = path.join(dir, `${String(i).padStart(5, '0')}.jpg`);
    frames.push({ f, t: e.metadata.timestamp });
    fs.writeFileSync(f, Buffer.from(e.data, 'base64'));
    cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1170, maxHeight: 2532, everyNthFrame: 1 });
  const t0 = Date.now(), tStart = Date.now() / 1000;
  await fn(page);
  const tStop = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  await new Promise(r => setTimeout(r, 300));
  // concat-список с длительностями → 30 fps CFR
  let list = '';
  for (let i = 0; i < frames.length; i++) {
    // последний кадр держим до конца записи (screencast шлёт кадры только при изменениях)
    const d = i + 1 < frames.length ? frames[i + 1].t - frames[i].t : Math.max(1 / 30, tStop - frames[i].t);
    list += `file '${frames[i].f}'\nduration ${Math.max(0.001, d).toFixed(4)}\n`;
  }
  list += `file '${frames[frames.length - 1].f}'\n`;
  fs.writeFileSync(path.join(dir, 'list.txt'), list);
  const out = path.join(outDir, `${name}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', 'fps=30,scale=1170:2532:force_original_aspect_ratio=decrease,pad=1170:2532:(ow-iw)/2:(oh-ih)/2', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', out]);
  const dur = (tStop - frames[0].t);
  console.log(name, 'frames', frames.length, 'dur', dur.toFixed(2), 'fps', (frames.length / dur).toFixed(1), 'wall', ((Date.now() - t0) / 1000).toFixed(1));
  return out;
}

// плавная прокрутка внутри страницы (ease-in-out), без рывков колесом
const smoothScroll = (page, to, ms) => page.evaluate(([to, ms]) => new Promise(res => {
  const el = document.scrollingElement, from = el.scrollTop, t0 = performance.now();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  (function step(now) { const p = Math.min(1, (now - t0) / ms); el.scrollTop = from + (to - from) * ease(p); p < 1 ? requestAnimationFrame(step) : res(); })(t0);
}), [to, ms]);

// касание с индикатором: показываем кружок, через мгновение — тап
async function tap(page, sel, { nth = 0, wait = 160 } = {}) {
  const loc = page.locator(sel).nth(nth);
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const bb = await loc.boundingBox();
  if (!bb) throw new Error('no box ' + sel);
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  await page.evaluate(([x, y]) => window.__ripple && window.__ripple(x, y), [x, y]);
  await page.waitForTimeout(wait);
  await page.touchscreen.tap(x, y);
}
const smoothScrollEl = (page, sel, prop, to, ms) => page.evaluate(([sel, prop, to, ms]) => new Promise(res => {
  const el = document.querySelector(sel), from = el[prop], t0 = performance.now();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto';
  (function step(now) { const p = Math.min(1, (now - t0) / ms); el[prop] = from + (to - from) * ease(p); p < 1 ? requestAnimationFrame(step) : (el.style.scrollSnapType = '', res()); })(t0);
}), [sel, prop, to, ms]);
module.exports = { makePage, record, smoothScroll, smoothScrollEl, tap };
