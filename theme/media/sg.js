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
/* промокод: InSales принимает cart[coupon] через PUT /cart_items.json, скидка приходит в cart.discounts */
let cpErr='', cpOpen=false, cpBusy=false;
const cpCode=()=>{const d=(cart.discounts||[]).find(x=>x.reference_type==='DiscountCode');if(!d)return '';const m=/купону\s+(.+)$/i.exec(d.description||'');return m?m[1].trim():'применён'};
function cpHTML(lines){
  const ds=cart.discounts||[], items=+cart.items_price||lines.reduce((a,l)=>a+(+l.sale_price||0)*l.quantity,0);
  let h=ds.length?`<div class="tot"><span>Товары</span><span>${rub(items)}</span></div>`+ds.map(d=>`<div class="tot cp-d"><span>${d.reference_type==='DiscountCode'?`Промокод <b>${esc(cpCode().toUpperCase())}</b> <button class="cp-x" data-cp-rm>Убрать</button>`:esc(d.description||'Скидка')}</span><span>−${rub(d.amount)}</span></div>`).join(''):'';
  if(!cpCode()){
    if(window.nyCart)h+=nyCart(lines,{render:renderCart,apply:setCoupon});
    h+=(cpOpen||cpErr)?`<form class="cp" data-cp><input name="cp" placeholder="Промокод или сертификат" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Промокод" required><button class="u"${cpBusy?' disabled':''}>${cpBusy?'…':'Применить'}</button></form>${cpErr?`<div class="cp-e">${esc(cpErr)}</div>`:''}`
      :`<button class="cp-t u" data-cp-open>Есть промокод?</button>`;
  }
  return h;
}
async function setCoupon(c){
  cpBusy=true;renderCart();
  try{await api('POST',{_method:'put','cart[coupon]':c});setCart(await api('GET'));
    cpErr=c&&!cpCode()?(window.nyErr&&nyErr(c))||'Промокод не подошёл: проверьте написание или срок действия':'';
    if(c&&!cpErr)toast('Промокод применён');
  }catch(e){cpErr='Не получилось применить промокод, попробуйте ещё раз'}
  finally{cpBusy=false;if(!c)cpOpen=false;renderCart();const i=$$('[data-cp] input').find(x=>x.offsetParent);if(i&&cpErr){i.value=c;i.focus()}}
}
document.addEventListener('submit',e=>{const f=e.target.closest('[data-cp]');if(!f)return;e.preventDefault();const v=f.cp.value.trim();if(v&&!cpBusy)setCoupon(v)});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-cp-open]')){e.preventDefault();cpOpen=true;renderCart();const i=$$('[data-cp] input').find(x=>x.offsetParent);i&&i.focus()}
  else if(e.target.closest('[data-cp-rm]')){e.preventDefault();cpErr='';setCoupon('')}
});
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
    const foot=`${free?`<div style="font-size:12px;margin-bottom:4px">${left?`До бесплатной доставки: <b>${rub(left)}</b>`:'Доставка бесплатно'}</div><div class="prog"><i style="width:${Math.min(100,sum/free*100)}%"></i></div>`:''}${cpHTML(lines)}<div class="tot big"><span>Итого</span><span>${rub(sum)}</span></div><button class="btn btn--dark btn--block" data-checkout>Оформить заказ</button><div style="text-align:center;font-size:11px;color:var(--muted);margin-top:10px">или 4 платежа по ${rub(Math.ceil(sum/4))} с Долями</div>`;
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
if(grid){let d=ls.get('sg_dens')||'md';const set=x=>{d=x;$$('.tpl-collection .grid').forEach(g=>g.dataset.d=x);$$('.dens button').forEach(b=>b.classList.toggle('is-on',b.dataset.d===x))};set(d);$$('.dens button').forEach(b=>b.onclick=()=>{set(b.dataset.d);ls.set('sg_dens',b.dataset.d)})}
const chipOn=$('.toolbar .chips .is-on'); chipOn&&chipOn.scrollIntoView({block:'nearest',inline:'center'});

/* ---------- product page ---------- */
const pdp=$('#pdp');
if(pdp){
  const info=$('.info',pdp);
  /* липкая колонка (десктоп): если она выше экрана — прокручивается вместе со страницей и прилипает низом; раскрытие блоков её не дёргает */
  let stTop=null,lastY=scrollY;
  const stick=()=>{if(!info)return;if(innerWidth<900){info.style.top='';stTop=null;return}const hh=(hdr?hdr.offsetHeight:56),min=Math.min(hh,innerHeight-info.offsetHeight-16);if(stTop===null)stTop=min;stTop=Math.max(min,Math.min(hh,stTop));info.style.top=stTop+'px'};
  addEventListener('scroll',()=>{const y=scrollY;if(stTop!==null)stTop-=y-lastY;lastY=y;stick()},{passive:true});
  stick(); window.SGstick=stick; addEventListener('resize',stick); $$('details',pdp).forEach(d=>d.addEventListener('toggle',stick));
  const add=$('#add'), vidIn=$('#vid'), sizes=$('#sizes'), sb=$('#sbuy'), firstImg=$('#gal img');
  let pj={};try{pj=JSON.parse($('#pjson').textContent)}catch(e){}
  const setV=id=>{vidIn.value=id;let out=false;$$('#sizes .chip').forEach(c=>{const on=c.dataset.v===String(id);c.classList.toggle('is-on',on);if(on)out=c.dataset.av==='0'});add.textContent=out?'Сообщить о поступлении':'Добавить в корзину';add.toggleAttribute('data-notify',out);const z=$('#szName');z&&(z.textContent=out?'· нет в наличии':'');const b=$('#sbuyBtn');b&&(b.textContent=out?'Сообщить':'В корзину')};
  sizes&&$$('.chip',sizes).forEach(c=>c.addEventListener('click',()=>setV(c.dataset.v)));
  /* остаток 1–2 шт.: строка под ценой. Один размер или общий остаток ≤2 — по товару; иначе — по выбранному размеру */
  const lowEl=$('#pdpLow');
  if(lowEl&&sizes){
    const chips=$$('.chip',sizes).filter(c=>c.dataset.av==='1'),q=c=>Math.max(0,parseInt(c.dataset.q,10)||0),tot=chips.reduce((a,c)=>a+q(c),0);
    const L=(SG.low||['Осталась 1','Осталось 2']);
    const show=(t,sm)=>{$('b',lowEl).textContent=t;$('small',lowEl).textContent=sm||'';lowEl.hidden=false};
    const gift=/ертификат/.test(($('#pdp h1')||{}).textContent||'');
    const upd=()=>{
      if(gift){lowEl.hidden=true;return}
      const c=$('.chip.is-on',sizes);
      if(chips.length>1&&c){const n=c.dataset.av==='1'?q(c):0;if(n>0&&n<3){const l=L[n-1];show('Размер '+c.textContent.trim()+' — '+l.charAt(0).toLowerCase()+l.slice(1),tot===1?'Других в наличии нет — успейте оформить':'')}else lowEl.hidden=true;return}
      if(tot>0&&tot<3)show(L[tot-1]+' в наличии',tot===1?'Других в наличии нет — успейте оформить':'');else lowEl.hidden=true};
    upd();$$('.chip',sizes).forEach(c=>c.addEventListener('click',()=>setTimeout(upd)));
  }
  const doAdd=async e=>{e&&e.preventDefault();
    if(add&&add.hasAttribute('data-notify')){window.SGnotify&&window.SGnotify();return}
    if(!vidIn||!vidIn.value){if(sizes){sizes.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:300});sizes.scrollIntoView({behavior:'smooth',block:'center'})}toast('Выберите размер');return}
    const ok=await addToCart(vidIn.value,firstImg,add); if(ok)add.textContent='Добавлено ✓';setTimeout(()=>add.textContent='Добавить в корзину',1800)};
  const bf=$('#buyForm'); bf&&bf.addEventListener('submit',doAdd);
  const g=$('#gal'); if(g){g.addEventListener('scroll',()=>{const i=Math.round(g.scrollLeft/g.clientWidth);$$('.gal__dots i').forEach((d,j)=>d.classList.toggle('is-on',i===j))},{passive:true});
    $$('img',g).forEach((im,i)=>im.addEventListener('click',()=>{const z=$('#zoom');z.innerHTML=$$('img',g).map(x=>`<img src="${esc(x.currentSrc||x.src)}" alt="" loading="lazy">`).join('');z.classList.add('is-on');z.scrollTop=0;const t=$$('img',z)[i];t&&setTimeout(()=>t.scrollIntoView(),30)}))}
  if(sb&&add){
    const pr=$('.info .price');
    sb.innerHTML=`<div class="t"><div>${esc(pj.title||$('h1').textContent)}</div>${pr?pr.outerHTML:''}</div><button class="btn btn--dark" id="sbuyBtn" style="height:44px;padding:0 22px">${add.hasAttribute('data-notify')?'Сообщить':vidIn&&vidIn.value?'В корзину':'Выбрать размер'}</button>`;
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
  stage.insertAdjacentHTML('afterbegin',L.map((l,i)=>`<button class="lb__fig" data-i="${i}" style="--r:${l.r}" aria-label="Образ ${esc(l.n)}"><img src="${esc(l.cut)}" alt="" loading="eager" decoding="async" onload="this.classList.add('ok');this.naturalHeight&&this.parentNode.style.setProperty('--r',(this.naturalWidth/this.naturalHeight).toFixed(3))"><span class="plus">Смотреть</span></button>`).join(''));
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

/* ---------- lookbook: zoom through collage ---------- */
let edTick=null;
const zp=$('#zp');
if(zp){
  const L7=$$('.zp__l',zp), S=[4,5,6,5,6,8,9];
  const ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  if(reduce){zp.classList.add('zp--static')}
  else{
    {const io2=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){$$('img',zp).forEach(i=>i.loading='eager');io2.disconnect()}},{rootMargin:'1200px 0px'});io2.observe(zp)}
    let last=-1;
    edTick=()=>{const r=zp.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
      const p=Math.min(1,Math.max(0,-r.top/Math.max(1,zp.offsetHeight-innerHeight)));
      if(Math.abs(p-last)<.0005)return;last=p;
      const z=ez(Math.min(1,p/.78));
      L7.forEach((l,i)=>{const k=1+(S[i%7]-1)*z;l.style.transform=`scale(${i?k:k/S[0]})`});
      zp.style.setProperty('--z',z.toFixed(4));
      zp.classList.toggle('is-end',p>.8);zp.classList.toggle('is-go',p>.02)};
    addEventListener('resize',()=>{last=-1;edTick()});edTick();
  }
}

