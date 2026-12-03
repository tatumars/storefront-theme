/* SOHOGIRLS storefront theme — sg.js (без зависимостей) */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const SG=window.SG||{};
const body=document.body;
const rub=n=>Math.round(+n||0).toLocaleString('ru-RU').replace(/,/g,' ')+' ₽';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ICON_PLUS='<svg viewBox="0 0 24 24" fill="none"><path d="M12 4v16M4 12h16"/></svg>';
const ICON_X='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';

/* ---------- toast ---------- */
let tt;function toast(h,ms=2400){const t=$('#toast');if(!t)return;t.innerHTML=h;t.classList.add('is-on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('is-on'),ms)}

/* ---------- announcement bar ---------- */
(()=>{const m=$$('#bar .bar__msg');if(m.length<2||reduce)return;let i=0;setInterval(()=>{m[i].classList.toggle('is-on',false);i=(i+1)%m.length;m[i].classList.add('is-on')},4200)})();

/* ---------- CDN fallback: если ресайз не ответил — берём готовый размер ---------- */
function imgFb(im){if(im.dataset.fb&&!im.dataset.fbd){im.dataset.fbd=1;im.removeAttribute('srcset');im.src=im.dataset.fb}}
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG')imgFb(t)},true);
setTimeout(()=>$$('img[data-fb]').forEach(im=>{const r=im.getBoundingClientRect();if(!im.complete&&r.top<innerHeight&&r.bottom>0)imgFb(im)}),9000);

/* ---------- текст из старого редактора: пустые абзацы, «жирные строки» → подзаголовки ---------- */
$$('.rte').forEach(r=>{
  $$('p,div',r).forEach(p=>{
    const t=p.textContent.replace(/\u00a0/g,' ').trim();
    if(!t&&!p.querySelector('img,iframe,table')){p.style.display='none';return}
    const tw=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let fn=tw.nextNode();while(fn&&!fn.nodeValue.replace(/[\s\u00a0]/g,'')){fn.nodeValue='';fn=tw.nextNode()}if(fn)fn.nodeValue=fn.nodeValue.replace(/^[\s\u00a0]+/,'');
    const st=$$('strong,b',p).map(x=>x.textContent).join('').replace(/\u00a0/g,' ').trim();
    if(t&&st===t&&t.length<90&&!p.querySelector('img'))p.classList.add('rte-h');
    else if((p.getAttribute('style')||'').includes('center')&&p.querySelector('img'))p.classList.add('rte-c');
  });
  $$('br+br',r).forEach(b=>b.style.display='none');
});

/* ---------- overlays ---------- */
function openD(id){closeAll(true);$('#toast')&&$('#toast').classList.remove('is-on');const el=$('#'+id);if(!el)return;el.classList.add('is-on');$('#scrim').classList.add('is-on');body.classList.add('lock');if(id==='search')setTimeout(()=>$('#q')&&$('#q').focus(),300);if(id==='cart')loadCart()}
function closeAll(keep){$$('.drawer,.search').forEach(e=>e.classList.remove('is-on'));if(!keep){$('#scrim').classList.remove('is-on');body.classList.remove('lock')}}
window.SGopen=openD;
const bindClick=(sel,fn)=>{const e=$(sel);if(e)e.addEventListener('click',fn)};
bindClick('#openCart',()=>openD('cart'));bindClick('#openMenu',()=>openD('menu'));bindClick('#openSearch',()=>openD('search'));
bindClick('#scrim',()=>closeAll());$$('[data-close]').forEach(b=>b.addEventListener('click',()=>closeAll()));
addEventListener('keydown',e=>{if(e.key==='Escape'){closeAll();$('#zoom')&&$('#zoom').classList.remove('is-on')}});
bindClick('#zoom',()=>$('#zoom').classList.remove('is-on'));

/* ---------- cart (InSales /cart_items.json) ---------- */
let cart={order_lines:[],items_count:0,total_price:0}, cartLoaded=false;
const form=o=>Object.entries(o).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
async function api(method,data){
  const r=await fetch(method==='GET'?'/cart_items.json?_='+Date.now():'/cart_items.json',{method,cache:'no-store',credentials:'same-origin',headers:method==='POST'?{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','Accept':'application/json','X-Requested-With':'XMLHttpRequest'}:{'Accept':'application/json'},body:data?form(data):undefined});
  if(!r.ok)throw new Error('cart '+r.status);
  return r.json();
}
function setCart(c){if(c&&Array.isArray(c.order_lines)){cart=c;cartLoaded=true}renderCart()}
async function loadCart(){try{setCart(await api('GET'))}catch(e){if(!cartLoaded)renderCart()}}
function flyTo(src){if(reduce||!src||!src.getBoundingClientRect)return;const a=src.getBoundingClientRect(),oc=$('#openCart');if(!oc||!a.width)return;const b=oc.getBoundingClientRect();const f=document.createElement('img');f.src=src.currentSrc||src.src;f.className='fly';Object.assign(f.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});body.appendChild(f);f.animate([{transform:'none',opacity:1},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(${16/a.width})`,opacity:.4}],{duration:750,easing:'cubic-bezier(.6,0,.2,1)'}).onfinish=()=>f.remove()}
async function addToCart(vid,src,btn){
  if(!vid)return false;
  if(btn){btn.classList.add('is-loading');btn.disabled=true}
  try{
    await api('POST',{variant_id:vid,quantity:1});
    flyTo(src); setCart(await api('GET'));
    const l=(cart.order_lines||[]).find(x=>String(x.variant_id)===String(vid));
    toast(`${l&&l.image_url?`<img src="${esc(l.image_url)}" alt="">`:''}<div><div class="u" style="font-size:10px;opacity:.7">Добавлено в корзину</div>${esc(l?l.title:'Товар')}</div><button class="u" style="color:#fff;border-bottom:1px solid #fff" data-open-cart>Открыть</button>`,3200);
    const cn=$('#cnt'); cn&&cn.animate&&cn.animate([{transform:'scale(1.6)'},{transform:'scale(1)'}],{duration:400,easing:'cubic-bezier(.2,.7,.1,1)'});
    return true;
  }catch(e){toast('Не получилось добавить. Попробуйте ещё раз');return false}
  finally{if(btn){btn.classList.remove('is-loading');btn.disabled=false}}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-open-cart]')){e.preventDefault();openD('cart')}});
async function setQty(vid,q){
  $$(`[data-line="${vid}"]`).forEach(el=>el.style.opacity=.5);
  try{await api('POST',{_method:'put',[`cart[quantity][${vid}]`]:Math.max(0,q)});setCart(await api('GET'))}catch(e){toast('Не получилось обновить корзину');loadCart()}
}
function lineHTML(l){
  const sum=(+l.sale_price||0)*l.quantity;
  return `<div class="line" data-line="${l.variant_id}"><a href="${esc(l.url||('/product_by_id/'+l.product_id))}"><img src="${esc(l.image_url||'')}" alt="" loading="lazy"></a><div><div class="row"><span class="t">${esc(l.title)}</span></div><div class="row" style="margin-top:12px"><span class="qty"><button data-q="${l.variant_id}" data-n="${l.quantity-1}" aria-label="Меньше">−</button><span>${l.quantity}</span><button data-q="${l.variant_id}" data-n="${l.quantity+1}" aria-label="Больше">+</button></span><span class="price">${rub(sum)}</span></div><button class="rm" style="margin-top:10px" data-q="${l.variant_id}" data-n="0">Удалить</button></div></div>`;
}
function renderCart(){
  const lines=cart.order_lines||[]; const n=lines.reduce((a,l)=>a+(+l.quantity||0),0); const sum=+cart.total_price||lines.reduce((a,l)=>a+(+l.sale_price||0)*l.quantity,0);
  const cnt=$('#cnt'); if(cnt){cnt.innerHTML=n?`<b>${n}</b>`:'';cnt.dataset.n=n}
  const cN=$('#cartN'); cN&&(cN.textContent=n?`(${n})`:'');
  const targets=[[$('#cartBody'),$('#cartFoot')],[$('#cartPage'),null]];
  targets.forEach(([b,f])=>{
    if(!b)return;
    if(!cartLoaded){return}
    if(!n){b.innerHTML=`<div class="empty"><p style="margin-bottom:20px">В корзине пока пусто</p><a class="btn" href="/collection/new-collection">Смотреть новинки</a></div>`;if(f)f.innerHTML='';return}
    const free=+SG.freeShipping||0, left=Math.max(0,free-sum);
    const foot=`${free?`<div style="font-size:12px;margin-bottom:4px">${left?`До бесплатной доставки: <b>${rub(left)}</b>`:'Доставка бесплатно'}</div><div class="prog"><i style="width:${Math.min(100,sum/free*100)}%"></i></div>`:''}<div class="tot big"><span>Итого</span><span>${rub(sum)}</span></div><button class="btn btn--dark btn--block" data-checkout>Оформить заказ</button><div style="text-align:center;font-size:11px;color:var(--muted);margin-top:10px">или 4 платежа по ${rub(Math.ceil(sum/4))} с Долями</div>`;
    b.innerHTML=lines.map(lineHTML).join('')+(f?'':`<div class="dr-f" style="position:static;border:0;padding:24px 0 0">${foot}</div>`);
    if(f)f.innerHTML=foot;
  });
}
document.addEventListener('click',e=>{
  const q=e.target.closest('[data-q]'); if(q){e.preventDefault();setQty(q.dataset.q,+q.dataset.n);return}
  const co=e.target.closest('[data-checkout]'); if(co){e.preventDefault();co.disabled=true;co.textContent='Переходим к оформлению…';$('#checkoutForm').submit()}
});
loadCart();
addEventListener('pageshow',e=>{if(e.persisted)loadCart()});

/* ---------- cards: quick add + view transition ---------- */
function bindCards(root){
  if(!root||root._b)return; root._b=1;
  root.addEventListener('click',e=>{
    const qb=e.target.closest('[data-quick]'), ab=e.target.closest('[data-add]'), c=e.target.closest('.card');
    if(!c)return;
    const im=$('.card__img img',c);
    if(qb){e.preventDefault();e.stopPropagation();
      if(c.dataset.single){addToCart(c.dataset.single,im,qb);return}
      $$('.card.show-sizes').forEach(x=>x!==c&&x.classList.remove('show-sizes'));c.classList.toggle('show-sizes');return}
    if(ab){e.preventDefault();e.stopPropagation();if(ab.disabled)return;addToCart(ab.dataset.add,im,ab).then(ok=>ok&&c.classList.remove('show-sizes'));return}
    $$('[data-vt]').forEach(x=>{x.style.viewTransitionName='';x.removeAttribute('data-vt')});
    if(im){im.style.viewTransitionName='pimg';im.dataset.vt=1}
  });
}
addEventListener('pageshow',()=>$$('[data-vt]').forEach(x=>{x.style.viewTransitionName='';x.removeAttribute('data-vt')}));
$$('.grid,.rail,.tiles').forEach(bindCards);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -5% 0px'});
$$('.grid .card,.rv').forEach(c=>io.observe(c));

/* ---------- header over hero ---------- */
const hdr=$('#hdr'), isHome=body.classList.contains('is-home');
function onScroll(){hdr&&hdr.classList.toggle('is-over',isHome&&!!$('.hero')&&scrollY<innerHeight-120)}
addEventListener('scroll',onScroll,{passive:true});onScroll();
$$('[data-href]').forEach(s=>s.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();location.href=s.dataset.href}));

/* ---------- rails ---------- */
$$('.rail-wrap').forEach(w=>{const r=$('.rail',w);if(!r)return;const p=$('.rail-nav.prev',w),n=$('.rail-nav.next',w);p&&(p.onclick=()=>r.scrollBy({left:-r.clientWidth*.8,behavior:'smooth'}));n&&(n.onclick=()=>r.scrollBy({left:r.clientWidth*.8,behavior:'smooth'}))});

/* ---------- catalog density ---------- */
const grid=$('.tpl-collection .grid');
if(grid){let d=ls.get('sg_dens')||'md';if(innerWidth<900&&d==='sm')d='md';const set=x=>{d=x;grid.dataset.d=x;$$('.dens button').forEach(b=>b.classList.toggle('is-on',b.dataset.d===x))};set(d);$$('.dens button').forEach(b=>b.onclick=()=>{set(b.dataset.d);ls.set('sg_dens',b.dataset.d)})}
const chipOn=$('.toolbar .chips .is-on'); chipOn&&chipOn.scrollIntoView({block:'nearest',inline:'center'});

/* ---------- product page ---------- */
const pdp=$('#pdp');
if(pdp){
  const info=$('.info',pdp);
  const stick=()=>{if(!info)return;if(innerWidth<900){info.style.top='';return}const hh=(hdr?hdr.offsetHeight:56);info.style.top=Math.min(hh,innerHeight-info.offsetHeight-16)+'px'};
  stick(); addEventListener('resize',stick); $$('details',pdp).forEach(d=>d.addEventListener('toggle',stick));
  const add=$('#add'), vidIn=$('#vid'), sizes=$('#sizes'), sb=$('#sbuy'), firstImg=$('#gal img');
  let pj={};try{pj=JSON.parse($('#pjson').textContent)}catch(e){}
  const setV=id=>{vidIn.value=id;$$('#sizes .chip').forEach(c=>c.classList.toggle('is-on',c.dataset.v===String(id)));add.textContent='Добавить в корзину';const b=$('#sbuyBtn');b&&(b.textContent='В корзину')};
  sizes&&$$('.chip',sizes).forEach(c=>c.addEventListener('click',()=>setV(c.dataset.v)));
  const doAdd=async e=>{e&&e.preventDefault();
    if(!vidIn||!vidIn.value){if(sizes){sizes.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:300});sizes.scrollIntoView({behavior:'smooth',block:'center'})}toast('Выберите размер');return}
    const ok=await addToCart(vidIn.value,firstImg,add); if(ok)add.textContent='Добавлено ✓';setTimeout(()=>add.textContent='Добавить в корзину',1800)};
  const bf=$('#buyForm'); bf&&bf.addEventListener('submit',doAdd);
  const g=$('#gal'); if(g){g.addEventListener('scroll',()=>{const i=Math.round(g.scrollLeft/g.clientWidth);$$('.gal__dots i').forEach((d,j)=>d.classList.toggle('is-on',i===j))},{passive:true});
    $$('img',g).forEach((im,i)=>im.addEventListener('click',()=>{const z=$('#zoom');z.innerHTML=$$('img',g).map(x=>`<img src="${esc(x.currentSrc||x.src)}" alt="" loading="lazy">`).join('');z.classList.add('is-on');z.scrollTop=0;const t=$$('img',z)[i];t&&setTimeout(()=>t.scrollIntoView(),30)}))}
  if(sb&&add){
    const pr=$('.info .price');
    sb.innerHTML=`<div class="t"><div>${esc(pj.title||$('h1').textContent)}</div>${pr?pr.outerHTML:''}</div><button class="btn btn--dark" id="sbuyBtn" style="height:44px;padding:0 22px">${vidIn&&vidIn.value?'В корзину':'Выбрать размер'}</button>`;
    $('#sbuyBtn').onclick=doAdd;
    new IntersectionObserver(([e])=>sb.classList.toggle("is-on",!e.isIntersecting)).observe(add);
  }
  /* недавно просмотренные — для будущего блока */
  try{const r=JSON.parse(ls.get('sg_seen')||'[]').filter(x=>x!==pj.id);r.unshift(pj.id);ls.set('sg_seen',JSON.stringify(r.slice(0,12)))}catch(e){}
}

/* ---------- product JSON for lookbook ---------- */
const pCache={};
function getP(h){return pCache[h]||(pCache[h]=fetch('/product/'+encodeURIComponent(h)+'.json',{credentials:'same-origin',headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():null).then(j=>j&&(j.product||j)).catch(()=>null))}
const pImg=p=>{const i=(p.images&&p.images[0])||p.first_image;return i?(i.large_url||i.medium_url||i.original_url):''};
const pPrice=p=>{const v=(p.variants||[])[0]||{};const pr=+v.price||+p.price_min||0, op=+v.old_price||0;return op>pr?`<span class="price sale"><s>${rub(op)}</s><b>${rub(pr)}</b></span>`:`<span class="price">${rub(pr)}</span>`};

/* ---------- lookbook «Собери образ» ---------- */
let L=[];try{L=JSON.parse(($('#sgLooks')||{}).textContent||'[]')}catch(e){}
const lb=$('#lb');
if(lb&&L.length){
  const stage=$('#lbStage'), name=$('#lbName'), panelEl=$('#lbPanel');
  stage.insertAdjacentHTML('afterbegin',L.map((l,i)=>`<button class="lb__fig" data-i="${i}" style="--r:${l.r}" aria-label="Образ ${esc(l.n)}"><img src="${esc(l.cut)}" alt="" loading="${i<3||i>L.length-3?'eager':'lazy'}" decoding="async" onload="this.naturalHeight&&this.parentNode.style.setProperty('--r',(this.naturalWidth/this.naturalHeight).toFixed(3))"><span class="plus">Смотреть</span></button>`).join(''));
  const figs=$$('.lb__fig',stage); let lbI=0, lbOpen=false;
  const mob=()=>innerWidth<900;
  const prefetch=i=>L[(i+L.length)%L.length].items.forEach(getP);
  function layout(){
    const sp=getComputedStyle(lb).getPropertyValue('--sp');
    figs.forEach((f,i)=>{
      const n=figs.length; let k=((i-lbI)%n+n)%n; if(k>n/2)k-=n; const a=Math.abs(k);
      f.classList.toggle('is-act',k===0);
      if(lbOpen){
        if(k===0){f.style.transform=mob()?'translateX(-50%) translateY(-34%) scale(.56)':'translateX(calc(-50% - 18vw)) scale(1.04)';f.style.filter='none';f.style.opacity=1;f.style.zIndex=6}
        else{f.style.transform=`translateX(calc(-50% + ${k} * ${sp} * 2.2)) scale(.7)`;f.style.opacity=0;f.style.filter='blur(8px)'}
        return}
      const sc=Math.max(.62,1-a*.085);
      f.style.transform=`translateX(calc(-50% + ${k} * ${sp})) scale(${sc})`;
      f.style.filter=a?`blur(${Math.min(a*1.6,6)}px) grayscale(${Math.min(a*.25,.6)})`:'none';
      f.style.opacity=a>4?0:Math.max(.25,1-a*.14);
      f.style.zIndex=20-a;
    });
    $('#lbIdx').textContent=String(lbI+1).padStart(2,'0')+' / '+String(L.length).padStart(2,'0');
    const pr=$('#lbProg'); pr.style.width=100/L.length+'%'; pr.style.left=lbI*100/L.length+'%';
  }
  function setName(){
    name.classList.add('out');
    setTimeout(()=>{name.innerHTML=L[lbI].n.split('').map((c,i)=>`<span style="transition-delay:${i*18}ms">${c===' '?'&nbsp;':esc(c)}</span>`).join('');requestAnimationFrame(()=>requestAnimationFrame(()=>name.classList.remove('out')))},lbOpen?0:220);
  }
  function go(i){i=(i+L.length)%L.length; if(i===lbI&&!lbOpen)return; if(lbOpen)close(); lbI=i; layout(); setName(); prefetch(i+1)}
  async function panel(){
    const l=L[lbI], my=lbI;
    panelEl.innerHTML=`<div class="lb__ph"><div><p class="u" style="color:var(--muted);margin-bottom:6px">Образ ${String(lbI+1).padStart(2,'0')}</p><h3>${esc(l.n)}</h3></div><button class="ico" id="lbClose" aria-label="Закрыть">${ICON_X}</button></div><div class="lb__items"><p class="muted" style="padding:20px 0">Загрузка…</p></div>`;
    $('#lbClose').onclick=close;
    const items=(await Promise.all(l.items.map(getP))).filter(p=>p&&p.variants&&p.variants.length);
    if(my!==lbI||!lbOpen)return;
    const avail=p=>p.variants.filter(v=>v.available);
    const total=items.reduce((a,p)=>a+(+((avail(p)[0]||p.variants[0]).price)||0),0);
    $('.lb__items',panelEl).innerHTML=items.length?items.map(p=>{const av=avail(p),first=av[0];return `<div class="lb__it" data-id="${p.id}"><a href="${esc(p.url||('/product/'+p.permalink))}"><img src="${esc(pImg(p))}" alt=""></a><div><div class="t">${esc(p.title)}</div>${pPrice(p)}${p.variants.length>1?`<div class="sz">${p.variants.map(v=>`<button class="chip ${first&&v.id===first.id?'is-on':''}" data-v="${v.id}" ${v.available?'':'disabled'}>${esc(v.title)}</button>`).join('')}</div>`:''}${first?'':'<div class="muted" style="font-size:11px;margin-top:6px">Нет в наличии</div>'}</div>${first?`<button class="add" aria-label="В корзину" data-one="${p.id}">${ICON_PLUS}</button>`:''}</div>`}).join(''):'<p class="muted">Товары образа сейчас недоступны</p>';
    if(!$('.lb__pf',panelEl)&&items.some(p=>avail(p).length))panelEl.insertAdjacentHTML('beforeend',`<div class="lb__pf"><div class="tot"><span>Образ целиком</span><span>${rub(total)}</span></div><button class="btn btn--dark btn--block" id="lbAll" style="margin-top:10px">Добавить образ в корзину</button></div>`);
    const vOf=row=>{const on=$('.chip.is-on',row);if(on)return on.dataset.v;const p=items.find(x=>String(x.id)===row.dataset.id);const a=p&&avail(p)[0];return a?a.id:null};
    $$('.lb__it .sz .chip',panelEl).forEach(c=>c.onclick=()=>$$('.chip',c.parentNode).forEach(x=>x.classList.toggle('is-on',x===c)));
    $$('.lb__it .add',panelEl).forEach(b=>b.onclick=()=>{const row=b.closest('.lb__it');addToCart(vOf(row),$('img',row),b)});
    const all=$('#lbAll'); all&&(all.onclick=async()=>{all.disabled=true;for(const row of $$('.lb__it',panelEl)){const v=vOf(row);if(v&&$('.add',row))await addToCart(v,$('img',row))}all.disabled=false});
  }
  function open(){lbOpen=true;sec(true);layout();panel()}
  function close(){lbOpen=false;sec(false);layout()}
  function sec(on){lb.classList.toggle('is-open',on);if(!on){const pf=$('.lb__pf',panelEl);pf&&pf.remove()}}
  let x0=null,moved=false;
  figs.forEach(f=>f.onclick=()=>{if(moved)return;const i=+f.dataset.i; i===lbI?(lbOpen?close():open()):go(i)});
  $('#lbPrev').onclick=()=>go(lbI-1); $('#lbNext').onclick=()=>go(lbI+1); $('#lbOpen').onclick=()=>lbOpen?close():open();
  stage.addEventListener('pointerdown',e=>{if(e.target.closest('.lb__panel'))return;x0=e.clientX;moved=false});
  stage.addEventListener('pointermove',e=>{if(x0!==null&&Math.abs(e.clientX-x0)>8)moved=true});
  addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40&&!lbOpen)go(lbI+(dx<0?1:-1));setTimeout(()=>moved=false,0)});
  let wl=0;stage.addEventListener('wheel',e=>{if(lbOpen||Math.abs(e.deltaX)<Math.abs(e.deltaY))return;e.preventDefault();const t=Date.now();if(t-wl<450||Math.abs(e.deltaX)<12)return;wl=t;go(lbI+(e.deltaX>0?1:-1))},{passive:false});
  addEventListener('keydown',e=>{const r=lb.getBoundingClientRect();if(r.top>innerHeight*.5||r.bottom<innerHeight*.5)return;if(e.key==='ArrowRight')go(lbI+1);if(e.key==='ArrowLeft')go(lbI-1)});
  addEventListener('resize',layout);
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){prefetch(0);o.disconnect()}},{rootMargin:'300px'}).observe(lb);
  window.openLook=i=>{if(lbOpen)close();lbI=i;layout();setName();lb.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});setTimeout(open,500)};
  layout(); setName();
}

/* ---------- editorial lookbook ---------- */
let edTick=null;
const ed=$('#ed');
if(ed&&L.length){
  const track=$('#edTrack'), prog=$('#edProg'), cnt=$('#edCnt');
  track.innerHTML=L.map((l,i)=>`<a class="ed__card" href="#lb" data-look="${i}"><div class="ed__fig"><img src="${esc(l.cut)}" alt="${esc(l.n)}" loading="lazy" decoding="async"></div><div class="ed__meta"><div><span>${String(i+1).padStart(2,'0')}</span><h3>${esc(l.n)}</h3></div><em>Собрать образ</em></div></a>`).join('');
  $$('.ed__card',track).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();window.openLook&&window.openLook(+a.dataset.look)}));
  const desk=()=>innerWidth>=900;
  let dist=0;
  const size=()=>{if(desk()){dist=Math.max(0,track.scrollWidth-innerWidth);ed.style.height=(innerHeight+dist)+'px'}else{ed.style.height='';track.style.transform=''}};
  size(); addEventListener('resize',()=>{size();edTick&&edTick()});
  addEventListener('load',size);
  const setP=p=>{prog.style.width=(p*100)+'%';cnt.textContent=String(Math.min(L.length,Math.round(p*(L.length-1))+1)).padStart(2,'0')+' / '+String(L.length).padStart(2,'0')};
  edTick=()=>{if(!desk())return;const r=ed.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const p=Math.min(1,Math.max(0,-r.top/Math.max(1,dist)));track.style.transform=`translate3d(${-p*dist}px,0,0)`;setP(p)};
  track.addEventListener('scroll',()=>{if(desk())return;const m=track.scrollWidth-track.clientWidth;setP(m?track.scrollLeft/m:0)},{passive:true});
  setP(0); edTick();
}

/* ---------- scroll effects ---------- */
const band=$('#band'), heroImgs=$$('.hero img');
function bandTick(){if(!band)return;const r=band.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;band.style.transform=`translateX(${-(innerHeight-r.top)*.35}px)`}
function heroPar(){if(!heroImgs.length)return;const y=scrollY;if(y>innerHeight)return;heroImgs.forEach(i=>i.style.translate=`0 ${y*.25}px`)}
if(!reduce){let raf=0;addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;edTick&&edTick();bandTick();heroPar()})},{passive:true});bandTick()}
})();
