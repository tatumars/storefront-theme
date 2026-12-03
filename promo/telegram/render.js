// Рендер слайдов в PNG 1080x1350 (Playwright)
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const out=path.join(__dirname,'..','out','telegram');fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
await p.goto('file://'+path.join(__dirname,'slides.html'));await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
const n=await p.$$eval('.s',a=>a.length);
for(let i=1;i<=n;i++){const s=await p.$('#s'+i);await s.screenshot({path:path.join(out,`slide-${String(i).padStart(2,'0')}.png`)});}
console.log('rendered',n,'->',out);await b.close()})();
