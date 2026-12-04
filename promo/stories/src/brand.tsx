import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "./ui";
import { Card, Finish, Flash, GRADE, HEAD, Head, LogoOutro, LogoWindow, OUT_EXPO, Screen, Shot, Stage, io } from "./kit";

/**
 * SOHOGIRLS — имиджевый ролик новой коллекции (v5).
 * Настроение бренда: фактура → логотип-окно → дроп → портреты, FLUFF, фактуры, образы → коротко сайт → логотип.
 * Музыка: «Hazy After Hours» (Alejandro Magaña, Mixkit Free License), ~121.6 BPM,
 * фрагмент с 8.04 с исходника: в треке на 7.89 с вступает бит — это кадр D (дроп).
 */
const BEATF = 0.4934 * 30; // 14.8 кадра на долю
const D = 236.8;
const bb = (k: number) => Math.round(D + k * BEATF);
const beat = (k: number) => Math.round(k * BEATF);
export const BRAND_END = 1020;
const len = (a: number, b: number) => bb(b) - bb(a);

const Seg: React.FC<{ a: number; b: number; children: React.ReactNode; name: string }> = ({ a, b, children, name }) => (
  <Sequence name={name} from={bb(a)} durationInFrames={bb(b) - bb(a)} layout="none">
    {children}
  </Sequence>
);

/** Огромное слово по центру, «влетает» с размытием */
const Word: React.FC<{ w: string; size?: number; outline?: boolean; y?: number }> = ({ w, size = 200, outline, y = 960 }) => {
  const f = useCurrentFrame();
  const q = OUT_EXPO(interpolate(f, [0, 10], [0, 1], clamp));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, transform: `translateY(-50%) scale(${1.22 - 0.22 * q})`, textAlign: "center", fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: "-0.03em", textTransform: "uppercase", whiteSpace: "nowrap", opacity: q, filter: q < 1 ? `blur(${(1 - q) * 14}px)` : undefined, color: outline ? "transparent" : "#fff", WebkitTextStroke: outline ? "3px #fff" : undefined, textShadow: outline ? undefined : "0 0 60px rgba(0,0,0,.45)" }}>
      {w}
    </div>
  );
};

// ───── 0. Фактура крупным планом, затем логотип-окно ─────
const Open: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 30, 92, 104], [0, 1, 1, 0], clamp);
  const t = OUT_EXPO(interpolate(f, [24, 50], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: o }}>
        <Shot src="nc/s94.jpg" d={104} z={[1.7, 1.45]} pos="50% 62%" />
      </AbsoluteFill>
      {/* «кино»-полосы */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 250, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: HEAD, fontSize: 24, letterSpacing: "0.6em", paddingLeft: "0.6em", textTransform: "uppercase", color: "rgba(255,255,255,.75)", opacity: t * o }}>
        SOHOGIRLS
      </div>
    </AbsoluteFill>
  );
};

