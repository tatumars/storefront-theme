#!/usr/bin/env python3
"""Коллаж «Преимущества нового сайта» (v5): HTML → PNG через Playwright.
Использование: python3 tools/collage.py <папка с кадрами сайта> <папка вывода>
Кадры сайта — стоп-кадры из public/site/*.mp4 (см. README). Все подписи сверены с живым sohogirls.ru."""
import sys, os, subprocess, json
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', 'public')
SHOTS, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

TILES = [  # (ключ, кадр, номер, заголовок, подпись, object-position)
    ('looks', 'lookset', '01', 'Собери образ', '10 готовых образов. Весь образ — в корзину одной кнопкой', '50% 0%'),
    ('video', 'fe', '02', 'Видео-обзор на главной', 'FLUFF со звуком — на весь экран', '50% 22%'),
    ('lookbook', 'zp', '03', 'Лукбук', 'Съёмка раскрывается при прокрутке', '50% 35%'),
    ('filters', 'filt', '04', 'Фильтры', 'Цвет, размер в наличии, цена', '50% 30%'),
    ('colors', 'pdp', '05', 'Все цвета модели', 'В одно касание. И «живое фото»', '50% 88%'),
    ('pay', 'pay', '06', 'Оплата частями', 'Долями и Сплитом: 4 платежа без переплат', '50% 18%'),
    ('catalog', 'cat', '07', 'Удобный каталог', 'Сетка 1, 2 или 3 в ряд, SALE в меню, ♥ избранное', '50% 8%'),
    ('bonus', 'bonus', '08', 'SOHO BONUS', '3–7% бонусами, ими можно оплатить до 30% покупки', '50% 40%'),
]

def font(name): return 'file://' + os.path.abspath(os.path.join(PUB, name))
def shot(n): return 'file://' + os.path.abspath(os.path.join(SHOTS, n + '.jpg'))
LOGO = open(os.path.join(PUB, 'logo.svg')).read().replace('<path ', '<path fill="#fff" ')

CSS = '''
@font-face{font-family:U;src:url(%s) format("woff2");font-weight:200 900;unicode-range:U+0400-045F}
@font-face{font-family:U;src:url(%s) format("woff2");font-weight:200 900;unicode-range:U+0000-00FF,U+2000-206F,U+2190-2199,U+2212}
@font-face{font-family:I;src:url(%s) format("woff2");font-weight:300 600;unicode-range:U+0400-045F}
@font-face{font-family:I;src:url(%s) format("woff2");font-weight:300 600;unicode-range:U+0000-00FF,U+2000-206F,U+2190-2199,U+2212,U+2665}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:var(--h);background:#070707;color:#fff;font-family:I,sans-serif;overflow:hidden;position:relative}
.bg{position:absolute;inset:-80px;background:url(%s) 50%% 25%%/cover;filter:blur(40px) grayscale(.4) brightness(.32);transform:scale(1.1)}
.glow{position:absolute;inset:0;background:radial-gradient(80%% 45%% at 50%% 0%%,rgba(255,255,255,.12),transparent 70%%),radial-gradient(120%% 80%% at 50%% 50%%,transparent 55%%,rgba(0,0,0,.55))}
.wrap{position:absolute;inset:0;padding:var(--pt) 54px 0}
.top{display:flex;justify-content:space-between;align-items:center}
.top svg{width:250px;height:auto;display:block}
.url{font-family:U;font-size:22px;font-weight:500;letter-spacing:.02em;opacity:.9}
.eye{font-family:U;font-size:19px;letter-spacing:.42em;text-transform:uppercase;opacity:.6;margin-top:var(--eyem)}
h1{font-family:U;font-weight:700;font-size:var(--h1);line-height:.98;letter-spacing:-.02em;text-transform:uppercase;margin-top:12px}
.grid{display:grid;gap:14px;margin-top:var(--gm)}
.t{position:relative;border-radius:30px;overflow:hidden;background:linear-gradient(160deg,#1b1b1b,#0f0f0f);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.10),0 30px 60px -30px rgba(0,0,0,.8)}
.t .ph{position:absolute;overflow:hidden;border-radius:20px;background:#fff;box-shadow:0 20px 40px -12px rgba(0,0,0,.7),0 0 0 1.5px rgba(255,255,255,.18)}
.t .ph img{width:100%%;height:100%%;object-fit:cover;display:block}
.t .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%%,rgba(255,255,255,.22) 45%%,transparent 60%%)}
.t .tx{position:absolute}
.n{font-family:U;font-size:15px;letter-spacing:.3em;opacity:.5}
.tt{font-family:U;font-weight:600;line-height:1.02;letter-spacing:-.01em;text-transform:uppercase;margin-top:8px}
.st{font-size:var(--st);line-height:1.32;opacity:.72;margin-top:8px}
.foot{position:absolute;left:54px;right:54px;bottom:var(--fb);display:flex;justify-content:space-between;align-items:center}
.cta{height:84px;padding:0 44px;border-radius:999px;background:#fff;color:#0b0b0b;display:flex;align-items:center;font-family:U;font-size:22px;font-weight:500;letter-spacing:.12em;text-transform:uppercase}
.small{font-family:U;font-size:17px;letter-spacing:.3em;text-transform:uppercase;opacity:.55}
.grain{position:absolute;inset:0;opacity:.07;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%%25' height='100%%25' filter='url(%%23n)'/></svg>")}
''' % (font('unbounded-cyrillic-wght-normal.woff2'), font('unbounded-latin-wght-normal.woff2'), font('inter-tight-cyrillic.woff2'), font('inter-tight-latin.woff2'), 'file://' + os.path.abspath(os.path.join(PUB, 'nc', 's109.jpg')))

