import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { Grain, clamp } from "./ui";
import { LOGO_PATHS } from "./logo-path";

/** Общие слои роликов SOHOGIRLS: кадры коллекции, «парящие» экраны сайта, заголовки, выноски, логотип. */
export const FPS = 30;
export const HEAD = "Unbounded";
loadFont({ family: HEAD, url: staticFile("unbounded-cyrillic-wght-normal.woff2"), weight: "200 900", unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" });
loadFont({ family: HEAD, url: staticFile("unbounded-latin-wght-normal.woff2"), weight: "200 900", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" });

export const OUT_EXPO = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ───────────────────── базовые слои ─────────────────────
export const GRADE = "contrast(1.04)"; // естественный цвет: без обесцвечивания и затемнения

/** Кадр коллекции на весь экран: естественный цвет без фильтров, лёгкая виньетка по краям, медленное движение без потери резкости */
export const Shot: React.FC<{ src: string; d: number; video?: boolean; from?: number; z?: [number, number]; pos?: string; rate?: number }> = ({ src, d, video, from = 0, z = [1.03, 1.0], pos = "50% 30%", rate = 1 }) => {
  const f = useCurrentFrame();
  const sc = z[0] + (z[1] - z[0]) * (f / d);
  const st: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${sc})`, transformOrigin: pos };
  return (
    <AbsoluteFill style={{ background: "#0b0b0b", overflow: "hidden" }}>
      {video ? <OffthreadVideo src={staticFile(src)} startFrom={from} playbackRate={rate} muted style={st} /> : <Img src={staticFile(src)} style={st} />}
      <AbsoluteFill style={{ background: "radial-gradient(110% 75% at 50% 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,.22) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Живая запись сайта: куски [с, по, скорость] подряд */
export type Part = [number, number, number];
/** fit — растянуть/сжать скорость кусков, чтобы запись заняла ровно fit кадров (без белых «хвостов») */
export const Screen: React.FC<{ src: string; parts: Part[]; fit?: number }> = ({ src, parts, fit }) => {
  let at = 0;
  const raw = parts.reduce((s, [a, b, r]) => s + ((b - a) * FPS) / r, 0);
  const k = fit ? raw / (fit + 2) : 1;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {parts.map(([a, b, r0], i) => {
        const r = r0 * k;
        const len = Math.ceil(((b - a) * FPS) / r);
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
export const Stage: React.FC<{ bg: string; word: string; d: number }> = ({ bg, word, d }) => {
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
export const Card: React.FC<{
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
  // вёрстка в полном размере 1080 и уменьшение трансформом — видео не растягивается из мелкого слоя (нет мыла на весь экран)
  const K = 1080 / w;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - 540,
        top: cy - (h * K) / 2,
        width: 1080,
        height: h * K,
        opacity: op,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        transform: `perspective(${2400 * K}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rz}deg) scale(${sc / K})`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, borderRadius: rad * K, overflow: "hidden", background: "#fff", boxShadow: `0 ${70 * K}px ${140 * K}px ${-30 * K}px rgba(0,0,0,.75), 0 0 0 ${1.5 * K}px rgba(255,255,255,.16)` }}>
        {children}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${gl * 100 - 22}%, rgba(255,255,255,.28) ${gl * 100}%, rgba(255,255,255,0) ${gl * 100 + 22}%)`, pointerEvents: "none" }} />
      </div>
    </div>
  );
};

/** Заголовок: строки выезжают из-под маски; межстрочный плотный */
export const Head: React.FC<{ eyebrow?: string; lines: string[]; d: number; top?: number; size?: number; align?: "center" | "left"; delay?: number }> = ({ eyebrow, lines, d, top = 196, size, align = "center", delay = 2 }) => {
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
export const Pill: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; d: number; accent?: string; dark?: boolean }> = ({ at, x, y, children, d, accent = "#fff", dark }) => {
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
export const Big: React.FC<{ at: number; d: number; x: number; y: number; to: number; pre?: string; post?: string; size?: number }> = ({ at, d, x, y, to, pre = "", post = "", size = 200 }) => {
  const f = useCurrentFrame();
  const q = OUT_EXPO(interpolate(f, [at, at + 22], [0, 1], clamp));
  const out = interpolate(f, [d - 6, d], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: HEAD, fontWeight: 700, fontSize: size, color: "#fff", opacity: Math.min(1, q * 2) * out, letterSpacing: "-0.04em", textShadow: "0 20px 60px rgba(0,0,0,.6)" }}>
      {pre ? <span style={{ fontSize: size * 0.42, fontWeight: 600, letterSpacing: "-0.02em", marginRight: size * 0.06 }}>{pre}</span> : null}
      {Math.round(to * q)}
      {post}
    </div>
  );
};

/** Вырезанная вещь коллекции, парит рядом с экраном */
export const Float: React.FC<{ src: string; x: number; y: number; h: number; d: number; delay?: number; drift?: number; blur?: number }> = ({ src, x, y, h, d, delay = 0, drift = 60, blur = 0 }) => {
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
export const Flash: React.FC<{ at: number[]; dur?: number; max?: number }> = ({ at, dur = 8, max = 0.5 }) => {
  const f = useCurrentFrame();
  let o = 0;
  for (const a of at) if (f >= a && f < a + dur) o = Math.max(o, max * (1 - (f - a) / dur) ** 2);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, pointerEvents: "none" }} /> : null;
};


