"""Карусель для Telegram: 10 слайдов 1080x1350 (HTML -> PNG через Playwright).
Запуск: python3 promo/telegram/build.py && node promo/telegram/render.js"""
import os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
M = 'file://' + R + '/theme/media/'
S = 'file://' + R + '/promo/assets/shots/'
X = 'file://' + R + '/promo/assets/extra/'

def phone(src, w=430, extra='', pos='top'):
    return f'<div class="ph" style="width:{w}px;{extra}"><div class="ph__scr"><img src="{src}" style="object-position:center {pos}"></div></div>'

def slide(n, cls, body):
    return f'<section class="s {cls}" id="s{n}">{body}<div class="foot"><span class="lg"></span><span>{n:02d} / 10</span></div></section>'

def text(num, title, body, chips=()):
    ch = ''.join(f'<span class="chip">{c}</span>' for c in chips)
    return f'<div class="tx"><p class="eye">{num}</p><h2>{title}</h2><p class="bd">{body}</p>{f"<div class=chips>{ch}</div>" if ch else ""}</div>'

cuts = ['cut_1952297521_2', 'cut_1880217289_0', 'cut_1939204849_1', 'cut_1869546945_0', 'cut_1917853153_0']
card = lambda lvl, cls, pct, num: f'''<figure class="lc lc--{cls}"><div class="lc__card"><span class="lc__logo"></span><span class="lc__chip"></span><svg class="lc__nfc" viewBox="0 0 24 24"><path d="M8 7.5a6.5 6.5 0 0 1 0 9M11.5 5a10 10 0 0 1 0 14M15 2.8a13 13 0 0 1 0 18.4"/></svg><span class="lc__pct">{pct}</span><span class="lc__num">•••• {num}</span><span class="lc__lvl">{lvl}</span></div></figure>'''

slides = [
 slide(1, 'dark cover', f'''<img class="cov-bg" src="{M}sg_feature.jpg">
   <div class="cov-tx"><p class="eye">sohogirls.ru · Winter 26/27</p><h1>Новый<br>сайт</h1><p class="bd">Быстрее, красивее и удобнее —<br>особенно с телефона.</p><p class="swipe">Листай, что нового →</p></div>
   {phone(S+'m-home-top.png', 400, "position:absolute;right:40px;top:200px;rotate:5deg")}'''),
 slide(2, 'light', text('01', 'Сделан<br>для телефона', 'Крупные фото, понятное меню и быстрая загрузка. Весь каталог — в одно касание, новинки всегда первыми.', ['Весь каталог', 'NEW · 48 новинок', 'Поиск с подсказками'])
   + f'<div class="pair">{phone(S+"m-home-top.png", 380)}{phone(S+"m-menu.png", 380, "margin-top:90px")}</div>'),
 slide(3, 'dark', text('02', 'Товар сезона —<br>с видео', 'FLUFF на главной: ролик вписан в фон, цвета и цена подтягиваются сами. Полный обзор со звуком — на весь экран.')
   + f'<div class="pair">{phone(S+"m-v-fe.png", 400)}<div class="vid"><img src="{M}sg_feature.jpg"><span class="play">▶&nbsp; Смотреть обзор</span></div></div>'),
 slide(4, 'soft', text('03', 'Собери образ', '10 готовых образов: модель без фона, все вещи образа — сразу в корзину.')
   + '<div class="cuts">' + ''.join(f'<img src="{M}{c}.webp" class="c{i}">' for i, c in enumerate(cuts)) + '</div>'),
 slide(5, 'light', text('04', 'Lookbook<br>Winter 26/27', 'Съёмка раскрывается на весь экран прямо во время прокрутки.')
   + f'<div class="pair">{phone(S+"m-v-lookbook2.png", 380)}{phone(S+"m-v-lookbook3.png", 380, "margin-top:90px")}</div>'),
 slide(6, 'soft', text('05', 'Оплата<br>частями', 'Долями и Яндекс Сплит прямо в карточке товара: сразу видно график — 4 платежа без переплат. То же — при оформлении заказа.')
   + f'<div class="pay">{phone(S+"m-pdp-top.png", 380)}<img class="pay4" src="{S}m-pay4.png"></div>'),
 slide(7, 'light', text('06', 'Каталог, фильтры,<br>избранное', 'Фильтр по размеру в наличии, цвету и цене. Сетка в 1–3 колонки, «живое фото» в карточке и ♥, чтобы не потерять понравившееся.', ['Размер в наличии', 'Live-фото', '♥ Избранное'])
   + f'<div class="pair">{phone(S+"m-new-top.png", 340)}{phone(S+"m-pdp-top.png", 340, "margin-top:70px")}</div>'),
 slide(8, 'dark', text('07', 'SOHO BONUS', 'Gray 3%, Gold 5%, Platinum 7% — бонусы с каждой покупки. Ими можно оплатить до 30% стоимости.')
   + '<div class="lcs3">' + card('Gray Card', 'gray', '3%', '0303') + card('Gold Card', 'gold', '5%', '0505') + card('Platinum Card', 'plat', '7%', '0707') + '</div>'),
 slide(9, 'light', text('08', 'Кабинет<br>и заказы', 'Статус заказа, оплата и «Повторить заказ» в одно касание. При оформлении телефон и email подставляются сами.')
   + f'<div class="pair">{phone(X+"order.png", 400)}{phone(S+"m-v-looks.png", 340, "margin-top:120px")}</div>'),
 slide(10, 'dark cta', f'''<img class="cov-bg" src="{M}hero_0_m.webp">
   <div class="cta-in"><span class="lg big"></span><p class="url">sohogirls.ru</p><p class="bd">Заходи с телефона — и напиши нам,<br>что понравилось больше всего</p></div>'''),
]

css = open(os.path.join(os.path.dirname(__file__), 'slides.css')).read()
html = f'''<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="{M}sg.css">
<style>@font-face{{font-family:"Inter Tight";font-weight:300 600;src:url({M}inter-tight-cyrillic.woff2) format("woff2");unicode-range:U+0400-045F,U+2116}}
@font-face{{font-family:"Inter Tight";font-weight:300 600;src:url({M}inter-tight-latin.woff2) format("woff2")}}
{css}</style></head><body>{''.join(slides)}</body></html>'''
open(os.path.join(os.path.dirname(__file__), 'slides.html'), 'w').write(html)
print('ok')