def tile_feed(t, big=False):
    k, img, n, title, sub, pos = t
    if big:  # высокая плитка: экран крупно, текст снизу
        ph = f'<div class="ph" style="left:26px;right:26px;top:26px;bottom:196px"><img src="{shot(img)}" style="object-position:{pos}"></div>'
        tx = f'<div class="tx" style="left:28px;right:24px;bottom:26px"><div class="n">{n}</div><div class="tt" style="font-size:30px">{title}</div><div class="st">{sub}</div></div>'
    else:
        ph = f'<div class="ph" style="left:20px;right:20px;top:20px;height:150px"><img src="{shot(img)}" style="object-position:{pos}"></div>'
        tx = f'<div class="tx" style="left:22px;right:18px;top:186px"><div class="n">{n}</div><div class="tt" style="font-size:21px">{title}</div><div class="st">{sub}</div></div>'
    return f'<div class="t" style="grid-area:{k}">{ph}{tx}</div>'

def tile_story(t):
    k, img, n, title, sub, pos = t
    ph = f'<div class="ph" style="right:22px;top:22px;bottom:22px;width:190px;transform:rotate(3deg)"><img src="{shot(img)}" style="object-position:{pos}"></div>'
    tx = f'<div class="tx" style="left:26px;right:226px;top:28px"><div class="n">{n}</div><div class="tt" style="font-size:25px">{title}</div><div class="st">{sub}</div></div>'
    return f'<div class="t" style="grid-area:{k}">{ph}{tx}</div>'

def page(h, vars_, grid_css, tiles_html, foot):
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>{CSS}
body{{--h:{h}px;{vars_}}}.grid{{{grid_css}}}</style></head><body><div class="bg"></div><div class="glow"></div>
<div class="wrap"><div class="top">{LOGO}<div class="url">sohogirls.ru</div></div>
<div class="eye">Что умеет</div><h1>Новый сайт</h1>
<div class="grid">{tiles_html}</div></div>{foot}<div class="grain"></div></body></html>'''

feed_grid = 'grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,322px);grid-template-areas:"looks video lookbook" "looks filters colors" "pay catalog bonus"'
feed = page(1350, '--pt:54px;--eyem:44px;--h1:76px;--gm:36px;--st:15px;--fb:40px', feed_grid,
            ''.join(tile_feed(t, big=(t[0] == 'looks')) for t in TILES),
            '')
story_grid = 'grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(4,296px);grid-template-areas:"looks video" "lookbook filters" "colors pay" "catalog bonus"'
story = page(1920, '--pt:150px;--eyem:70px;--h1:104px;--gm:48px;--st:16px;--fb:110px', story_grid,
             ''.join(tile_story(t) for t in TILES),
             '<div class="foot"><div class="small">Новый сайт уже открыт</div><div class="cta">Ссылка в шапке профиля</div></div>')
for name, html, h in (('collage-feed-1080x1350', feed, 1350), ('collage-story-1080x1920', story, 1920)):
    hp = os.path.join(OUT, name + '.html'); open(hp, 'w').write(html)
    js = f'''const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1080,height:{h}}},deviceScaleFactor:2}});
await p.goto('file://{os.path.abspath(hp)}');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(600);
await p.screenshot({{path:'{os.path.join(OUT, name + '@2x.png')}'}});await b.close()}})()'''
    subprocess.run(['node', '-e', js], check=True)
    subprocess.run(['python3', '-c', f"from PIL import Image;im=Image.open('{os.path.join(OUT, name + '@2x.png')}');im.resize((1080,{h}),Image.LANCZOS).save('{os.path.join(OUT, name + '.png')}')"], check=True)
    os.remove(os.path.join(OUT, name + '@2x.png')); os.remove(hp)
    print('ok', name)