/* ---------- scroll effects ---------- */
const band=$('#band'), heroImgs=$$('.hero img');
function bandTick(){if(!band)return;const r=band.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;band.style.transform=`translateX(${-(innerHeight-r.top)*.35}px)`}
function heroPar(){}
if(!reduce){let raf=0;addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;edTick&&edTick();bandTick();heroPar()})},{passive:true});bandTick()}

/* ==================== v3: избранное, фильтры, цвета, размеры, видео ==================== */
const HEART='<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>';
const plural=(n,a,b,c)=>{const m=n%100,d=n%10;return m>10&&m<20?c:d===1?a:d>1&&d<5?b:c};
const nGoods=n=>n+' '+plural(n,'товар','товара','товаров');

/* --- цвет по названию товара: «Худи WARM CHOCOLATE» → коричневый --- */
const COLORS=[
 ['black','Чёрный','#141414',['BLACK','ONYX','CHARCOAL'],['ЧЕРН']],
 ['grey','Серый','#a3a3a0',['GREY','GRAY','GRAPHITE','ASH','STEEL','SILVER','STONE','MELANGE','SMOKE'],['СЕР','СЕРЕБРИСТ','ГРАФИТОВ']],
 ['white','Белый и молочный','#f3efe6',['WHITE','CREAM','MILK','IVORY','CLOUD'],['БЕЛ','МОЛОЧН']],
 ['beige','Бежевый','#d6c2a3',['BEIGE','SAND','TAUPE','CARAMEL','LATTE','NUDE'],['БЕЖЕВ','ПЕСОЧН']],
 ['brown','Коричневый','#6a4a39',['CHOCOLATE','CHOCO','CACAO','COCOA','MOCHA','BROWN','COFFEE'],['КОРИЧНЕВ','ШОКОЛАДН']],
 ['pink','Розовый и красный','#d48a9b',['PINK','ROSE','RED','WINE','MULBERRY','BERRY','CHERRY','BORDO','BURGUNDY'],['РОЗОВ','КРАСН','БОРДОВ','БОРДО']],
 ['blue','Синий','#2e4775',['BLUE','NAVY','OCEAN','DENIM','INDIGO'],['СИН','ГОЛУБ']],
 ['green','Зелёный','#7b8656',['GREEN','MOSS','FISTACHIO','PISTACHIO','OLIVE','KHAKI','CAMO','MINT'],['ЗЕЛЕН','ХАКИ','ОЛИВКОВ']],
 ['print','Принт и полоска','repeating-linear-gradient(45deg,#1c1c1c 0 3px,#ece9e2 3px 6px)',['STRIPE','STRIPES','CHECK','PRINT','LEOPARD'],['КЛЕТК','ПОЛОСК','ПРИНТ']]
];
const SHADE=['LIGHT','DARK','DEEP','PALE'];
const RU_END=/^(|ЫЙ|АЯ|ОЕ|ЫЕ|ИЙ|ЯЯ|ЕЕ|ИЕ|ОЙ|ОГО|ЫХ|У|А|ОМ|И)$/;
const tokens=t=>String(t||'').toUpperCase().replace(/Ё/g,'Е').split(/[^A-ZА-Я0-9]+/).filter(Boolean);
const famOf=w=>{for(const c of COLORS){if(c[3].includes(w))return c[0];for(const r of c[4])if(w.startsWith(r)&&RU_END.test(w.slice(r.length)))return c[0]}return null};
const colorsOf=t=>[...new Set(tokens(t).map(famOf).filter(Boolean))];
const modelKey=t=>tokens(t).filter(w=>!famOf(w)&&!SHADE.includes(w)).join(' ');
const colorName=t=>{const w=String(t||'').split(/\s+/).filter(x=>{const u=tokens(x)[0];return u&&(famOf(u)||SHADE.includes(u))});return w.join(' ')};

/* --- общая выезжающая панель и связь с менеджером --- */
function panel(title,html){const t=$('#panelT'),b=$('#panelB');if(!t||!b)return;t.textContent=title;b.innerHTML=html;openD('panel')}
function contactsHtml(text){const t=encodeURIComponent(text);return (SG.wa?`<a class="btn btn--dark" href="https://wa.me/${esc(SG.wa)}?text=${t}" target="_blank" rel="noopener">Написать в WhatsApp</a>`:'')+(SG.tg?`<a class="btn" href="${esc(SG.tg)}" target="_blank" rel="noopener">Написать в Telegram</a>`:'')+`<button class="btn" type="button" data-copy="${esc(text)}">Скопировать текст</button>`}
document.addEventListener('click',e=>{const c=e.target.closest('[data-copy]');if(!c)return;const done=()=>toast('Текст скопирован — вставьте его в чат');if(navigator.clipboard)navigator.clipboard.writeText(c.dataset.copy).then(done,()=>toast('Не получилось скопировать'));});

