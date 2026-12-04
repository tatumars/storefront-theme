import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { Grain, clamp } from "./ui";
import { LOGO_PATHS } from "./logo-path";

/**
 * SOHOGIRLS — «Новый сайт», v4.
 * Кино-вступление (логотип-окно с видео FLUFF) → дроп → живые сцены сайта (реальные записи sohogirls.ru)
 * вперемешку с кадрами новой коллекции → пауза в треке → логотип прорисовывается контуром.
 * Музыка: «Mustard Beat» (Arulo, Mixkit Free License), 124 BPM; дроп трека = кадр D.
 */
const FPS = 30;
const BEATF = 0.484 * FPS; // 14.52 кадра на долю
const D = 116.16; // кадр дропа (2 такта вступления)
export const bf = (k: number) => Math.round(D + k * BEATF);
export const END = 1170;

export const HEAD = "Unbounded";
loadFont({ family: HEAD, url: staticFile("unbounded-cyrillic-wght-normal.woff2"), weight: "200 900", unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" });
loadFont({ family: HEAD, url: staticFile("unbounded-latin-wght-normal.woff2"), weight: "200 900", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" });

const OUT_EXPO = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ───────────────────── базовые слои ─────────────────────
const GRADE = "grayscale(.25) contrast(1.14) brightness(.82) saturate(.9)";

/** Кадр коллекции на весь экран: грейд «тёмная студия», медленный наезд */
const Shot: React.FC<{ src: string; d: number; video?: boolean; from?: number; z?: [number, number]; pos?: string; rate?: number }> = ({ src, d, video, from = 0, z = [1.04, 1.1], pos = "50% 30%", rate = 1 }) => {
  const f = useCurrentFrame();
  const sc = z[0] + (z[1] - z[0]) * (f / d);
  const st: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${sc})`, transformOrigin: pos, filter: GRADE };
  return (
    <AbsoluteFill style={{ background: "#0b0b0b", overflow: "hidden" }}>
      {video ? <OffthreadVideo src={staticFile(src)} startFrom={from} playbackRate={rate} muted style={st} /> : <Img src={staticFile(src)} style={st} />}
      <AbsoluteFill style={{ mixBlendMode: "multiply", background: "radial-gradient(85% 60% at 40% 34%, #fff 0%, #969696 52%, #282828 100%)" }} />
    </AbsoluteFill>
  );
};

/** Живая запись сайта: куски [с, по, скорость] подряд */
type Part = [number, number, number];
const Screen: React.FC<{ src: string; parts: Part[] }> = ({ src, parts }) => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {parts.map(([a, b, r], i) => {
        const len = Math.round(((b - a) * FPS) / r);
        const el = (
          <Sequence key={i} from={at} durationInFrames={len} layout="none">
            <OffthreadVideo src={staticFile(`site/${src}.mp4`)} startFrom={Math.round(a * FPS)} playbackRate={r} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />
          </Sequence>
        );
        at += len;
        return el;
      })}
    </AbsoluteFill>
  );
};

/** Сцена: тёмная студия, размытый кадр коллекции, огромное контурное слово, мягкий свет */
const Stage: React.FC<{ bg: string; word: string; d: number }> = ({ bg, word, d }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, d - 4, d], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 30%, #2a2a2a 0%, #121212 55%, #070707 100%)" }} />
      <Img src={staticFile(bg)} style={{ position: "absolute", inset: -80, width: "calc(100% + 160px)", height: "calc(100% + 160px)", objectFit: "cover", filter: "blur(36px) grayscale(.4) brightness(.45)", transform: `scale(${1.1 + 0.05 * (f / d)})`, opacity: 0.85 }} />
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 58%, rgba(255,255,255,.10), rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", top: 1180, left: 0, whiteSpace: "nowrap", fontFamily: HEAD, fontWeight: 800, fontSize: 330, letterSpacing: "-0.03em", color: "transparent", WebkitTextStroke: "2px rgba(255,255,255,.13)", transform: `translateX(${120 - f * 2.2}px)` }}>
        {word} {word}
      </div>
    </AbsoluteFill>
  );
};

/** Экран сайта как «парящая» карточка: плавная 3D-камера без тряски, блик по стеклу, вход/выход с размытием */
const Card: React.FC<{
  d: number;
  w?: number;
  x?: number;
  y?: number;
  ry?: [number, number];
  rx?: [number, number];
  rz?: number;
  delay?: number;
  fullFrom?: number; // кадр, с которого карточка «отъезжает» из полноэкранного режима
  children: React.ReactNode;
}> = ({ d, w = 640, x = 540, y = 1140, ry = [12, -7], rx = [5, 2], rz = 0, delay = 0, fullFrom, children }) => {
  const f = useCurrentFrame() - delay;
  const h = (w * 2532) / 1170;
  const pin = OUT_EXPO(interpolate(f, [0, 14], [0, 1], clamp));
  const pout = interpolate(f, [d - delay - 7, d - delay], [0, 1], { ...clamp, easing: (t) => t * t });
  const p = io(interpolate(f, [0, d - delay], [0, 1], clamp));
  let sc = (0.86 + 0.14 * pin) * (1 - 0.1 * pout);
  let cx = x, cy = y + (1 - pin) * 220, rad = 54, rotY = ry[0] + (ry[1] - ry[0]) * p, rotX = rx[0] + (rx[1] - rx[0]) * p;
  let blur = 16 * (1 - pin) + 14 * pout;
  let op = Math.min(1, pin * 1.4) * (1 - pout);
  if (fullFrom !== undefined) {
    // начинаем на весь экран, затем камера отъезжает к карточке
    const q = io(interpolate(f, [fullFrom, fullFrom + 30], [0, 1], clamp));
    const full = 1080 / w;
    sc = (full + (1 - full) * q) * (1 - 0.1 * pout);
    cx = 540 + (x - 540) * q;
    cy = 960 + (y - 960) * q;
    rad = 54 * q;
    rotY = (ry[0] + (ry[1] - ry[0]) * p) * q;
    rotX = (rx[0] + (rx[1] - rx[0]) * p) * q;
    blur = 14 * pout;
    op = 1 - pout;
  }
  const gl = interpolate(f, [6, 30], [-0.4, 1.4], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        opacity: op,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        transform: `perspective(2400px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rz}deg) scale(${sc})`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, borderRadius: rad, overflow: "hidden", background: "#fff", boxShadow: "0 70px 140px -30px rgba(0,0,0,.75), 0 0 0 1.5px rgba(255,255,255,.16)" }}>
        {children}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${gl * 100 - 22}%, rgba(255,255,255,.28) ${gl * 100}%, rgba(255,255,255,0) ${gl * 100 + 22}%)`, pointerEvents: "none" }} />
      </div>
    </div>
  );
};

