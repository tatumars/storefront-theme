const { chromium } = require('playwright');
const { makePage, record, smoothScroll, smoothScrollEl, tap } = require('./rec');
const OUT = __dirname + '/../public/site-raw';
const W = (p, ms) => p.waitForTimeout(ms);
const only = process.argv.slice(2);
const want = (n) => !only.length || only.includes(n);
(async () => {
  const b = await chromium.launch();
  const go = async (url) => { const { page, ctx } = await makePage(b); await page.goto('https://sohogirls.ru' + url, { waitUntil: 'load', timeout: 60000 }); await W(page, 3000); return { page, ctx }; };
  const topOf = (p, sel, off = 0) => p.evaluate(([s, o]) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY - o), [sel, off]);

  if (want('hero')) { const { page, ctx } = await makePage(b);
    await page.goto('https://sohogirls.ru/', { waitUntil: 'domcontentloaded' });
    await record(page, 'hero', async p => { await p.waitForLoadState('networkidle'); await W(p, 3500); await smoothScroll(p, 700, 2200); await W(p, 600); }, OUT); await ctx.close(); }

  if (want('fe')) { const { page, ctx } = await go('/');
    await page.evaluate(y => scrollTo(0, y), await topOf(page, '#fe', 40)); await W(page, 2500);
    await record(page, 'fe', async p => { await W(p, 1600); await tap(p, '.fe__play'); await W(p, 4500); }, OUT); await ctx.close(); }

  if (want('looks')) { const { page, ctx } = await go('/');
    await page.evaluate(y => scrollTo(0, y), await topOf(page, '#lb', 0)); await W(page, 2000);
    await record(page, 'looks', async p => { await W(p, 700); await tap(p, '#lbNext'); await W(p, 1200); await tap(p, '#lbNext'); await W(p, 1200); await tap(p, '#lbPrev'); await W(p, 1200); await tap(p, '#lbOpen'); await W(p, 1400); await tap(p, '#lbPanel .lb__it .add'); await W(p, 1800); }, OUT); await ctx.close(); }

  if (want('zp')) { const { page, ctx } = await go('/');
    const y0 = await topOf(page, '#zp', 0); await page.evaluate(y => scrollTo(0, y), y0 - 200); await W(page, 2000);
    await record(page, 'zp', async p => { await W(p, 300); await smoothScroll(p, y0 + 2532 - 700, 6500); await W(p, 500); }, OUT); await ctx.close(); }

  if (want('menu')) { const { page, ctx } = await go('/collection/new-collection');
    await record(page, 'menu', async p => { await W(p, 600); await tap(p, '#openMenu'); await W(p, 3000); }, OUT); await ctx.close(); }

  if (want('cat')) { const { page, ctx } = await go('/collection/new-collection');
    await record(page, 'cat', async p => { await W(p, 500); await tap(p, '.vw button[data-d="lg"], button[data-d="lg"]'); await W(p, 1200); await smoothScroll(p, 900, 1600); await W(p, 300); await smoothScroll(p, 0, 900); await tap(p, 'button[data-d="md"]'); await W(p, 1000); await smoothScroll(p, 1200, 1800); await W(p, 500); }, OUT); await ctx.close(); }

  if (want('filt')) { const { page, ctx } = await go('/collection/new-collection');
    await tap(page, '#openFilters'); for (let i = 0; i < 15; i++) { await W(page, 800); if (!(await page.locator('#fBody').innerText()).includes('Загружаем')) break; } await tap(page, '[data-close], .dr-x, #filters .ico', {}).catch(() => {}); await W(page, 800);
    await record(page, 'filt', async p => { await W(p, 400); await tap(p, '#openFilters'); await W(p, 1000); await tap(p, '.fcol[data-fc="black"]'); await W(p, 700); await tap(p, '.chip[data-fs="S"]'); await W(p, 700); await tap(p, '#fApply'); await W(p, 2200); await smoothScroll(p, 700, 1500); await W(p, 400); }, OUT); await ctx.close(); }

  if (want('pdp')) { const { page, ctx } = await go('/product/kurtka-fluff-black');
    await record(page, 'pdp', async p => { await W(p, 500); await smoothScrollEl(p, '#gal', 'scrollLeft', 390, 700); await W(p, 700); await smoothScrollEl(p, '#gal', 'scrollLeft', 780, 700); await W(p, 700); await smoothScrollEl(p, '#gal', 'scrollLeft', 0, 800); await W(p, 400); await smoothScroll(p, 420, 1100); await W(p, 400); await tap(p, '#swatches a[title="SILVER"]'); await p.waitForLoadState('networkidle'); await W(p, 1500); await smoothScroll(p, 420, 900); await W(p, 400); await tap(p, '#swatches a[title="GRAPHITE"]'); await p.waitForLoadState('networkidle'); await W(p, 1500); }, OUT); await ctx.close(); }

  if (want('pay')) { const { page, ctx } = await go('/product/hudi-warm-chocolate');
    const y = await topOf(page, '.p4', 300); 
    await record(page, 'pay', async p => { await W(p, 400); await smoothScroll(p, y, 1400); await W(p, 700); await tap(p, '.p4 [data-sheet="split"]'); await W(p, 2600); }, OUT); await ctx.close(); }

  if (want('cart')) { const { page, ctx } = await go('/product/hudi-warm-chocolate');
    await page.evaluate(y => scrollTo(0, y), await topOf(page, '#add', 500)); await W(page, 800);
    await record(page, 'cart', async p => { await W(p, 400); await tap(p, '#add'); await W(p, 5500); }, OUT); await ctx.close(); }

  if (want('fav')) { const { page, ctx } = await go('/collection/new-collection');
    await page.evaluate(() => scrollTo(0, 260)); await W(page, 800);
    await record(page, 'fav', async p => { await W(p, 400); await tap(p, '.grid [data-fav]', { nth: 0 }); await W(p, 700); await tap(p, '.grid [data-fav]', { nth: 1 }); await W(p, 700); await tap(p, '#openMenu'); await W(p, 700); await tap(p, '#menuFav'); await W(p, 2200); }, OUT); await ctx.close(); }

  if (want('bonus')) { const { page, ctx } = await go('/page/bonusnaya-sistema');
    await record(page, 'bonus', async p => { await W(p, 800); await smoothScroll(p, 900, 2600); await W(p, 800); }, OUT); await ctx.close(); }

  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