/* --- избранное (хранится в браузере) --- */
const FAV={get(){try{const a=JSON.parse(ls.get('sg_fav')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}},set(a){ls.set('sg_fav',JSON.stringify(a.slice(0,60)));favSync()}};
function favData(el){
  const c=el.closest('.card');
  if(c){const im=$('.card__img img',c);return{id:c.dataset.id,u:c.getAttribute('href'),t:(($('.card__t',c)||{}).textContent||'').trim(),i:im?(im.currentSrc||im.src):'',p:+c.dataset.p||0,o:+c.dataset.o||0,v:c.dataset.single||''}}
  const pd=$('#pdp');if(!pd)return null;let pj={};try{pj=JSON.parse($('#pjson').textContent)}catch(e){}
  const im=$('#gal img'),vs=(pj.variants||[]);
  return{id:pd.dataset.id,u:location.pathname,t:pj.title||(($('h1')||{}).textContent||''),i:im?(im.currentSrc||im.src):'',p:+pd.dataset.p||0,o:+pd.dataset.o||0,v:vs.length===1&&vs[0].available!==false?String(vs[0].id):''};
}
function renderFav(){
  const b=$('#favBody');if(!b)return;const a=FAV.get();
  if(!a.length){b.innerHTML=`<div class="fav-empty">${HEART}<p>Здесь будут вещи, которые вам понравились</p><small>Нажмите на сердечко у товара</small><a class="btn" href="/collection/new-collection">Смотреть новинки</a></div>`;return}
  b.innerHTML=a.map(x=>`<div class="line fav-line"><a href="${esc(x.u)}"><img src="${esc(x.i)}" alt="" loading="lazy"></a><div><a class="t" href="${esc(x.u)}">${esc(x.t)}</a><div style="margin-top:6px">${x.o>x.p?`<span class="price sale"><s>${rub(x.o)}</s><b>${rub(x.p)}</b></span>`:`<span class="price">${rub(x.p)}</span>`}</div><div class="fav-act">${x.v?`<button class="btn btn--dark" type="button" data-fadd="${esc(x.v)}">В корзину</button>`:`<a class="btn btn--dark" href="${esc(x.u)}">Выбрать размер</a>`}<button class="rm" type="button" data-frm="${esc(x.id)}">Удалить</button></div></div></div>`).join('');
}
function favSync(){
  const a=FAV.get(),ids=new Set(a.map(x=>String(x.id))),pid=($('#pdp')||{dataset:{}}).dataset.id;
  $$('[data-fav]').forEach(b=>{const c=b.closest('.card');const on=ids.has(String(c?c.dataset.id:pid));b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Убрать из избранного':'В избранное')});
  const n=a.length;[$('#favCnt'),$('#favCnt2')].forEach(e=>e&&(e.textContent=n||''));const fn=$('#favN');fn&&(fn.textContent=n?'· '+n:'');
  renderFav();
}
document.addEventListener('click',e=>{
  const f=e.target.closest('[data-fav]');
  if(f){e.preventDefault();e.stopPropagation();const d=favData(f);if(!d||!d.id)return;let a=FAV.get();const was=a.some(x=>String(x.id)===String(d.id));
    a=was?a.filter(x=>String(x.id)!==String(d.id)):[d,...a];FAV.set(a);
    if(!was){f.animate&&f.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:450,easing:'cubic-bezier(.2,.7,.1,1)'});toast(`${d.i?`<img src="${esc(d.i)}" alt="">`:''}<div><div class="u" style="font-size:10px;opacity:.7">В избранном</div>${esc(d.t)}</div><button class="u" style="color:#fff;border-bottom:1px solid #fff" data-open-fav>Открыть</button>`,2800)}
    return}
  if(e.target.closest('[data-open-fav],#openFav,#menuFav')){e.preventDefault();e.stopPropagation();openD('fav');return}
  const fr=e.target.closest('[data-frm]');if(fr){e.preventDefault();FAV.set(FAV.get().filter(x=>String(x.id)!==fr.dataset.frm));return}
  const fa=e.target.closest('[data-fadd]');if(fa){e.preventDefault();addToCart(fa.dataset.fadd,$('img',fa.closest('.fav-line')),fa);return}
},true);
addEventListener('storage',e=>{if(e.key==='sg_fav')favSync()});
addEventListener('pageshow',favSync);
favSync();

/* --- видео на главном баннере (ссылки из настроек темы) --- */
(()=>{const v=$('.hero__v');if(!v||reduce||(navigator.connection&&navigator.connection.saveData))return;
  const src=innerWidth>=900?(v.dataset.d||v.dataset.m):v.dataset.m;if(!src)return;
  v.src=src;v.addEventListener('playing',()=>v.classList.add('is-on'),{once:true});const p=v.play&&v.play();p&&p.catch&&p.catch(()=>{});})();


/* --- блок «товар сезона»: видео грузится и играет только в зоне видимости --- */
(()=>{const v=$('.fe__v');if(!v)return;let ok=false;
  const pick=()=>{const h=v.dataset.hevc;if(h&&/probably|maybe/.test(v.canPlayType('video/mp4; codecs="hvc1"'))){v.addEventListener('error',()=>{if(v.getAttribute('src')===h)v.src=v.dataset.src},{once:true});return h}return v.dataset.src};
  const go=on=>{if(on){if(!ok){ok=true;v.src=pick()}const p=v.play&&v.play();p&&p.catch&&p.catch(()=>{})}else if(ok)v.pause()};
  if(reduce){v.src=pick();v.preload='metadata';return}
  const arm=()=>new IntersectionObserver(es=>es.forEach(e=>go(e.isIntersecting)),{rootMargin:'100px 0px'}).observe(v);document.readyState==='complete'?arm():addEventListener('load',arm,{once:true});
  v.addEventListener('playing',()=>v.classList.add('is-on'));
  /* «амбилайт»: фон блока подхватывает цвета видео (крошечный canvas 24×36, растянутый и размытый) */
  const cv=$('.fe__glow');if(!cv)return;const cx=cv.getContext('2d');let t=0,vis=false;
  const draw=src=>{try{cx.drawImage(src,0,0,24,36)}catch(e){}};
  if(v.poster){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{draw(im);cv.classList.add('is-on')};im.src=v.poster}
  new IntersectionObserver(es=>{vis=es[0].isIntersecting},{rootMargin:'50px'}).observe(cv);
  const loop=ts=>{if(vis&&!v.paused&&v.readyState>=2&&ts-t>140){t=ts;draw(v);cv.classList.add('is-on')}requestAnimationFrame(loop)};
  if(!reduce)requestAnimationFrame(loop);else v.addEventListener('loadeddata',()=>draw(v),{once:true});
})();

/* --- полный ролик со звуком (кнопка «Смотреть обзор») --- */
/* длинный ролик лежит в теме частями по 6 с (лимит файла InSales — 2 МБ); браузер склеивает их через MediaSource.
   Нет MediaSource (старые iPhone) — играем запасной цельный файл sg_feature_full.mp4 */
const mse=(v,urls,fb)=>{const MS=window.ManagedMediaSource||window.MediaSource,mime='video/mp4; codecs="avc1.640028,mp4a.40.2"';
  if(!MS||!MS.isTypeSupported||!MS.isTypeSupported(mime))return false;
  const ms=new MS();if(MS===window.ManagedMediaSource)v.disableRemotePlayback=true;
  const fail=()=>{v.src=fb;const p=v.play();p&&p.catch&&p.catch(()=>{})};
  ms.addEventListener('sourceopen',async()=>{try{const sb=ms.addSourceBuffer(mime);
    const app=buf=>new Promise((ok,no)=>{sb.addEventListener('updateend',ok,{once:true});sb.addEventListener('error',no,{once:true});sb.appendBuffer(buf)});
    const get=u=>fetch(u).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()});
    let next=get(urls[0]);
    for(let i=0;i<urls.length;i++){const buf=await next;if(i+1<urls.length)next=get(urls[i+1]);await app(buf)}
    if(ms.readyState==='open')ms.endOfStream()}catch(e){console.warn('video segments',e);fail()}},{once:true});
  v.src=URL.createObjectURL(ms);return true};
