/* Новый год: промокод NY и оформление. Включается сниппетом sg-ny (window.SGNY). */
(()=>{const C=window.SGNY||{},Q=(s,r=document)=>r.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rub=n=>Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' ₽';
/* ---- промокод ---- */
if(C.promo){
  const cp=Q('[data-ny-copy]');
  if(cp){let t;cp.onclick=async()=>{const s=Q('span',cp);let ok=true;try{await navigator.clipboard.writeText(C.code)}catch(e){const i=document.createElement('textarea');i.value=C.code;i.style.cssText='position:fixed;opacity:0';document.body.appendChild(i);i.select();try{ok=document.execCommand('copy')}catch(_){ok=false}i.remove()}
    s.textContent=ok?'Готово':'Код: NY';clearTimeout(t);t=setTimeout(()=>{s.textContent='Копировать'},2400)}}
  const pr=Q('.info .price');
  if(pr&&!pr.classList.contains('sale')&&!/ертификат/.test((Q('.info h1')||{}).textContent||'')){const n=+pr.textContent.replace(/[^\d]/g,'');
    if(n&&!/от/.test(pr.textContent))pr.insertAdjacentHTML('afterend',`<p class="ny-pdp"><b>${rub(n*(100-C.pct)/100)}</b> с промокодом NY <small>до 31 декабря</small></p>`)}
  /* корзина: подсказка, только если есть хотя бы одна неакционная вещь */
  const known={},asked={};let api;
  window.nyCart=(lines,a)=>{api=a;const ids=[...new Set(lines.map(l=>l.product_id).filter(Boolean))],miss=ids.filter(i=>!asked[i]);
    if(miss.length){miss.forEach(i=>asked[i]=1);fetch('/products_by_id/'+miss.join(',')+'.json').then(r=>r.json()).then(j=>{(j.products||[]).forEach(p=>{const v=p.variants||[];known[p.id]=/ертификат/.test(p.title||'')||v.some(x=>+x.old_price>+x.price)?'sale':'ok'});a.render()}).catch(()=>{})}
    return ids.some(i=>known[i]==='ok')?`<div class="ny-c"><span>Скидка 10% по промокоду <b>NY</b><small>Кроме акционных товаров</small></span><button type="button" data-ny-ap>Применить</button></div>`:''};
  window.nyErr=c=>String(c).trim().toUpperCase()===C.code?'Промокод NY не действует на акционные товары':'';
  document.addEventListener('click',e=>{if(e.target.closest('[data-ny-ap]')&&api){e.preventDefault();api.apply(C.code)}});
}
/* ---- снег: только на постере, останавливается вне экрана ---- */
const h=Q('.hero__a');
if(C.snow&&h&&!calm){const c=document.createElement('canvas');c.className='ny-snow';h.appendChild(c);const x=c.getContext('2d'),k=Math.min(2,devicePixelRatio||1);let W=0,H=0,F=[],on=true,raf=0,last=0;
  const size=()=>{const w=c.clientWidth,g=c.clientHeight;if(w===W&&g===H)return;W=w;H=g;c.width=W*k;c.height=H*k;F=Array.from({length:Math.round(Math.min(60,W*H/7500))},()=>({x:Math.random()*W,y:Math.random()*H,r:.8+Math.random()*2,v:.18+Math.random()*.45,a:Math.random()*6.28,o:.35+Math.random()*.5}))};
  const tick=t=>{raf=0;const d=Math.min(3,(t-last)/16.7||1);last=t;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,W,H);x.fillStyle='#fff';
    for(const f of F){f.y+=f.v*(.6+f.r/2)*d;f.a+=.008*d;f.x+=Math.sin(f.a)*.2*d;if(f.y>H+4){f.y=-4;f.x=Math.random()*W}x.globalAlpha=f.o;x.beginPath();x.arc(f.x,f.y,f.r,0,6.29);x.fill()}
    if(on)raf=requestAnimationFrame(tick)};
  size();addEventListener('resize',size);new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on&&!raf)raf=requestAnimationFrame(tick)}).observe(h)}
/* ---- гирлянда под шапкой ---- */
const app=Q('#app');
if(C.lights&&app&&!/tpl-(cart|order|checkout)/.test(document.body.className)){const g=document.createElement('div'),home=document.body.classList.contains('is-home');g.className='ny-g';g.setAttribute('aria-hidden','true');app.prepend(g);let pw=0;
  const draw=()=>{const W=app.clientWidth;if(W===pw)return;pw=W;let n=Math.max(3,Math.round(W/150));const split=home&&W>=900;if(split&&n%2)n++;const w=W/n,S=home?16:24,col=['#ffd98a','#ffd98a','#e2463c','#ffd98a','#ffd98a'];let q=0,p=['',''],b='';
    for(let i=0;i<n;i++){const s=split&&i>=n/2?1:0;p[s]+=`M${i*w} 1Q${(i+.5)*w} ${S} ${(i+1)*w} 1`;
      for(const t of [.1,.3,.5,.7,.9]){const y=(1-t)*(1-t)+2*t*(1-t)*S+t*t+3.5,X=(i+t)*w,cl=col[q%5];b+=`<circle class="g" cx="${X}" cy="${y}" r="6" fill="${cl}"/><circle cx="${X}" cy="${y}" r="2.6" fill="${cl}" style="animation-delay:-${(q*.7%3.2).toFixed(1)}s"/>`;q++}}
    g.innerHTML=`<svg viewBox="0 0 ${W} 28"><path d="${p[0]}"${home?' class="l"':''}/><path d="${p[1]}"/>${b}</svg>`};
  draw();addEventListener('resize',draw)}
/* ---- строка на главной ---- */
if(C.red){const b=Q('#band');if(b)b.innerHTML='SOHOGIRLS <em>Happy New Year</em> '.repeat(6)}
})();