// ───── 1. Дроп: портрет на каждую долю, слово держится 4 доли ─────
const DROP: { src: string; pos?: string }[] = [
  { src: "nc/s109.jpg", pos: "50% 22%" },
  { src: "nc/s94.jpg", pos: "50% 22%" },
  { src: "nc/s18.jpg", pos: "50% 25%" },
  { src: "nc/s161.jpg", pos: "50% 22%" },
  { src: "nc/s95.jpg", pos: "50% 22%" },
  { src: "nc/s40.jpg", pos: "50% 22%" },
  { src: "nc/s122.jpg", pos: "50% 22%" },
  { src: "nc/s135.jpg", pos: "50% 22%" },
];
const DropCuts: React.FC = () => {
  const f = useCurrentFrame();
  const k = Math.min(DROP.length - 1, Math.floor(f / BEATF));
  const it = DROP[k];
  return (
    <AbsoluteFill>
      <Sequence from={beat(k)} durationInFrames={beat(1) + 2} layout="none">
        <Shot src={it.src} d={beat(1)} z={[1.14, 1.05]} pos={it.pos} />
      </Sequence>
      <AbsoluteFill style={{ background: "radial-gradient(75% 40% at 50% 50%, rgba(0,0,0,.4), rgba(0,0,0,0))" }} />
      <Sequence from={0} durationInFrames={beat(4)} layout="none">
        <Word w="Новая" size={190} />
      </Sequence>
      <Sequence from={beat(4)} layout="none">
        <Word w="коллекция" size={128} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ───── 2. FLUFF: три цвета пуховика, буквы на доли ─────
const FL: { src: string; from: number; rate: number; beats: number; tag: string }[] = [
  { src: "vid/sg_video_kurtka-fluff-black.mp4", from: 3.37, rate: 0.8, beats: 3, tag: "Black" },
  { src: "vid/sg_video_kurtka-fluff-graphite.mp4", from: 3.6, rate: 1, beats: 3, tag: "Graphite" },
  { src: "vid/sg_video_kurtka-fluff-silver-mist.mp4", from: 1.7, rate: 1, beats: 2, tag: "Silver" },
];
const Fluff: React.FC = () => {
  const f = useCurrentFrame();
  let at = 0;
  const letters = "FLUFF".split("");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {FL.map((c, i) => {
        const s = beat(at);
        const d = beat(at + c.beats) - s;
        at += c.beats;
        return (
          <Sequence key={i} from={s} durationInFrames={d + 1} layout="none">
            <AbsoluteFill style={{ overflow: "hidden" }}>
              <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round(c.from * 30)} playbackRate={c.rate} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: GRADE }} />
              <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,.75))" }} />
              <div style={{ position: "absolute", left: 70, top: 190, fontFamily: HEAD, fontSize: 26, letterSpacing: "0.32em", textTransform: "uppercase", color: "rgba(255,255,255,.8)" }}>{c.tag}</div>
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1360, display: "flex", justifyContent: "center", gap: 6 }}>
        {letters.map((l, i) => {
          const q = OUT_EXPO(interpolate(f, [beat(i * 0.75), beat(i * 0.75) + 12], [0, 1], clamp));
          return (
            <div key={i} style={{ overflow: "hidden" }}>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 250, lineHeight: 1, color: "#fff", letterSpacing: "-0.04em", transform: `translateY(${(1 - q) * 105}%)` }}>{l}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1650, textAlign: "center", fontFamily: HEAD, fontSize: 28, letterSpacing: "0.3em", paddingLeft: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,.85)", opacity: OUT_EXPO(interpolate(f, [beat(4), beat(4) + 16], [0, 1], clamp)) }}>
        Пуховик сезона · до −30 °C
      </div>
    </AbsoluteFill>
  );
};