(()=>{const b=$('.fe__play');if(!b)return;
  const I={x:'<path d="M6 6l12 12M18 6 6 18"/>',on:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',off:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',play:'<path d="M8 5.5v13l11-6.5z"/>'};
  const fmt=t=>isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'';
  let d,v;
  const build=()=>{d=document.createElement('dialog');d.id='vmodal';d.className='vmodal';
    d.innerHTML=`<video playsinline preload="auto"></video>
      <div class="vm"><div class="vm__bar" role="slider" aria-label="Перемотка"><i></i></div>
        <button class="vm__b vm__x" type="button" aria-label="Закрыть"><svg viewBox="0 0 24 24">${I.x}</svg></button>
        <span class="vm__pp" aria-hidden="true"><svg viewBox="0 0 24 24">${I.play}</svg></span>
        <span class="vm__t"></span>
        <button class="vm__b vm__snd" type="button" aria-label="Звук"><svg viewBox="0 0 24 24">${I.on}</svg></button></div>`;
    document.body.appendChild(d);v=$('video',d);
    const bar=$('.vm__bar',d),fill=$('i',bar),tt=$('.vm__t',d),snd=$('.vm__snd',d);
    const close=()=>{v.pause();d.close()};
    $('.vm__x',d).onclick=close;
    d.addEventListener('close',()=>{v.pause();const f=$('iframe',d);f&&f.remove();d.classList.toggle('is-emb',false);document.documentElement.classList.toggle('no-scroll',false)});
    d.addEventListener('cancel',()=>v.pause());
    v.addEventListener('click',()=>{v.paused?v.play().catch(()=>{}):v.pause()});
    v.addEventListener('play',()=>d.classList.toggle('is-paused',false));v.addEventListener('pause',()=>d.classList.add('is-paused'));
    v.addEventListener('timeupdate',()=>{const du=v.duration;fill.style.transform=`scaleX(${isFinite(du)&&du?v.currentTime/du:0})`;tt.textContent=fmt(v.currentTime)+(isFinite(du)?' / '+fmt(du):'')});
    v.addEventListener('ended',()=>{v.currentTime=0;d.classList.add('is-paused')});
    const setSnd=()=>{$('svg',snd).innerHTML=v.muted?I.off:I.on;snd.setAttribute('aria-pressed',!v.muted)};
    snd.onclick=()=>{v.muted=!v.muted;setSnd()};v.addEventListener('volumechange',setSnd);
    const seek=e=>{const r=bar.getBoundingClientRect(),k=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));if(isFinite(v.duration))v.currentTime=k*v.duration};
    bar.addEventListener('pointerdown',e=>{bar.setPointerCapture(e.pointerId);seek(e);const mv=ev=>seek(ev),up=()=>{bar.removeEventListener('pointermove',mv)};bar.addEventListener('pointermove',mv);bar.addEventListener('pointerup',up,{once:true})});
  };
  b.addEventListener('click',()=>{if(!d)build();
    const u=b.dataset.src,yt=u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/),vk=u.match(/video(-?\d+)_(\d+)/),rt=u.match(/rutube\.ru\/(?:video|shorts)\/([\w]+)/);
    let ifr=$('iframe',d);ifr&&ifr.remove();
    const emb=yt?`https://www.youtube.com/embed/${yt[1]}?autoplay=1&playsinline=1&rel=0`:vk?`https://vk.com/video_ext.php?oid=${vk[1]}&id=${vk[2]}&autoplay=1`:rt?`https://rutube.ru/play/embed/${rt[1]}?autoplay=1`:'';
    d.classList.toggle('is-emb',!!emb);
    if(emb){v.hidden=true;d.insertAdjacentHTML('afterbegin',`<iframe src="${esc(emb)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="Видео"></iframe>`)}
    else{v.hidden=false;if(!v.dataset.ld){v.dataset.ld=1;if(b.dataset.poster)v.poster=b.dataset.poster;if(!(b.dataset.segs&&mse(v,JSON.parse(b.dataset.segs),u)))v.src=u}}
    d.showModal?d.showModal():d.setAttribute('open','');document.documentElement.classList.add('no-scroll');
    if(!emb){v.muted=false;const p=v.play();p&&p.catch&&p.catch(()=>{v.muted=true;v.play().catch(()=>{})})}})})();