// ───────────────────── логотип-окно (вступление) ─────────────────────
/** Видео коллекции внутри букв логотипа; в последние 26 кадров камера пролетает сквозь букву */
export const LogoWindow: React.FC<{ d: number; sub: string; video?: string; from?: number; zoomTo?: { x: number; y: number } }> = ({ d, sub, video = "vid/sg_feature.mp4", from = 45, zoomTo = { x: 527, y: 127 } }) => {
  const f = useCurrentFrame();
  const appear = OUT_EXPO(interpolate(f, [4, 40], [0, 1], clamp));
  const zt = interpolate(f, [d - 26, d], [0, 1], { ...clamp, easing: (t) => t * t * t });
  const base = 900 / 1908;
  const s = (base * (1.25 - 0.25 * appear) + base * 0.06 * (f / d)) * Math.pow(70 / base, zt);
  const ax = 954 + (zoomTo.x - 954) * Math.min(1, zt * 2.2);
  const ay = 129 + (zoomTo.y - 129) * Math.min(1, zt * 2.2);
  const tr = `translate(${540 - s * ax} ${960 - s * ay}) scale(${s})`;
  const subq = OUT_EXPO(interpolate(f, [26, 46], [0, 1], clamp));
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
        <AbsoluteFill style={{ transform: `scale(${1.06 - 0.06 * (f / d)})`, filter: `brightness(${1.9 - 0.9 * zt}) contrast(1.1)` }}>
          <OffthreadVideo src={staticFile(video)} startFrom={from} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: appear * (1 - zt) }}>
        <path d={LOGO_PATHS[0]} transform={tr} fill="rgba(255,255,255,.06)" stroke="#fff" strokeOpacity={0.85} strokeWidth={2.5} vectorEffect="non-scaling-stroke" fillRule="evenodd" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontFamily: HEAD, fontSize: 30, fontWeight: 400, letterSpacing: "0.55em", paddingLeft: "0.55em", color: "#fff", textTransform: "uppercase", opacity: subq * 0.85 * (1 - zt), transform: `translateY(${(1 - subq) * 20}px)` }}>
        {sub}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────── финал: логотип прорисовывается контуром, на удар — заливка ─────────────────────
export const LogoOutro: React.FC<{ hit: number; line: string; cta?: string; bgFrom?: number }> = ({ hit, line, cta, bgFrom = 0 }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [2, hit], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 2 });
  const fill = interpolate(f, [hit, hit + 10], [0, 1], clamp);
  const bg = interpolate(f, [hit, hit + 24], [0, 1], clamp);
  const t1 = OUT_EXPO(interpolate(f, [hit + 10, hit + 28], [0, 1], clamp));
  const t2 = OUT_EXPO(interpolate(f, [hit + 22, hit + 40], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: bg * 0.9, transform: `scale(${1.25 - 0.1 * (f / 150)})`, filter: "blur(3px) brightness(.55) grayscale(.2)" }}>
        <OffthreadVideo src={staticFile("vid/sg_feature.mp4")} startFrom={bgFrom} playbackRate={0.85} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.4),rgba(0,0,0,.55) 45%,rgba(0,0,0,.9))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg viewBox="-10 -10 1928 278" style={{ width: 860, overflow: "visible", filter: `drop-shadow(0 0 ${36 * fill}px rgba(255,255,255,.35))`, transform: `scale(${1 + 0.03 * fill - 0.03 * fill * Math.min(1, Math.max(0, f - hit) / 30)})` }}>
          <path d={LOGO_PATHS[0]} fill="#fff" fillOpacity={fill} fillRule="evenodd" stroke="#fff" strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeOpacity={1 - fill * 0.8} />
        </svg>
        <div style={{ marginTop: 50, fontFamily: HEAD, fontWeight: 500, fontSize: 64, color: "#fff", opacity: t1, transform: `translateY(${(1 - t1) * 24}px)` }}>sohogirls.ru</div>
        <div style={{ marginTop: 18, fontFamily: HEAD, fontWeight: 400, fontSize: 26, letterSpacing: "0.3em", paddingLeft: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,.75)", opacity: t2 }}>{line}</div>
      </div>
      {cta ? <div style={{ position: "absolute", left: 0, right: 0, top: 1290, display: "flex", justifyContent: "center", opacity: t2, transform: `translateY(${(1 - t2) * 40}px)` }}>
        <div style={{ position: "relative", overflow: "hidden", height: 92, padding: "0 50px", borderRadius: 999, background: "#fff", color: "#0b0b0b", display: "flex", alignItems: "center", fontFamily: HEAD, fontSize: 26, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          {cta}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,transparent 35%,rgba(0,0,0,.12) 50%,transparent 65%)", transform: `translateX(${((f * 4) % 300) - 150}%)` }} />
        </div>
      </div> : null}
    </AbsoluteFill>
  );
};

/** Свет, «плёнка», затемнение в конце — поверх всего ролика */
export const Finish: React.FC<{ end: number }> = ({ end }) => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [end - 16, end], [0, 1], clamp);
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,.42) 100%)" }} />
      <Grain />
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut, pointerEvents: "none" }} />
    </>
  );
};