// ───── 3. Триптих: три панели с параллаксом, слова на каждые 2 доли ─────
const PANELS = [
  ["nc/s59.jpg", "nc/s200.jpg", "nc/s2.jpg", "nc/s69.jpg"],
  ["nc/s12.jpg", "nc/s169.jpg", "nc/s91.jpg", "nc/s176.jpg"],
  ["nc/s198.jpg", "nc/s111.jpg", "nc/s97.jpg", "nc/s40.jpg"],
];
const TEXT = ["Тепло", "Фактуры", "Объём", "Свобода"];
const Triptych: React.FC = () => {
  const f = useCurrentFrame();
  const k = Math.min(3, Math.floor(f / beat(2)));
  const lf = f - beat(2) * k;
  return (
    <AbsoluteFill style={{ background: "#070707" }}>
      {PANELS.map((imgs, i) => {
        const dir = i === 1 ? -1 : 1;
        // смена кадра — «шторка» (clip-path) без резкого движения: сначала левая панель, потом средняя, потом правая
        const w = io(interpolate(lf, [i * 3, i * 3 + 12], [0, 1], clamp));
        const drift = `translateY(${(f / 240) * 4 * dir}%)`;
        const st = (z: number): React.CSSProperties => ({ position: "absolute", left: 0, top: "-4%", width: "100%", height: "108%", objectFit: "cover", objectPosition: "50% 25%", filter: GRADE, transform: `${drift} scale(${z})` });
        const clip = dir === 1 ? `inset(${(1 - w) * 100}% 0 0 0)` : `inset(0 0 ${(1 - w) * 100}% 0)`;
        return (
          <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: i * 360 + 3, width: 354, overflow: "hidden", background: "#070707" }}>
            {k > 0 ? <Img src={staticFile(imgs[k - 1])} style={st(1)} /> : null}
            <div style={{ position: "absolute", inset: 0, clipPath: clip }}>
              <Img src={staticFile(imgs[k])} style={st(1.08 - 0.08 * w)} />
            </div>
          </div>
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(80% 30% at 50% 50%, rgba(0,0,0,.55), rgba(0,0,0,0))" }} />
      <Sequence from={beat(2) * k} durationInFrames={beat(2)} layout="none">
        <Word w={TEXT[k]} size={TEXT[k].length > 6 ? 150 : 190} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ───── 4. Образы: модели без фона выходят по одной на долю ─────
const CUTS = ["cut/cut_1952297521_2.webp", "cut/cut_1895370489_0.webp", "cut/cut_1869546945_0.webp", "cut/cut_1939204849_1.webp", "cut/cut_1843493321_0.webp"];
const Lineup: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage bg="nc/s198.jpg" word="LOOKS" d={d} />
      {CUTS.map((c, i) => {
        const at = beat(i * 1.2 + 0.5);
        const q = OUT_EXPO(interpolate(f, [at, at + 16], [0, 1], clamp));
        const x = -150 + i * 255;
        const h = 1000 - Math.abs(i - 2) * 70;
        const out = interpolate(f, [d - 6, d], [1, 0], clamp);
        return (
          <Img
            key={i}
            src={staticFile(c)}
            style={{ position: "absolute", left: x + (1 - q) * 260, top: 1520 - h - (i % 2) * 30 - (f / d) * 30, height: h, opacity: q * out, zIndex: 10 - Math.abs(i - 2), filter: `drop-shadow(0 40px 40px rgba(0,0,0,.6))${q < 1 ? ` blur(${(1 - q) * 10}px)` : ""}` }}
          />
        );
      })}
      <Head eyebrow="Собери образ" lines={["Образы", "на каждый день"]} d={d} top={210} size={68} />
    </AbsoluteFill>
  );
};

// ───── 5. Коротко сайт: главная на весь экран → «парящий» экран ─────
const Site: React.FC<{ d: number }> = ({ d }) => (
  <AbsoluteFill>
    <Stage bg="nc/s109.jpg" word="SOHOGIRLS" d={d} />
    <Card d={d} fullFrom={beat(1)} ry={[10, -6]} y={1180}>
      <Screen src="hero" parts={[[5.0, 9.7, 1]]} fit={d} />
    </Card>
    <Sequence from={beat(2)} layout="none">
      <Head eyebrow="Вся коллекция" lines={["на новом сайте"]} d={d - beat(2)} size={74} delay={0} />
    </Sequence>
  </AbsoluteFill>
);

export const Brand: React.FC = () => {
  const f = useCurrentFrame();
  // лёгкий «вдох» камеры на каждую долю после дропа
  const k = (f - D) / BEATF;
  const pulse = f > D && f < bb(40) ? 1 + 0.012 * Math.pow(1 - (k - Math.floor(k)), 3) : 1;
  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <Sequence name="Open" from={0} durationInFrames={104} layout="none">
        <Open />
      </Sequence>
      <Sequence name="LogoWindow" from={100} durationInFrames={bb(0) - 100} layout="none">
        <LogoWindow d={bb(0) - 100} sub="новая коллекция" from={30} />
      </Sequence>

      <AbsoluteFill style={{ transform: `scale(${pulse})` }}>
        <Seg name="Drop" a={0} b={8}>
          <DropCuts />
        </Seg>
        <Seg name="Fluff" a={8} b={16}>
          <Fluff />
        </Seg>
        <Seg name="Triptych" a={16} b={24}>
          <Triptych />
        </Seg>
        <Seg name="Lineup" a={24} b={32}>
          <Lineup d={len(24, 32)} />
        </Seg>
        <Seg name="Site" a={32} b={40}>
          <Site d={len(32, 40)} />
        </Seg>
      </AbsoluteFill>

      <Sequence name="Outro" from={bb(40)} durationInFrames={BRAND_END - bb(40)} layout="none">
        <LogoOutro hit={beat(4)} line="Новая коллекция — на сайте" bgFrom={20} />
      </Sequence>

      <Flash at={[bb(0)]} max={0.6} />
      <Flash at={[bb(8), bb(16), bb(24), bb(32), bb(44)]} max={0.22} dur={7} />
      <Finish end={BRAND_END} />
    </AbsoluteFill>
  );
};