/* --- «Оплата частями»: вкладки, даты платежей, окно «Как это работает» --- */
(()=>{const w=$('#pay4');if(!w)return;
  const tabs=$$('.pay4__tabs button',w);tabs.forEach(b=>b.addEventListener('click',()=>{tabs.forEach(x=>{x.classList.toggle('is-on',x===b);x.setAttribute('aria-selected',x===b)});$$('.pay4__p',w).forEach(p=>p.hidden=p.dataset.p!==b.dataset.t)}));
  const now=new Date();const dt=d=>new Date(now.getTime()+d*864e5).toLocaleDateString('ru-RU',{day:'numeric',month:'short'}).replace('.','');
  $$('.p4__s span[data-d]',w).forEach(sp=>{const d=+sp.dataset.d;if(d)sp.textContent=dt(d)});
  const part=($('.p4__h b',w)||{}).textContent||'';const amt=part.split('×')[0].trim();
  const ic={cart:'<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',tap:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18.5h4M9 9l2 2 4-4"/>',cal:'<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13.5h2M14 13.5h2M8 16.5h2"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9"/>',card:'<rect x="2.5" y="5.5" width="19" height="13" rx="1.5"/><path d="M2.5 9.5h19M6 15h4"/>'};
  const step=(i,t,d)=>`<li><svg viewBox="0 0 24 24" aria-hidden="true">${ic[i]}</svg><b>${t}</b><span>${d}</span></li>`;
  const C={split:{eye:'Яндекс Сплит',h:'Оплата частями без переплат',lead:`${amt} сегодня, остальное — по графику раз в 2 недели.`,
      steps:[step('cart','Соберите заказ','Добавьте товары в корзину'),step('tap','Выберите Сплит','При оформлении — «Яндекс Пэй и Сплит»'),step('cal','Выберите срок','2 месяца без переплат или до 24 месяцев'),step('ok','Покупка ваша','Платежи спишутся автоматически')],
      terms:true,note:'Сплит предоставляет Яндекс. Срок и итоговая сумма — в форме Сплита при оплате; на 2 месяца — без процентов и комиссий.'},
    dol:{eye:'Долями',h:'4 платежа за 6 недель',lead:`${amt} сегодня, остальные три части — автоматически каждые 2 недели.`,
      steps:[step('cart','Соберите заказ','Добавьте товары в корзину'),step('tap','Выберите «Долями»','На шаге оплаты при оформлении заказа'),step('card','Оплатите 25%','Картой любого банка, без анкет'),step('ok','Остальное — по графику','Без процентов и переплат')],
      terms:false,note:'Сервис «Долями» от Т‑Банка. Если вернёте товар — деньги вернутся на карту, а будущие платежи отменятся.'}};
  let d,mounted=false;
  const open=(k,toTerms)=>{const c=C[k];
    if(!d){d=document.createElement('dialog');d.className='psheet';document.body.appendChild(d);
      d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.psheet__x'))d.close()});d.addEventListener('close',()=>document.documentElement.classList.remove('no-scroll'))}
    d.innerHTML=`<div class="psheet__in"><button class="psheet__x" type="button" aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <p class="u">${c.eye}</p><h3>${c.h}</h3><p class="psheet__lead">${c.lead}</p>
      ${$('.pay4__p:not([hidden]) .p4__s',w)?$('.pay4__p[data-p="'+k+'"] .p4__s',w).outerHTML:''}
      <p class="psheet__t">Как это работает</p><ol class="psheet__steps">${c.steps.join('')}</ol>
      ${c.terms?'<div class="psheet__terms" id="psTerms"><p class="psheet__t">Другие сроки — до 24 месяцев</p><div class="psheet__ya"><div class="ya-split"></div><p class="psheet__load">Загружаем калькулятор Сплита…</p></div></div>':''}
      <p class="psheet__note">${c.note}</p></div>`;
    d.showModal?d.showModal():d.setAttribute('open','');document.documentElement.classList.add('no-scroll');
    if(c.terms&&window.SG_YA_MOUNT){const el=$('.ya-split',d),ld=$('.psheet__load',d);
      window.SG_YA_MOUNT(el,ok=>{ld&&(ld.textContent=ok?'':'Калькулятор сроков откроется при оплате — выберите «Яндекс Пэй и Сплит».');if(ok)ld&&ld.remove()})}
    if(toTerms){const t=$('#psTerms',d);t&&setTimeout(()=>t.scrollIntoView({behavior:'smooth',block:'start'}),350)}
  };
  $$('[data-sheet]',w).forEach(b=>b.addEventListener('click',()=>open(b.dataset.sheet,b.hasAttribute('data-terms'))));
})();

/* --- карточка товара: цвета, таблица размеров, «сообщить о поступлении», видео --- */
if(pdp){
  let pj={};try{pj=JSON.parse($('#pjson').textContent)}catch(e){}
  const add=$('#add'), vidIn=$('#vid'), url=location.origin+location.pathname;
  const selChip=()=>$('#sizes .chip.is-on');
  const notify=()=>{const ch=selChip(),sz=ch&&ch.dataset.av==='0'||ch&&!pj.available?ch.textContent.trim():'';
    const text=`Здравствуйте! Сообщите, пожалуйста, когда «${pj.title||''}»${sz&&sz!=='ONESIZE'?`, размер ${sz},`:''} снова появится в наличии. ${url}`;
    panel('Сообщить о поступлении',`<p class="pn-lead">Напишите нам — менеджер сообщит, как только вещь вернётся. Сообщение уже готово:</p><blockquote class="pn-q">${esc(text)}</blockquote><div class="pn-btns">${contactsHtml(text)}</div>`)};
  window.SGnotify=notify;
  const sg=$('#sizeGuide');
  sg&&sg.addEventListener('click',()=>{const t=$('#sizeTpl');panel('Таблица размеров',t?t.innerHTML:'');const c=$('#panelB [data-contacts]');c&&(c.innerHTML=contactsHtml(`Здравствуйте! Помогите, пожалуйста, подобрать размер: «${pj.title||''}» ${url}`))});
  /* другие цвета этой модели */
  (async()=>{const sw=$('#swatches');if(!sw||!pj.title)return;const key=modelKey(pj.title);if(key.split(' ').length<2||!colorsOf(pj.title).length)return;
    try{const r=await fetch('/search.json?q='+encodeURIComponent(key),{credentials:'same-origin',headers:{Accept:'application/json'}});if(!r.ok)return;let a=await r.json();a=Array.isArray(a)?a:(a.products||[]);
      const sib=a.filter(p=>p&&p.title&&modelKey(p.title)===key&&colorsOf(p.title).length);if(!sib.some(p=>p.id===pj.id))sib.unshift(pj);if(sib.length<2)return;
      sw.innerHTML=`<div class="opt"><span class="u">Цвет <em>${esc(colorName(pj.title))}</em></span><span class="opt__n">${sib.length} ${plural(sib.length,'цвет','цвета','цветов')}</span></div><div class="sw">${sib.slice(0,14).map(p=>{const im=(p.images&&p.images[0])||p.first_image||{};const cur=p.id===pj.id;const nm=colorName(p.title)||p.title;return `<a href="${esc(p.url)}" class="sw__i${cur?' is-on':''}${p.available===false?' is-out':''}" title="${esc(nm)}" aria-label="${esc(nm)}"${cur?' aria-current="true"':''}><img src="${esc(im.medium_url||im.large_url||im.compact_url||'')}" alt="" loading="lazy"></a>`}).join('')}</div>`;
      sw.hidden=false;dispatchEvent(new Event('resize'))}catch(e){}})();
  /* видео товара (если добавлены ссылки в карточке товара) */
  /* «живое фото»: третья плитка галереи по кругу перелистывает фото товара (как стоп-моушн), играет только в зоне видимости */
  (()=>{const g=$('#gal');if(!g||reduce)return;const figs=[...g.children].filter(f=>f.tagName==='FIGURE'&&$('img',f));if(figs.length<3)return;
    const f=document.createElement('figure');f.className='gal__live';f.setAttribute('aria-hidden','true');
    figs.forEach((x,i)=>{const im=$('img',x).cloneNode();im.removeAttribute('fetchpriority');im.loading='lazy';im.alt='';if(i===1)im.className='is-on';f.appendChild(im)});
    f.insertAdjacentHTML('beforeend','<span class="gal__live-tag"><i></i>Live</span>');
    g.insertBefore(f,g.children[2]||null);const d=$('.gal__dots');d&&d.appendChild(document.createElement('i'));
    const ims=$$('img',f);let k=1,tm=0;
    const tick=()=>{ims[k].classList.toggle('is-on',false);k=(k+1)%ims.length;ims[k].classList.add('is-on')};
    new IntersectionObserver(es=>{const on=es[0].isIntersecting;if(on&&!tm){ims.forEach(i=>i.loading='eager');tm=setInterval(tick,700)}else if(!on&&tm){clearInterval(tm);tm=0}},{threshold:.3}).observe(f)})();
}

/* --- NEW: вкладки по типу вещи (по первому слову названия) --- */
(()=>{const w=$('#nTypes'),g=$('#srvList .grid');if(!w||!g)return;const cards=$$('.card',g);
  const typeOf=c=>{const t=(($('.card__t',c)||{}).textContent||'').trim().split(/\s+/)[0].replace(/[,.]/g,'');return t?t[0].toUpperCase()+t.slice(1).toLowerCase():''};
  const PL={'Куртка':'Куртки','Толстовка':'Толстовки','Худи':'Худи','Брюки':'Брюки','Брюки-палаццо':'Брюки','Жилет':'Жилеты','Рубашка':'Рубашки','Футболка':'Футболки','Юбка':'Юбки','Платье':'Платья','Топ':'Топы','Свитшот':'Свитшоты','Лонгслив':'Лонгсливы','Шорты':'Шорты','Боди':'Боди','Пиджак':'Пиджаки','Костюм':'Костюмы','Кардиган':'Кардиганы','Шапка':'Шапки','Сумка':'Сумки','Шарф':'Шарфы','Жакет':'Жакеты','Бомбер':'Бомберы','Пуховик':'Пуховики','Свитер':'Свитеры','Джемпер':'Джемперы','Лосины':'Лосины','Леггинсы':'Леггинсы','Купальник':'Купальники'};
  const grp=c=>{const t=typeOf(c);return PL[t]||(t?t:'Другое')};
  const cnt={};cards.forEach(c=>{const k=grp(c);c.dataset.ty=k;cnt[k]=(cnt[k]||0)+1});
  const keys=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);if(keys.length<2)return;
  w.innerHTML=`<button type="button" class="chip is-on" data-ty="">Все <small>${cards.length}</small></button>`+keys.map(k=>`<button type="button" class="chip" data-ty="${esc(k)}">${esc(k)} <small>${cnt[k]}</small></button>`).join('');w.hidden=false;
  w.addEventListener('click',e=>{const b=e.target.closest('[data-ty]');if(!b)return;const k=b.dataset.ty;$$('.chip',w).forEach(x=>x.classList.toggle('is-on',x===b));
    cards.forEach(c=>{c.hidden=!!k&&c.dataset.ty!==k});const cc=$('#cCount');cc&&(cc.textContent=k?nGoods(cnt[k]):cards.length+' последних новинок');
    w.scrollTo({left:b.offsetLeft-(w.clientWidth-b.offsetWidth)/2,behavior:'smooth'})});
})();

/* --- «Покупателям»: иконки в карточках, появление блоков, счётчики, активная вкладка --- */
(()=>{const body=$('.pg-x');const nav=$('.pg-nav');
  if(nav){const on=$('a.is-on',nav);const fit=()=>{if(on&&innerWidth<900)nav.scrollLeft=on.offsetLeft-(nav.clientWidth-on.offsetWidth)/2};fit();addEventListener('load',fit,{once:true})}
  if(!body)return;
  const I={truck:'<path d="M2 7h12v9H2zM14 10h4l4 4v2h-8"/><circle cx="6" cy="18" r="1.8"/><circle cx="18" cy="18" r="1.8"/>',
    card:'<rect x="2.5" y="5.5" width="19" height="13" rx="1.5"/><path d="M2.5 9.5h19M6 15h4"/>',
    split:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4M12 12H3"/>',
    store:'<path d="M3 9l1.5-5h15L21 9M3 9h18v11H3zM3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5"/>',
    box:'<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9M7.5 5.2l9 4.6"/>',
    star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    bag:'<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    mail:'<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="M3.5 6l8.5 7 8.5-7"/>',
    gift:'<rect x="3.5" y="9" width="17" height="11"/><path d="M2.5 6h19v3h-19zM12 6v14M12 6c-2-3-6-3.5-6-1.5S10 6 12 6c2 0 6 .5 6-1.5S14 3 12 6"/>',
    leaf:'<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15M5 19l8-8"/>',
    needle:'<path d="M19 3L6 16l-1.5 4.5L9 19 22 6zM16 6l2 2M4 21c3-3 6 0 9-3"/>',
    spark:'<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
    palette:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    square:'<rect x="4" y="4" width="16" height="16"/>',
    drop:'<path d="M3 8h18l-2 12H5zM3 8c3-2 5 2 9 0s6 2 9 0"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    iron:'<path d="M3 17h18c0-5-3-9-9-9H8M3 17l2-6h8"/><circle cx="10" cy="13.5" r=".6"/><circle cx="14" cy="13.5" r=".6"/>',
    spin:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5"/>',
    hanger:'<path d="M12 7a2 2 0 1 1 2 2c-1 0-2 .8-2 1.8V11L3 17h18l-9-6"/>',
    thread:'<path d="M4 7c4-4 12-4 16 0M4 12c4-4 12-4 16 0M4 17c4-4 12-4 16 0"/>',
    pin:'<path d="M12 21s-7-7-7-12a7 7 0 0 1 14 0c0 5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    ret:'<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/>',
    chat:'<path d="M4 5h16v11H9l-5 4z"/>',
    doc:'<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>',
    shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'};
  const MAP=[[/бесплатн|доставк|транспорт/,'truck'],[/самовывоз|розничн|магазин(?!е)|store|оттепел|индустри/,'store'],[/банковск|оплат/,'card'],[/долями|сплит/,'split'],[/cdek|сдэк|почта/,'box'],
    [/gray|gold|platinum/,'star'],[/интернет/,'bag'],[/электронн/,'mail'],[/физическ|подар|сертифик/,'gift'],[/натуральн/,'leaf'],[/производств|ремонт/,'needle'],[/качеств/,'spark'],[/оттенк/,'palette'],
    [/минималист/,'square'],[/стирк/,'drop'],[/сушк/,'sun'],[/глажен/,'iron'],[/отжим/,'spin'],[/хранен/,'hanger'],[/трикотаж|начес|меланж/,'thread'],[/адрес|мира|вейнбаума/,'pin'],
    [/возврат|обмен/,'ret'],[/связат|контакт/,'chat'],[/гаранти/,'shield'],[/услови|договор|оферт/,'doc']];
  $$('.pg-card',body).forEach(c=>{const h=$('h3',c);if(!h||$('.pg-ic',c))return;const t=h.textContent.toLowerCase();const m=MAP.find(([r])=>r.test(t));if(!m)return;
    c.insertAdjacentHTML('afterbegin',`<svg class="pg-ic" viewBox="0 0 24 24" aria-hidden="true">${I[m[1]]}</svg>`);c.classList.add('has-ic')});
  if(reduce)return;
  const items=$$('.pg-x>*,.pg-x .pg-card,.pg-x .pg-steps>li,.pg-x .pg-dl>div,.pg-x .pg-faq,.pg-x .pg-gift,.pg-x .pg-duo>a,.pg-x .pg-list>li,.pg-x .lc',body.parentNode).filter((x,i,a)=>a.indexOf(x)===i);
  items.forEach(x=>{x.classList.add('pgr');const sib=[...x.parentNode.children].filter(y=>y.classList.contains('pgr')||y===x);const k=Math.min(6,Math.max(0,sib.indexOf(x)));if(x.parentNode!==body)x.style.transitionDelay=(k*70)+'ms'});
  const count=el=>{const m=el.textContent.match(/^(\D*)(\d(?:[\d\s ]*\d)?)(\D*)$/);if(!m)return;const n=+m[2].replace(/\D/g,'');if(!n||n>1e6)return;const fmt=v=>String(v).replace(/\B(?=(\d{3})+(?!\d))/g,' ');const t0=performance.now(),d=900;
    const f=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=m[1]+fmt(Math.round(n*e))+m[3];if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  const ob=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const x=e.target;x.classList.add('in');ob.unobserve(x);$$('.pg-card__k',x).forEach(k=>{if(!k.dataset.c){k.dataset.c=1;count(k)}})}),{rootMargin:'0px 0px -6% 0px'});
  items.forEach(x=>ob.observe(x));
})();

