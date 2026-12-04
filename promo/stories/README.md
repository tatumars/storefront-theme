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

## Ролик v4 «Новый сайт» (src/film.tsx)
- Живые записи сайта: `node tools/record-site.js [hero fe looks zp menu cat filt pdp pay cart fav bonus]`
  (Playwright + CDP screencast, iPhone 390×844 @3x → `public/site-raw/*.mp4`; затем перекодировать в `public/site/` с `-g 15`).
- Музыка: «Mustard Beat» — Arulo, Mixkit (https://mixkit.co, Mixkit Stock Music Free License: можно в коммерческих
  и соцсетевых видео без указания автора; нельзя распространять трек отдельно). Фрагмент 12.564 с → 39 с,
  нормализация −14 LUFS → `public/track.wav`. Дроп трека — кадр 116, доля = 14.52 кадра (124 BPM).
- Рендер всего: `bash render-all.sh` (ролик, 3 сторис, 9 картинок).
