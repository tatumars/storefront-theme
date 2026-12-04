#!/usr/bin/env python3
"""Коллаж «Новый сайт» (v6): три крупных экрана сайта в телефонах + 6 преимуществ крупным текстом.
Использование: python3 tools/collage.py <папка вывода>
Скриншоты берутся из public/shots-col (снимаются tools/collage-shots.js). Все подписи сверены с живым sohogirls.ru."""
import sys, os, subprocess, json
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.abspath(os.path.join(HERE, '..', 'public'))
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
U = lambda p: 'file://' + os.path.join(PUB, p)
LOGO = open(os.path.join(PUB, 'logo.svg')).read().replace('<path ', '<path fill="#fff" ')

FEAT = [  # (заголовок, подпись)
    ('Готовые образы', 'Весь образ — в корзину'),
    ('Фильтры', 'Цвет, размер в наличии, цена'),
    ('Все цвета модели', 'В одно касание'),
    ('Оплата частями', 'Долями и Сплитом, без переплат'),
    ('SOHO BONUS', 'До 7% бонусами с покупок'),
    ('Избранное', '♥ на каждой карточке'),
]

CSS = '''
@font-face{font-family:U;src:url(%(u1)s) format("woff2");font-weight:200 900;unicode-range:U+0400-045F}
@font-face{font-family:U;src:url(%(u2)s) format("woff2");font-weight:200 900;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:I;src:url(%(i1)s) format("woff2");font-weight:300 700;unicode-range:U+0400-045F}
@font-face{font-family:I;src:url(%(i2)s) format("woff2");font-weight:300 700;unicode-range:U+0000-00FF,U+2000-206F,U+2665}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:%(W)dpx;height:%(H)dpx;overflow:hidden;background:#0b0b0c;color:#fff;font-family:I,sans-serif}
.bg{position:absolute;inset:0;background:url(%(bg)s) center 20%%/cover;filter:blur(40px) brightness(.38) saturate(.7);transform:scale(1.15)}
.vg{position:absolute;inset:0;background:radial-gradient(120%% 80%% at 50%% 40%%,transparent 30%%,rgba(0,0,0,.75) 100%%),linear-gradient(180deg,rgba(0,0,0,.35),transparent 30%%,transparent 60%%,rgba(0,0,0,.85))}
.top{position:absolute;left:64px;right:64px;top:%(top)dpx;display:flex;justify-content:space-between;align-items:center}
.top svg{height:36px;width:auto}
.top span{font-size:28px;letter-spacing:.02em;font-weight:500;opacity:.9}
h1{position:absolute;left:64px;right:64px;top:%(h1)dpx;font-family:U;font-weight:800;font-size:%(hs)dpx;line-height:.95;letter-spacing:-.01em;text-transform:uppercase}
h1 small{display:block;font-family:I;font-weight:400;font-size:%(ss)dpx;letter-spacing:.01em;text-transform:none;color:rgba(255,255,255,.72);margin-top:18px;line-height:1.2}
.ph{position:absolute;border-radius:%(r)dpx;padding:%(bz)dpx;background:linear-gradient(145deg,#2a2a2d,#0c0c0d);box-shadow:0 0 0 1.5px rgba(255,255,255,.16),0 50px 90px -20px rgba(0,0,0,.85),0 20px 40px rgba(0,0,0,.4)}
.ph img{display:block;width:100%%;border-radius:%(ri)dpx}
.ph.c{z-index:3}
.ph.l,.ph.r{z-index:2;filter:brightness(.92)}
.ftr{position:absolute;left:64px;right:64px;top:%(ft)dpx;display:grid;grid-template-columns:1fr 1fr;column-gap:40px}
.f{display:grid;grid-template-columns:54px 1fr;align-items:baseline;padding:%(fp)dpx 0;border-top:1px solid rgba(255,255,255,.18)}
.f i{font-style:normal;font-family:U;font-size:22px;font-weight:600;color:rgba(255,255,255,.5)}
.f b{display:block;font-size:%(fb)dpx;font-weight:600;line-height:1.15;letter-spacing:-.005em}
.f span{display:block;font-size:%(fs)dpx;color:rgba(255,255,255,.66);margin-top:6px;line-height:1.25}
.cta{position:absolute;left:50%%;transform:translateX(-50%%);top:%(cta)dpx;background:#fff;color:#0b0b0c;font-weight:600;font-size:30px;letter-spacing:.02em;padding:26px 52px;border-radius:999px;white-space:nowrap}
'''

def phone(cls, img, x, y, w, rot):
    return f'<div class="ph {cls}" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg)"><img src="{U("shots-col/" + img + ".png")}"></div>'

def page(W, H, L):
    css = CSS % dict(u1=U('unbounded-cyrillic-wght-normal.woff2'), u2=U('unbounded-latin-wght-normal.woff2'),
                     i1=U('inter-tight-cyrillic.woff2'), i2=U('inter-tight-latin.woff2'), bg=U('nc/s12.jpg'),
                     W=W, H=H, **dict({'cta': 0}, **L))
    cw, sw = L['cw'], L['sw']
    cx = (W - cw) // 2
    phones = (phone('l', 'looks', cx - sw + L['ov'], L['py'] + L['sy'], sw, -7) +
              phone('r', 'pdp2', cx + cw - L['ov'], L['py'] + L['sy'], sw, 7) +
              phone('c', 'home', cx, L['py'], cw, 0))
    feats = ''.join(f'<div class="f"><i>{i+1:02d}</i><div><b>{t}</b><span>{s}</span></div></div>' for i, (t, s) in enumerate(FEAT))
    cta = '<div class="cta">Ссылка в шапке профиля</div>' if L.get('cta') else ''
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>
<div class="bg"></div><div class="vg"></div>
<div class="top">{LOGO}<span>sohogirls.ru</span></div>
<h1>Новый сайт<small>{L['sub']}</small></h1>
{phones}
<div class="ftr">{feats}</div>{cta}
</body></html>'''

# телефон: экран 390×844 → высота = ширина·844/390 + рамка
LAYOUTS = {
    'collage-feed-1080x1350': (1080, 1350, dict(top=56, h1=124, hs=88, ss=30, sub='Всё, что стало удобнее', py=286, cw=396, sw=330, sy=40, ov=66,
                                                r=50, bz=10, ri=40, ft=990, fp=15, fb=30, fs=23)),
    'collage-story-1080x1920': (1080, 1920, dict(top=110, h1=210, hs=100, ss=36, sub='Всё, что стало удобнее', py=440, cw=484, sw=350, sy=60, ov=112,
                                                 r=58, bz=11, ri=47, ft=1300, fp=24, fb=36, fs=25, cta=1738)),
}

js = []
for name, (W, H, L) in LAYOUTS.items():
    html = os.path.join(OUT, name + '.html')
    open(html, 'w').write(page(W, H, L))
    js.append([html, os.path.join(OUT, name + '.png'), W, H])
runner = os.path.join(OUT, '_render.js')
open(runner, 'w').write('''const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
for (const [h, o, w, ht] of %s) { const p = await b.newPage({ viewport: { width: w, height: ht }, deviceScaleFactor: 1 });
await p.goto('file://' + h); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
await p.screenshot({ path: o }); await p.close(); console.log(o); }
await b.close(); })();''' % json.dumps(js))
subprocess.run(['node', runner], check=True, cwd=os.path.join(HERE, '..'))
for f in os.listdir(OUT):
    if f.endswith('.html') or f == '_render.js': os.remove(os.path.join(OUT, f))