/* --- карты SOHO BONUS: лёгкий 3D-наклон за курсором --- */
(()=>{const cs=$$('.lc__card');if(!cs.length||reduce||!matchMedia('(hover:hover)').matches)return;
  cs.forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`rotateY(${x*14}deg) rotateX(${-y*12}deg) translateY(-4px)`});
    c.addEventListener('pointerleave',()=>{c.style.transform=''})})})();
/* --- фильтры каталога --- */
const fBtn=$('#openFilters');let CJ=null;try{CJ=JSON.parse(($('#sgColl')||{}).textContent||'null')}catch(e){}
if(fBtn&&CJ){
  let IDX=null,loading=null,res=[],shown=0;
  const blank=()=>({c:[],s:[],pmin:'',pmax:'',sale:false,o:''});
  const clone=s=>({c:[...s.c],s:[...s.s],pmin:s.pmin,pmax:s.pmax,sale:s.sale,o:s.o});
  const SORTS=[['','Рекомендуем'],['new','Сначала новые'],['price','Цена ↑'],['-price','Цена ↓']];
  const sortSel=$('#sort'),SRV={'price':'price','descending_price':'-price','descending_age':'new'},SRVR={'price':'price','-price':'descending_price','new':'descending_age'};
  const srvO=SRV[sortSel&&sortSel.value]||'';
  const st=blank();st.o=srvO;let dr=clone(st);
  const cCount=$('#cCount'),origCount=cCount?cCount.textContent:'';
  const SZ=['XXS','XS','XS-S','S','S-M','M','M-L','L','L-XL','XL','XXL','ONESIZE'];
  const szSort=(a,b)=>{const x=SZ.indexOf(a.toUpperCase()),y=SZ.indexOf(b.toUpperCase());return (x<0?99:x)-(y<0?99:y)||a.localeCompare(b,'ru',{numeric:true})};
  const page=n=>fetch(CJ.url+(CJ.url.indexOf('?')<0?'?':'&')+'price_min=0&page='+n,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}).then(h=>{const m=h.match(/<script type="application\/json" id="sgIdx">([\s\S]*?)<\/script>/);if(!m)throw new Error('no index');return JSON.parse(m[1])});
  function load(){return loading||(loading=Promise.all(Array.from({length:Math.max(1,Math.min(20,Math.ceil((CJ.n||1)/100)))},(_,i)=>page(i+1))).then(parts=>{const seen=new Set();IDX=[].concat(...parts).filter(p=>!seen.has(p.i)&&seen.add(p.i));if(CJ.cap)IDX=IDX.slice(0,CJ.cap);IDX.forEach((p,k)=>{p.k=k;p.cs=p.g?[]:colorsOf(p.t)});return IDX}).catch(e=>{loading=null;throw e}))}
  const match=(p,s,skip)=>{
    if(skip!=='c'&&s.c.length&&!s.c.some(c=>p.cs.includes(c)))return false;
    if(skip!=='s'&&s.s.length&&!p.v.some(v=>v[2]&&s.s.includes(v[1])))return false;
    const lo=+s.pmin||0,hi=+s.pmax||0;if(lo&&p.p<lo)return false;if(hi&&p.p>hi)return false;
    if(s.sale&&!(p.o>p.p))return false;return true};
  const nAct=s=>s.c.length+s.s.length+(s.pmin||s.pmax?1:0)+(s.sale?1:0);
  const sorted=(a,o)=>{a=a.slice();if(o==='price')a.sort((x,y)=>x.p-y.p||x.k-y.k);else if(o==='-price')a.sort((x,y)=>y.p-x.p||x.k-y.k);else if(o==='new')a.sort((x,y)=>y.i-x.i);else a.sort((x,y)=>x.k-y.k);return a};
  const presets=(lo,hi)=>[[0,5000,'до 5 000'],[5000,10000,'5 000 – 10 000'],[10000,0,'от 10 000']].filter(([a,b])=>(b===0?hi>a:lo<b)&&(a===0||hi>a)).map(([a,b,l])=>`<button type="button" class="chip${String(dr.pmin)===(a?String(a):'')&&String(dr.pmax)===(b?String(b):'')?' is-on':''}" data-fpr="${a}-${b}">${l}</button>`).join('');
  function updApply(){const b=$('#fApply');if(!b)return;if(!IDX){b.textContent='Показать';return}const n=IDX.filter(p=>match(p,dr)).length;b.textContent=n?'Показать '+nGoods(n):'Ничего не найдено';b.disabled=!n}
  function renderF(){
    const b=$('#fBody');if(!b)return;if(!IDX){b.innerHTML='<div class="empty">Загружаем товары…</div>';updApply();return}
    const colBase=IDX.filter(p=>match(p,dr,'c')),szBase=IDX.filter(p=>match(p,dr,'s'));
    const cols=COLORS.map(c=>[c,colBase.filter(p=>p.cs.includes(c[0])).length]).filter(([c,n])=>n||dr.c.includes(c[0]));
    const sizes=[...new Set(IDX.flatMap(p=>p.v.map(v=>v[1])))].filter(Boolean).sort(szSort);
    const szN=s=>szBase.filter(p=>p.v.some(v=>v[2]&&v[1]===s)).length;
    const pr=IDX.map(p=>p.p).filter(Boolean),lo=Math.min(...pr),hi=Math.max(...pr);
    b.innerHTML=`<section class="fs"><h5>Сортировка</h5><div class="fs__chips">${SORTS.map(([v,l])=>`<button type="button" class="chip${dr.o===v?' is-on':''}" data-fo="${v}">${l}</button>`).join('')}</div></section>`
    +(cols.length?`<section class="fs"><h5>Цвет</h5><div class="fs__cols">${cols.map(([c,n])=>`<button type="button" class="fcol${dr.c.includes(c[0])?' is-on':''}" data-fc="${c[0]}"${n||dr.c.includes(c[0])?'':' disabled'}><i style="background:${c[2]}"></i><span>${c[1]}</span><small>${n}</small></button>`).join('')}</div></section>`:'')
    +(sizes.length>1?`<section class="fs"><h5>Размер <small>в наличии</small></h5><div class="fs__chips">${sizes.map(s=>{const n=szN(s),on=dr.s.includes(s);return `<button type="button" class="chip${on?' is-on':''}" data-fs="${esc(s)}"${n||on?'':' disabled'}>${esc(s)}</button>`}).join('')}</div></section>`:'')
    +(pr.length&&hi>lo?`<section class="fs"><h5>Цена, ₽</h5><div class="fs__price"><label><span>от</span><input inputmode="numeric" data-fp="pmin" placeholder="${lo}" value="${esc(dr.pmin)}"></label><i></i><label><span>до</span><input inputmode="numeric" data-fp="pmax" placeholder="${hi}" value="${esc(dr.pmax)}"></label></div><div class="fs__chips" style="margin-top:12px">${presets(lo,hi)}</div></section>`:'')
    +(IDX.some(p=>p.o>p.p)?`<section class="fs"><label class="ftog"><input type="checkbox" data-fsale${dr.sale?' checked':''}><span></span>Только со скидкой</label></section>`:'');
    updApply()}
  const fb=$('#fBody');
  fb&&fb.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.disabled)return;
    const tg=(arr,v)=>arr.includes(v)?arr.filter(x=>x!==v):[...arr,v];
    if(t.dataset.fo!=null)dr.o=t.dataset.fo;
    else if(t.dataset.fc)dr.c=tg(dr.c,t.dataset.fc);
    else if(t.dataset.fs)dr.s=tg(dr.s,t.dataset.fs);
    else if(t.dataset.fpr){const[a,b]=t.dataset.fpr.split('-'),A=+a?a:'',B=+b?b:'';if(String(dr.pmin)===A&&String(dr.pmax)===B){dr.pmin='';dr.pmax=''}else{dr.pmin=A;dr.pmax=B}}
    else return;renderF()});
  fb&&fb.addEventListener('input',e=>{const t=e.target;if(t.dataset.fp){t.value=t.value.replace(/\D/g,'');dr[t.dataset.fp]=t.value;$$('[data-fpr]',fb).forEach(x=>x.classList.remove('is-on'));updApply()}});
  fb&&fb.addEventListener('change',e=>{if(e.target.matches('[data-fsale]')){dr.sale=e.target.checked;renderF()}});
  const openF=()=>{dr=clone(st);openD('filters');renderF();load().then(renderF).catch(()=>{const b=$('#fBody');b&&(b.innerHTML='<div class="empty">Не получилось загрузить фильтры. Обновите страницу.</div>')})};
  fBtn.addEventListener('click',openF);
  ['pointerenter','touchstart','focus'].forEach(ev=>fBtn.addEventListener(ev,()=>{load().catch(()=>{})},{once:true,passive:true}));
  const fr=$('#fReset');fr&&fr.addEventListener('click',()=>{dr=blank();renderF()});
  const fa=$('#fApply');fa&&fa.addEventListener('click',()=>{Object.assign(st,clone(dr));closeAll();apply()});
  const label=k=>{const[t,v]=k.split(':');if(t==='c'){const c=COLORS.find(x=>x[0]===v);return c?c[1]:v}if(t==='s')return 'Размер '+v;if(t==='p')return (st.pmin?'от '+rub(st.pmin):'')+(st.pmin&&st.pmax?' ':'')+(st.pmax?'до '+rub(st.pmax):'');if(t==='sale')return 'Со скидкой';return k};
  function renderChips(){const w=$('#fActive');if(!w)return;const ks=[...st.c.map(c=>'c:'+c),...st.s.map(s=>'s:'+s),...(st.pmin||st.pmax?['p:']:[]),...(st.sale?['sale:']:[])];
    w.innerHTML=ks.length?ks.map(k=>`<button type="button" class="fchip" data-fx="${esc(k)}">${esc(label(k))}<span aria-hidden="true">×</span></button>`).join('')+'<button type="button" class="fchip fchip--all" data-fx="*">Сбросить всё</button>':'';w.classList.toggle('is-on',!!ks.length)}
  const fact=$('#fActive');fact&&fact.addEventListener('click',e=>{const b=e.target.closest('[data-fx]');if(!b)return;const[t,v]=b.dataset.fx.split(':');
    if(t==='*'){const o=st.o;Object.assign(st,blank());st.o=o}else if(t==='c')st.c=st.c.filter(x=>x!==v);else if(t==='s')st.s=st.s.filter(x=>x!==v);else if(t==='p'){st.pmin='';st.pmax=''}else if(t==='sale')st.sale=false;apply()});
  function writeHash(){const p=[];if(st.c.length)p.push('c='+st.c.join(','));if(st.s.length)p.push('s='+st.s.map(encodeURIComponent).join(','));if(st.pmin||st.pmax)p.push('p='+(st.pmin||'')+'-'+(st.pmax||''));if(st.sale)p.push('sale=1');if(st.o!==srvO)p.push('o='+(st.o||'rec'));
    history.replaceState(history.state,'',location.pathname+location.search+(p.length?'#f:'+p.join('&'):''))}
  function readHash(){const h=location.hash;if(h.indexOf('#f:')!==0)return false;h.slice(3).split('&').forEach(kv=>{const[k,v='']=kv.split('=');if(k==='c')st.c=v.split(',').filter(Boolean);if(k==='s')st.s=v.split(',').map(decodeURIComponent).filter(Boolean);if(k==='p'){const[a,b]=v.split('-');st.pmin=a||'';st.pmax=b||''}if(k==='sale')st.sale=true;if(k==='o')st.o=v==='rec'?'':v});return true}
  const fGrid=$('#fGrid'),fList=$('#fList'),srvList=$('#srvList'),fMore=$('#fMore');
  const cardHtml=p=>{const sale=p.o>p.p;const lq=p.g||!(p.p>0)?0:p.v.reduce((a,v)=>a+(v[2]&&v[3]>0?v[3]:0),0);const low=lq>0&&lq<3&&SG.low?`<span class="card__low"><i></i>${esc(SG.low[lq-1])}</span>`:'';const tag=sale?`<span class="card__tag sale">−${100-Math.ceil(p.p*100/p.o)}%</span>`:(CJ.isNew?'<span class="card__tag">New</span>':'');
    const img=(m,alt)=>m&&m[0]?`<img src="${esc(m[0])}" srcset="${esc(m[0])} 600w, ${esc(m[1]||m[0])} 900w" sizes="(min-width:900px) 25vw, 50vw"${m[2]?` data-fb="${esc(m[2])}"`:''} loading="lazy" decoding="async" alt="${esc(alt)}">`:'';
    const media=p.g?`<div class="gift"><div class="gift__card"><div style="display:flex;justify-content:space-between;align-items:start"><span class="logo"></span><small>Gift card</small></div><div class="gift__sum"><span>${rub(p.p)}</span><small>Электронный</small></div></div></div>`:img(p.m,p.t)+img(p.n,'');
    const add=p.a?`<button class="card__add" aria-label="Быстро добавить" data-quick>${ICON_PLUS}</button><div class="card__sizes"><p>Выберите размер</p><div>${p.v.map(v=>`<button class="chip"${v[2]?'':' disabled'} data-add="${v[0]}">${esc(v[1])}</button>`).join('')}</div></div>`:'';
    const price=sale?`<span class="price sale"><s>${rub(p.o)}</s><b>${rub(p.p)}</b></span>`:`<span class="price">${rub(p.p)}</span>`;
    return `<a class="card in" href="${esc(p.u)}" data-id="${p.i}" data-p="${p.p}" data-o="${p.o}"${p.v.length===1?` data-single="${p.v[0][0]}"`:''}><div class="card__img">${low}${tag}${media}<button class="card__fav" type="button" data-fav aria-label="В избранное">${HEART}</button>${add}</div><div class="card__meta"><span class="card__t">${esc(p.t)}</span>${price}</div></a>`};
  function draw(more){if(!fGrid)return;const from=more?shown:0;shown=Math.min(res.length,(more?shown:0)+24);
    if(!res.length){fGrid.innerHTML='<div class="empty-state f-empty"><p>По этим фильтрам ничего не нашлось</p><button class="btn" type="button" data-fx-reset>Сбросить фильтры</button></div>'}
    else{const h=res.slice(from,shown).map(cardHtml).join('');if(more)fGrid.insertAdjacentHTML('beforeend',h);else fGrid.innerHTML=h}
    fMore&&(fMore.parentNode.hidden=shown>=res.length);favSync()}
  fMore&&fMore.addEventListener('click',()=>draw(true));
  fGrid&&fGrid.addEventListener('click',e=>{if(e.target.closest('[data-fx-reset]')){Object.assign(st,blank());st.o=srvO;apply()}});
  fGrid&&bindCards(fGrid);
  function apply(){
    const n=nAct(st);fBtn.querySelector('#fCnt').textContent=n||'';fBtn.classList.toggle('is-on',!!n);renderChips();writeHash();
    if(sortSel){const v=SRVR[st.o]||'';if([...sortSel.options].some(o=>o.value===v))sortSel.value=v}
    if(!n&&st.o===srvO){srvList&&(srvList.hidden=false);fList&&(fList.hidden=true);cCount&&(cCount.textContent=origCount);return}
    cCount&&(cCount.textContent='Подбираем…');
    load().then(()=>{res=sorted(IDX.filter(p=>match(p,st)),st.o);srvList&&(srvList.hidden=true);fList&&(fList.hidden=false);cCount&&(cCount.textContent=nGoods(res.length));draw(false);
      const tb=$('.toolbar');if(tb&&tb.getBoundingClientRect().top<0)scrollTo({top:scrollY+tb.getBoundingClientRect().top-(hdr?hdr.offsetHeight:0),behavior:reduce?'auto':'smooth'})})
    .catch(()=>{cCount&&(cCount.textContent=origCount);toast('Не получилось применить фильтры. Обновите страницу')})}
  window.SGsort=sel=>{if(!nAct(st)){sel.form.submit();return}st.o=SRV[sel.value]||'';apply()};
  if(readHash())apply();
}

})();
/* плавное раскрытие/закрытие аккордеона (Описание, Состав и уход, …) */
(function(){
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click',function(e){
    var s=e.target.closest&&e.target.closest('.acc summary');if(!s||rm)return;
    var d=s.parentNode,b=d.querySelector(':scope > .body');if(!b||!b.animate)return;
    e.preventDefault();if(d._a)return;
    var E='cubic-bezier(.22,.8,.24,1)',EI='cubic-bezier(.4,0,.2,1)';b.style.overflow='hidden';
    /* липкая колонка товара (десктоп) пересчитывается каждый кадр */
    function track(){window.SGstick&&window.SGstick();if(d._a)requestAnimationFrame(track)}
    function done(){if(d._a){d._a.onfinish=d._a.oncancel=null;var a=d._a;d._a=null;a.cancel()}b.style.overflow='';window.SGstick&&window.SGstick()}
    /* высота и внутренние отступы анимируются вместе — без «хвоста» в конце */
    function box(){var c=getComputedStyle(b),pt=parseFloat(c.paddingTop)||0,pb=parseFloat(c.paddingBottom)||0;return{h:c.boxSizing==='border-box'?b.scrollHeight:b.scrollHeight-pt-pb,pt:pt+'px',pb:pb+'px'}}
    var Z={height:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0};
    if(!d.open){
      d.open=true;var x=box();
      d._a=b.animate([Z,{height:x.h+'px',paddingTop:x.pt,paddingBottom:x.pb,opacity:1}],{duration:Math.min(520,240+x.h*.4),easing:E,fill:'forwards'});
      d._a.onfinish=done;d._a.oncancel=done;requestAnimationFrame(track);
    }else{
      var y=box();d.classList.add('is-closing');
      d._a=b.animate([{height:y.h+'px',paddingTop:y.pt,paddingBottom:y.pb,opacity:1},Z],{duration:Math.min(380,200+y.h*.25),easing:EI,fill:'forwards'});
      d._a.onfinish=function(){d.open=false;d.classList.remove('is-closing');done()};d._a.oncancel=function(){d.classList.remove('is-closing');done()};requestAnimationFrame(track);
    }
  });
})();

