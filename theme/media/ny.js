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
/* ---- снег на первом экране: слева белый на постере, справа (только компьютер) серый и реже, под текстом и кнопками ---- */
const snow=(h,color,area,max,op,under)=>{const c=document.createElement('canvas');c.className='ny-snow';if(under){c.style.zIndex='auto';h.insertBefore(c,under)}else h.appendChild(c);const x=c.getContext('2d'),k=Math.min(2,devicePixelRatio||1);let W=0,H=0,F=[],on=false,raf=0,last=0;
  const size=()=>{const w=c.clientWidth,g=c.clientHeight;if(w===W&&g===H)return;W=w;H=g;c.width=W*k;c.height=H*k;F=Array.from({length:Math.round(Math.min(max,W*H/area))},()=>({x:Math.random()*W,y:Math.random()*H,r:.8+Math.random()*2,v:.18+Math.random()*.45,a:Math.random()*6.28,o:op+Math.random()*.5}))};
  const tick=t=>{raf=0;const d=Math.min(3,(t-last)/16.7||1);last=t;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,W,H);x.fillStyle=color;
    for(const f of F){f.y+=f.v*(.6+f.r/2)*d;f.a+=.008*d;f.x+=Math.sin(f.a)*.2*d;if(f.y>H+4){f.y=-4;f.x=Math.random()*W}x.globalAlpha=f.o;x.beginPath();x.arc(f.x,f.y,f.r,0,6.29);x.fill()}
    if(on)raf=requestAnimationFrame(tick)};
  size();addEventListener('resize',size);new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on){size();if(!raf)raf=requestAnimationFrame(tick)}}).observe(h)};
if(C.snow&&!calm){const l=Q('.hero__a'),r=Q('.hero__b');if(l)snow(l,'#fff',7500,60,.35);if(r)snow(r,'#a9b2bd',11000,42,.3,Q('.hero__lbl',r))}
/* ---- гирлянда под шапкой: везде, кроме главной, корзины и заказа ---- */
const app=Q('#app');
if(C.lights&&app&&!document.body.classList.contains('is-home')&&!/tpl-(cart|order|checkout)/.test(document.body.className)){const g=document.createElement('div');g.className='ny-g';g.setAttribute('aria-hidden','true');app.prepend(g);let pw=0;
  const draw=()=>{const W=app.clientWidth;if(W===pw)return;pw=W;const n=Math.max(3,Math.round(W/150)),w=W/n,S=24,col=['#ffd98a','#ffd98a','#e2463c','#ffd98a','#ffd98a'];let q=0,p='',b='';
    for(let i=0;i<n;i++){p+=`M${i*w} 1Q${(i+.5)*w} ${S} ${(i+1)*w} 1`;
      for(const t of [.1,.3,.5,.7,.9]){const y=(1-t)*(1-t)+2*t*(1-t)*S+t*t+3.5,X=(i+t)*w,cl=col[q%5];b+=`<circle class="g" cx="${X}" cy="${y}" r="6" fill="${cl}"/><circle cx="${X}" cy="${y}" r="2.6" fill="${cl}" style="animation-delay:-${(q*.7%3.2).toFixed(1)}s"/>`;q++}}
    g.innerHTML=`<svg viewBox="0 0 ${W} 28"><path d="${p}"/>${b}</svg>`};
  draw();addEventListener('resize',draw)}
/* ---- строка на главной ---- */
if(C.red){const b=Q('#band');if(b)b.innerHTML='SOHOGIRLS <em>Happy New Year</em> '.repeat(6)}
})();
