// Скриншоты для коллажа: node tools/collage-shots.js (из папки public/shots-col), только просмотр сайта
// Чистые скриншоты сайта для коллажа (iPhone 390×844 @3x), только просмотр
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'ru-RU' });
  await ctx.addInitScript(() => { try { localStorage.setItem('sg_cookie_ok','1') } catch(e){}; document.cookie='sg_cookie_ok=1; path=/'; });
  const p = await ctx.newPage();
  const hideChat = async () => { await p.waitForLoadState('networkidle').catch(()=>{}); await p.addStyleTag({ content: '[class*="chat"],[id*="chat"],[class*="jivo"],[id*="jivo"],iframe,.bar{display:none!important}' }); };
  // 1. главная — первый экран
  await p.goto('https://sohogirls.ru/', { waitUntil: 'load' }); await hideChat(); await p.waitForTimeout(4000);
  await p.screenshot({ path: 'home.png' });
  // 2. «Собери образ» на главной
  const y = await p.evaluate(() => { const h=[...document.querySelectorAll('h2')].find(e=>/собери образ/i.test(e.textContent)); return h ? h.closest('section').getBoundingClientRect().top + scrollY : 0; });
  for (let k = 0; k <= 8; k++) { await p.evaluate(v => scrollTo(0, v), y * k / 8); await p.waitForTimeout(200); }
  await p.evaluate(v => scrollTo(0, v - 56), y); await p.waitForTimeout(1500); await p.evaluate(() => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading='eager'); }); await p.waitForTimeout(4000);
  await p.screenshot({ path: 'looks.png' });
  // 3. карточка товара: фото
  await p.goto('https://sohogirls.ru/product/kurtka-fluff-black', { waitUntil: 'load' }); await hideChat(); await p.waitForTimeout(3000);
  await p.screenshot({ path: 'pdp.png' });
  // 4. карточка: цвета, размер, оплата частями
  const y2 = await p.evaluate(() => { const e=document.querySelector('#swatches')||document.querySelector('.info'); return e.getBoundingClientRect().top + scrollY; });
  await p.evaluate(v => scrollTo(0, v - 330), y2); await p.waitForTimeout(1500);
  await p.screenshot({ path: 'pdp2.png' });
  // 5. каталог
  await p.goto('https://sohogirls.ru/collection/new-collection', { waitUntil: 'load' }); await hideChat(); await p.waitForTimeout(3000);
  await p.evaluate(() => scrollTo(0, 120)); await p.waitForTimeout(1200);
  await p.screenshot({ path: 'cat.png' });
  await b.close();
})();