/* Last chance: новые товары первыми (id растёт с датой создания) */
(()=>{const r=document.getElementById('slRail');if(!r)return;const ch=document.getElementById('slCh'),N=16;
const cs=[...r.children].map(c=>{const p=+c.dataset.p,o=+c.dataset.o,d=o>p?100-Math.ceil(p*100/o):0;return{c,d,g:Math.round(d/10)*10,low:c.querySelector('.card__low')?1:0,id:+c.dataset.id||0}});
cs.sort((a,b)=>b.g-a.g||b.low-a.low||b.d-a.d||b.id-a.id).forEach(x=>r.appendChild(x.c));
const mx=Math.max(0,...cs.map(x=>x.d)),m=document.getElementById('slMax');if(m&&mx)m.textContent='до −'+mx+'%';
const gr={};cs.forEach(x=>{gr[x.g]=(gr[x.g]||0)+1});const gs=Object.keys(gr).map(Number).filter(g=>gr[g]>=3).sort((a,b)=>b-a);
const fs=[['all','Все',cs.length,()=>true]];if(gs.length>1)gs.forEach(g=>fs.push([String(g),'−'+g+'%',gr[g],x=>x.g==g]));
const nl=cs.filter(x=>x.low).length;if(nl>=3&&nl<cs.length)fs.push(['low','Последние',nl,x=>x.low]);
const go=k=>{const f=(fs.find(f=>f[0]==k)||fs[0])[3];let n=0;cs.forEach(x=>{const on=f(x)&&n<N;if(on)n++;x.c.classList.toggle('is-off',!on)});r.scrollLeft=0;if(ch)ch.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k==k))};
if(ch){if(fs.length>1){ch.innerHTML=fs.map(f=>`<button type="button" data-k="${f[0]}"${f[0]=='low'?' class="r"':''}>${f[0]=='low'?'<i></i>':''}${f[1]}<span>${f[2]}</span></button>`).join('');ch.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.k)})}else ch.remove()}
go('all');requestAnimationFrame(()=>{r.scrollLeft=0})})();