/** Заголовок: строки выезжают из-под маски; межстрочный плотный */
const Head: React.FC<{ eyebrow?: string; lines: string[]; d: number; top?: number; size?: number; align?: "center" | "left"; delay?: number }> = ({ eyebrow, lines, d, top = 196, size, align = "center", delay = 2 }) => {
  const f = useCurrentFrame();
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = size ?? Math.min(90, 930 / (longest * 0.82));
  const out = interpolate(f, [d - 6, d], [1, 0], clamp);
  const eb = OUT_EXPO(interpolate(f, [delay, delay + 14], [0, 1], clamp));
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: align, color: "#fff", opacity: out, fontFamily: HEAD }}>
      {eyebrow ? (
        <div style={{ fontSize: 24, fontWeight: 400, letterSpacing: "0.32em", textTransform: "uppercase", opacity: 0.7 * eb, marginBottom: 14, transform: `translateY(${(1 - eb) * 14}px)` }}>{eyebrow}</div>
      ) : null}
      {lines.map((l, i) => {
        const q = OUT_EXPO(interpolate(f, [delay + 2 + i * 3, delay + 18 + i * 3], [0, 1], clamp));
        return (
          <div key={i} style={{ overflow: "hidden", paddingTop: fs * 0.08, marginTop: -fs * 0.08 }}>
            <div style={{ fontSize: fs, fontWeight: 600, lineHeight: 1.0, letterSpacing: "-0.015em", textTransform: "uppercase", whiteSpace: "nowrap", transform: `translateY(${(1 - q) * 105}%)` }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Выноска-«таблетка» рядом с экраном */
const Pill: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; d: number; accent?: string; dark?: boolean }> = ({ at, x, y, children, d, accent = "#fff", dark }) => {
  const f = useCurrentFrame();
  const q = OUT_EXPO(interpolate(f, [at, at + 12], [0, 1], clamp));
  const out = interpolate(f, [d - 6, d], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * q})`,
        opacity: q * out,
        filter: q < 1 ? `blur(${(1 - q) * 8}px)` : undefined,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "18px 28px",
        borderRadius: 999,
        background: dark ? "rgba(12,12,12,.86)" : "rgba(255,255,255,.95)",
        color: dark ? "#fff" : "#0b0b0b",
        border: dark ? "1.5px solid rgba(255,255,255,.2)" : "none",
        boxShadow: "0 24px 50px -16px rgba(0,0,0,.6)",
        fontFamily: HEAD,
        fontSize: 26,
        fontWeight: 500,
        whiteSpace: "nowrap",
        letterSpacing: "0.01em",
      }}
    >
      <i style={{ width: 12, height: 12, borderRadius: 12, background: accent === "#fff" ? (dark ? "#fff" : "#0b0b0b") : accent, display: "block" }} />
      {children}
    </div>
  );
};

/** Большое число/надпись, «прокручивающееся» к значению */
const Big: React.FC<{ at: number; d: number; x: number; y: number; to: number; pre?: string; post?: string; size?: number }> = ({ at, d, x, y, to, pre = "", post = "", size = 200 }) => {
  const f = useCurrentFrame();
  const q = OUT_EXPO(interpolate(f, [at, at + 22], [0, 1], clamp));
  const out = interpolate(f, [d - 6, d], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: HEAD, fontWeight: 700, fontSize: size, color: "#fff", opacity: Math.min(1, q * 2) * out, letterSpacing: "-0.04em", textShadow: "0 20px 60px rgba(0,0,0,.6)" }}>
      {pre}
      {Math.round(to * q)}
      {post}
    </div>
  );
};

/** Вырезанная вещь коллекции, парит рядом с экраном */
const Float: React.FC<{ src: string; x: number; y: number; h: number; d: number; delay?: number; drift?: number; blur?: number }> = ({ src, x, y, h, d, delay = 0, drift = 60, blur = 0 }) => {
  const f = useCurrentFrame();
  const q = OUT_EXPO(interpolate(f, [delay, delay + 18], [0, 1], clamp));
  const out = interpolate(f, [d - 6, d], [1, 0], clamp);
  return (
    <Img
      src={staticFile(src)}
      style={{ position: "absolute", left: x, top: y - drift * (f / d) + (1 - q) * 120, height: h, opacity: q * out, filter: `drop-shadow(0 40px 40px rgba(0,0,0,.55))${blur ? ` blur(${blur}px)` : ""}` }}
    />
  );
};

/** Короткая вспышка-«засветка» */
const Flash: React.FC<{ at: number[]; dur?: number; max?: number }> = ({ at, dur = 8, max = 0.5 }) => {
  const f = useCurrentFrame();
  let o = 0;
  for (const a of at) if (f >= a && f < a + dur) o = Math.max(o, max * (1 - (f - a) / dur) ** 2);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, pointerEvents: "none" }} /> : null;
};

const Seg: React.FC<{ a: number; b: number; children: React.ReactNode; name: string }> = ({ a, b, children, name }) => (
  <Sequence name={name} from={bf(a)} durationInFrames={bf(b) - bf(a)} layout="none">
    {children}
  </Sequence>
);
const len = (a: number, b: number) => bf(b) - bf(a);
const beat = (k: number) => Math.round(k * BEATF); // внутри сегмента

// ───────────────────── вступление: логотип-окно ─────────────────────
const ZOOM_TO = { x: 527, y: 127 };
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const d = bf(0);
  const appear = OUT_EXPO(interpolate(f, [4, 40], [0, 1], clamp));
  const zt = interpolate(f, [d - 26, d], [0, 1], { ...clamp, easing: (t) => t * t * t });
  const base = 900 / 1908;
  const s = (base * (1.25 - 0.25 * appear) + base * 0.06 * (f / d)) * Math.pow(70 / base, zt);
  const ax = 954 + (ZOOM_TO.x - 954) * Math.min(1, zt * 2.2);
  const ay = 129 + (ZOOM_TO.y - 129) * Math.min(1, zt * 2.2);
  const tr = `translate(${540 - s * ax} ${960 - s * ay}) scale(${s})`;
  const sub = OUT_EXPO(interpolate(f, [26, 46], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <clipPath id="sg-win" clipPathUnits="userSpaceOnUse">
            <path d={LOGO_PATHS[0]} transform={tr} />
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{ clipPath: "url(#sg-win)", opacity: appear }}>
        <AbsoluteFill style={{ transform: `scale(${1.25 - 0.15 * (f / d)})`, filter: `brightness(${1.9 - 0.9 * zt}) contrast(1.1)` }}>
          <OffthreadVideo src={staticFile("vid/sg_feature.mp4")} startFrom={45} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: appear * (1 - zt) }}>
        <path d={LOGO_PATHS[0]} transform={tr} fill="rgba(255,255,255,.06)" stroke="#fff" strokeOpacity={0.85} strokeWidth={2.5} vectorEffect="non-scaling-stroke" fillRule="evenodd" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontFamily: HEAD, fontSize: 30, fontWeight: 400, letterSpacing: "0.55em", paddingLeft: "0.55em", color: "#fff", textTransform: "uppercase", opacity: sub * 0.85 * (1 - zt), transform: `translateY(${(1 - sub) * 20}px)` }}>
        новый сайт
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────── дроп: монтаж слов по долям ─────────────────────
const WORDS: { w: string; src: string; pos?: string }[] = [
  { w: "Новый", src: "nc/s109.jpg", pos: "50% 22%" },
  { w: "сайт", src: "nc/s94.jpg", pos: "50% 22%" },
  { w: "soho", src: "nc/s12.jpg", pos: "50% 55%" },
  { w: "girls", src: "nc/s161.jpg", pos: "50% 20%" },
];
const Drop: React.FC = () => {
  const f = useCurrentFrame();
  const k = Math.min(3, Math.floor(f / BEATF));
  const lf = f - beat(k);
  const it = WORDS[k];
  const q = OUT_EXPO(interpolate(lf, [0, 10], [0, 1], clamp));
  return (
    <AbsoluteFill>
      <Sequence from={beat(k)} durationInFrames={beat(1) + 2} layout="none">
        <Shot src={it.src} d={beat(1)} z={[1.16, 1.06]} pos={it.pos} />
      </Sequence>
      <AbsoluteFill style={{ background: "radial-gradient(70% 40% at 50% 50%, rgba(0,0,0,.45), rgba(0,0,0,0))" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 200, color: "#fff", textTransform: "uppercase", letterSpacing: "-0.03em", transform: `scale(${1.25 - 0.25 * q})`, opacity: q, filter: q < 1 ? `blur(${(1 - q) * 14}px)` : undefined, textShadow: "0 0 60px rgba(0,0,0,.5)" }}>
          {it.w}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Вставка коллекции между сценами сайта: кадры по долям */
const Inserts: React.FC<{ shots: { src: string; video?: boolean; from?: number; pos?: string }[]; beats: number }> = ({ shots, beats }) => {
  const f = useCurrentFrame();
  const per = beats / shots.length;
  const k = Math.min(shots.length - 1, Math.floor(f / (per * BEATF)));
  const s = shots[k];
  return (
    <AbsoluteFill>
      <Sequence from={beat(k * per)} durationInFrames={beat(per) + 1} layout="none">
        <Shot src={s.src} video={s.video} from={s.from} d={beat(per)} z={[1.12, 1.04]} pos={s.pos ?? "50% 25%"} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ───────────────────── финал: логотип прорисовывается ─────────────────────
const Outro: React.FC = () => {
  const f = useCurrentFrame(); // начало — за 2 доли до удара (пауза в треке)
  const hit = beat(2);
  const draw = interpolate(f, [2, hit], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 2 });
  const fill = interpolate(f, [hit, hit + 10], [0, 1], clamp);
  const bg = interpolate(f, [hit, hit + 24], [0, 1], clamp);
  const t1 = OUT_EXPO(interpolate(f, [hit + 10, hit + 28], [0, 1], clamp));
  const t2 = OUT_EXPO(interpolate(f, [hit + 22, hit + 40], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: bg * 0.9, transform: `scale(${1.25 - 0.1 * (f / 150)})`, filter: "blur(3px) brightness(.55) grayscale(.2)" }}>
        <OffthreadVideo src={staticFile("vid/sg_feature.mp4")} startFrom={0} playbackRate={0.85} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.4),rgba(0,0,0,.55) 45%,rgba(0,0,0,.9))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg viewBox="-10 -10 1928 278" style={{ width: 860, overflow: "visible", filter: `drop-shadow(0 0 ${36 * fill}px rgba(255,255,255,.35))`, transform: `scale(${1 + 0.03 * fill - 0.03 * fill * Math.min(1, (f - hit) / 30)})` }}>
          <path d={LOGO_PATHS[0]} fill="#fff" fillOpacity={fill} fillRule="evenodd" stroke="#fff" strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeOpacity={1 - fill * 0.8} />
        </svg>
        <div style={{ marginTop: 50, fontFamily: HEAD, fontWeight: 500, fontSize: 64, color: "#fff", opacity: t1, transform: `translateY(${(1 - t1) * 24}px)` }}>sohogirls.ru</div>
        <div style={{ marginTop: 18, fontFamily: HEAD, fontWeight: 400, fontSize: 26, letterSpacing: "0.3em", paddingLeft: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,.75)", opacity: t2 }}>Новый сайт уже открыт</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1290, display: "flex", justifyContent: "center", opacity: t2, transform: `translateY(${(1 - t2) * 40}px)` }}>
        <div style={{ position: "relative", overflow: "hidden", height: 92, padding: "0 50px", borderRadius: 999, background: "#fff", color: "#0b0b0b", display: "flex", alignItems: "center", fontFamily: HEAD, fontSize: 26, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          Ссылка в шапке профиля
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,transparent 35%,rgba(0,0,0,.12) 50%,transparent 65%)", transform: `translateX(${((f * 4) % 300) - 150}%)` }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────── ролик целиком ─────────────────────
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [END - 16, END], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <Sequence name="Intro" from={0} durationInFrames={bf(0)} layout="none">
        <Intro />
      </Sequence>

      <Seg name="Drop" a={0} b={4}>
        <Drop />
      </Seg>

      {/* 1. Главная: на весь экран → камера отъезжает к «парящему» экрану */}
      <Seg name="Hero" a={4} b={10}>
        <Stage bg="nc/s109.jpg" word="SOHOGIRLS" d={len(4, 10)} />
        <Card d={len(4, 10)} fullFrom={beat(1.5)} ry={[10, -6]}>
          <Screen src="hero" parts={[[5.0, 9.7, 1.2]]} />
        </Card>
        <Sequence from={beat(2.5)} layout="none">
          <Head eyebrow="Новый сайт" lines={["sohogirls.ru"]} d={len(4, 10) - beat(2.5)} size={84} delay={0} />
        </Sequence>
      </Seg>

      {/* 2. Видео внутри сайта */}
      <Seg name="Video" a={10} b={16}>
        <Stage bg="nc/s95.jpg" word="VIDEO" d={len(10, 16)} />
        <Card d={len(10, 16)} ry={[-12, 6]}>
          <Screen src="fe" parts={[[0.8, 6.4, 1.6]]} />
        </Card>
        <Head eyebrow="01 · Видео" lines={["Видео товара", "внутри сайта"]} d={len(10, 16)} />
        <Pill at={beat(1)} x={250} y={1330} d={len(10, 16)} dark>▶ Обзор со звуком</Pill>
        <Pill at={beat(2.5)} x={800} y={1600} d={len(10, 16)}>Во весь экран</Pill>
      </Seg>

      <Seg name="Ins1" a={16} b={18}>
        <Inserts beats={2} shots={[{ src: "vid/sg_video_kurtka-fluff-graphite.mp4", video: true, from: 75, pos: "50% 30%" }, { src: "nc/s40.jpg", pos: "50% 20%" }]} />
      </Seg>

      {/* 3. Собери образ */}
      <Seg name="Looks" a={18} b={24}>
        <Stage bg="nc/s198.jpg" word="LOOKS" d={len(18, 24)} />
        <Float src="cut/cut_1952297521_2.webp" x={-40} y={760} h={900} d={len(18, 24)} delay={4} drift={80} />
        <Float src="cut/cut_1947768393_0.webp" x={760} y={820} h={860} d={len(18, 24)} delay={8} drift={50} />
        <Card d={len(18, 24)} ry={[10, -8]}>
          <Screen src="looks" parts={[[0.5, 8.6, 2.6]]} />
        </Card>
        <Head eyebrow="02 · Образы" lines={["Собери образ"]} d={len(18, 24)} size={84} />
        <Pill at={beat(1)} x={280} y={1420} d={len(18, 24)} dark>10 готовых образов</Pill>
        <Pill at={beat(3.5)} x={760} y={1690} d={len(18, 24)}>Весь образ — в корзину</Pill>
      </Seg>

      {/* 4. Лукбук — на весь экран */}
      <Seg name="Lookbook" a={24} b={28}>
        <AbsoluteFill style={{ transform: `scale(1.04)` }}>
          <Screen src="zp" parts={[[2.2, 7.0, 2.2]]} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,.35) 100%)" }} />
        <Head eyebrow="03 · Лукбук" lines={["Лукбук"]} d={len(24, 28)} size={110} />
      </Seg>

      <Seg name="Ins2" a={28} b={30}>
        <Inserts beats={2} shots={[{ src: "vid/sg_feature.mp4", video: true, from: 140, pos: "50% 45%" }, { src: "nc/s2.jpg", pos: "50% 20%" }]} />
      </Seg>

      {/* 5. Каталог и меню: два экрана */}
      <Seg name="Catalog" a={30} b={36}>
        <Stage bg="nc/s176.jpg" word="CATALOG" d={len(30, 36)} />
        <Card d={len(30, 36)} w={520} x={330} y={1160} ry={[14, 4]} rz={-2}>
          <Screen src="menu" parts={[[0.3, 3.85, 1.2]]} />
        </Card>
        <Card d={len(30, 36)} w={520} x={750} y={1200} ry={[-14, -4]} rz={2} delay={4}>
          <Screen src="cat" parts={[[0.3, 7.6, 2.5]]} />
        </Card>
        <Head eyebrow="04 · Каталог" lines={["Удобный", "каталог"]} d={len(30, 36)} />
        <Pill at={beat(1.5)} x={250} y={1760} d={len(30, 36)} accent="#e0262e" dark>SALE</Pill>
        <Pill at={beat(3)} x={760} y={1800} d={len(30, 36)}>Сетка 1 или 2 в ряд</Pill>
      </Seg>

      {/* 6. Фильтры */}
      <Seg name="Filters" a={36} b={42}>
        <Stage bg="nc/s135.jpg" word="FIND" d={len(36, 42)} />
        <Card d={len(36, 42)} ry={[-10, 7]}>
          <Screen src="filt" parts={[[0.2, 7.6, 2.5]]} />
        </Card>
        <Head eyebrow="05 · Фильтры" lines={["Найди своё"]} d={len(36, 42)} size={90} />
        <Pill at={beat(1)} x={230} y={1250} d={len(36, 42)} dark>Цвет</Pill>
        <Pill at={beat(2)} x={840} y={1430} d={len(36, 42)} dark>Размер в наличии</Pill>
        <Pill at={beat(3)} x={260} y={1660} d={len(36, 42)}>Цена</Pill>
      </Seg>

      {/* 7. Карточка товара: цвета */}
      <Seg name="PDP" a={42} b={49}>
        <Stage bg="nc/s97.jpg" word="COLOR" d={len(42, 49)} />
        <Card d={len(42, 49)} ry={[11, -7]}>
          <Screen src="pdp" parts={[[0.4, 3.2, 2.2], [5.0, 6.0, 1.3], [7.3, 8.3, 1.3], [10.5, 11.5, 1.2]]} />
        </Card>
        <Head eyebrow="06 · Товар" lines={["Все цвета —", "в одно касание"]} d={len(42, 49)} />
        <Pill at={beat(0.8)} x={250} y={1300} d={len(42, 49)} dark>Галерея и видео</Pill>
        <Pill at={beat(3)} x={820} y={1560} d={len(42, 49)}>Black · Silver · Graphite</Pill>
      </Seg>

      <Seg name="Ins3" a={49} b={50}>
        <Inserts beats={1} shots={[{ src: "nc/s95.jpg", pos: "50% 22%" }]} />
      </Seg>

      {/* 8. Оплата частями */}
      <Seg name="Pay" a={50} b={56}>
        <Stage bg="nc/s161.jpg" word="SPLIT" d={len(50, 56)} />
        <Card d={len(50, 56)} x={600} ry={[-10, 6]}>
          <Screen src="pay" parts={[[0.3, 4.2, 1.3]]} />
        </Card>
        <Head eyebrow="07 · Оплата" lines={["Оплата частями"]} d={len(50, 56)} size={80} />
        <Big at={beat(1)} d={len(50, 56)} x={200} y={1200} to={4} pre="×" size={190} />
        <Pill at={beat(2)} x={250} y={1400} d={len(50, 56)} dark>Долями и Сплитом</Pill>
        <Pill at={beat(3.5)} x={830} y={1720} d={len(50, 56)}>Без переплат</Pill>
      </Seg>

      {/* 9. Избранное и корзина */}
      <Seg name="CartFav" a={56} b={59}>
        <Stage bg="nc/s200.jpg" word="WISHLIST" d={len(56, 59)} />
        <Card d={len(56, 59)} w={520} x={330} y={1170} ry={[12, 6]} rz={-2}>
          <Screen src="fav" parts={[[0.3, 5.6, 3.5]]} />
        </Card>
        <Card d={len(56, 59)} w={520} x={750} y={1200} ry={[-12, -6]} rz={2} delay={3}>
          <Screen src="cart" parts={[[0.2, 0.9, 1], [4.9, 6.1, 1]]} />
        </Card>
        <Head eyebrow="08 · Избранное" lines={["Избранное", "и корзина"]} d={len(56, 59)} />
      </Seg>

      {/* 10. Бонусы */}
      <Seg name="Bonus" a={59} b={62}>
        <Stage bg="nc/s122.jpg" word="BONUS" d={len(59, 62)} />
        <Card d={len(59, 62)} x={640} ry={[-9, 5]}>
          <Screen src="bonus" parts={[[0.6, 3.8, 2.2]]} />
        </Card>
        <Head eyebrow="09 · SOHO BONUS" lines={["Бонусы"]} d={len(59, 62)} size={90} />
        <Big at={2} d={len(59, 62)} x={230} y={1250} to={7} post="%" size={210} />
        <Pill at={beat(1)} x={240} y={1440} d={len(59, 62)} dark>с каждой покупки</Pill>
      </Seg>

      {/* пауза в треке → логотип на удар */}
      <Sequence name="Outro" from={bf(62)} durationInFrames={END - bf(62)} layout="none">
        <Outro />
      </Sequence>

      {/* свет, вспышки, «плёнка» */}
      <Flash at={[bf(0), bf(64)]} max={0.55} />
      <Flash at={[bf(4), bf(10), bf(18), bf(30), bf(36), bf(42), bf(50)]} max={0.18} dur={6} />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,.42) 100%)" }} />
      <Grain />
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
