# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
npm i --loglevel=error
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

## Ролики v5 (src/features.tsx, src/brand.tsx, общие слои — src/kit.tsx)
- **Функционал** (`Features`, 39 с): только то, что есть на sohogirls.ru, — живые записи сайта в «парящих» экранах.
  Что проверено на живом сайте (iPhone-эмуляция): видео FLUFF со звуком и на весь экран — блок **на главной** (в ролике v6: «Удобный интерфейс»)
  (у карточек товаров видео нет); 10 образов в «Собери образ» и кнопка «Добавить образ в корзину»; сетка каталога
  1 / 2 / 3 в ряд; SALE в меню; фильтры «Цвет», «Размер в наличии», «Цена»; в карточке — 3 цвета FLUFF
  (Black, Graphite, Silver) и плитка «живое фото» (LIVE); Сплит/Долями — 4 платежа без переплат; SOHO BONUS —
  уровни 3 / 5 / 7 %, бонусами можно оплатить до 30 %.
- **Имиджевый** (`Brand`, 34 с): фактура → логотип-окно с видео FLUFF → «Новая коллекция» по долям → три цвета FLUFF
  → триптих «Тепло / Фактуры / Объём / Свобода» → модели без фона → главная сайта → логотип и sohogirls.ru.
- Живые записи сайта: `node tools/record-site.js [hero fe looks zp menu cat filt pdp pay cart fav bonus]`
  (Playwright + CDP screencast, iPhone 390×844 @3x → `public/site-raw/*.mp4`; затем перекодировать в `public/site/` с `-g 15`).
- Музыка (Mixkit Stock Music Free License, https://mixkit.co: можно в коммерческих и соцсетевых видео без указания
  автора; нельзя распространять трек отдельно), обе дорожки нормализованы до −14 LUFS:
  - `public/track.wav` — «Mustard Beat» (Arulo), с 12.564 с, 39 с; дроп — кадр 116, доля 14.52 кадра (124 BPM).
  - `public/track-brand.wav` — «Hazy After Hours» (Alejandro Magaña), с 8.04 с, 34 с; бит вступает на кадре 237,
    доля 14.8 кадра (~121.6 BPM).
- Коллаж преимуществ: `python3 tools/collage.py <папка стоп-кадров из public/site> <папка вывода>`
  → 1080×1350 (лента) и 1080×1920 (сторис).
- Рендер всего: `bash render-all.sh` (2 ролика, 3 сторис из «Функционала», 9 картинок).
