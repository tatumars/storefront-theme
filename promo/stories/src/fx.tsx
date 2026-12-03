import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { EASE, FONT, clamp } from "./ui";

/** Темп музыки: 120 BPM при 30 fps → доля = 15 кадров, такт = 60 */
export const BEAT = 15;
export const BAR = 60;

/** Сцены монтажа (кадры). Музыка (music.py) использует те же точки склеек. */
export const TIMELINE = [
  { id: "Intro", d: 300 },
  { id: "Mobile", d: 240 },
  { id: "Looks", d: 240 },
  { id: "Pay", d: 180 },
  { id: "Find", d: 180 },
  { id: "Bonus", d: 180 },
  { id: "Outro", d: 240 },
];
export const STARTS = TIMELINE.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + TIMELINE[i - 1].d : 0], []);
export const TOTAL = TIMELINE.reduce((a, s) => a + s.d, 0);

/** Затухающий импульс на каждой доле в промежутке [from, to) */
export const beatPulse = (f: number, from: number, to: number, decay = 3.5) =>
  f < from || f >= to ? 0 : Math.exp(-((f - from) % BEAT) / decay);

/** Текст по буквам: каждая буква выезжает, проявляется из размытия и доворачивается */
export const Letters: React.FC<{
  text: string;
  start: number;
  size: number;
  stagger?: number;
  dur?: number;
  weight?: number;
  color?: string;
  tracking?: string;
  upper?: boolean;
  style?: React.CSSProperties;
}> = ({ text, start, size, stagger = 1.6, dur = 20, weight = 400, color, tracking = "-0.035em", upper = true, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, lineHeight: 0.95, fontWeight: weight, letterSpacing: tracking, textTransform: upper ? "uppercase" : "none", whiteSpace: "nowrap", color, ...style }}>
      {[...text].map((ch, i) => {
        const p = interpolate(f, [start + i * stagger, start + i * stagger + dur], [0, 1], { ...clamp, easing: EASE });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: Math.min(1, p * 1.6),
              translate: `0 ${(1 - p) * 0.55}em`,
              rotate: `${(1 - p) * 10}deg`,
              filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined,
            }}
          >
            {ch === " " ? " " : ch}
          </span>
        );
      })}
    </div>
  );
};

export const Title: React.FC<{ lines: string[]; start: number; size: number; gap?: number; color?: string; style?: React.CSSProperties }> = ({
  lines,
  start,
  size,
  gap = 6,
  color,
  style,
}) => (
  <div style={style}>
    {lines.map((l, i) => (
      <Letters key={i} text={l} start={start + i * gap} size={size} color={color} style={{ paddingTop: size * 0.12 }} />
    ))}
  </div>
);

/** Огромная бегущая строка с контуром — фон «как в fashion-рекламе» */
export const Marquee: React.FC<{ text: string; top: number; size: number; speed?: number; color?: string; opacity?: number; filled?: boolean }> = ({
  text,
  top,
  size,
  speed = 5,
  color = "#000",
  opacity = 0.08,
  filled = false,
}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        whiteSpace: "nowrap",
        fontFamily: FONT,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "-0.04em",
        textTransform: "uppercase",
        color: filled ? color : "transparent",
        WebkitTextStroke: filled ? undefined : `2px ${color}`,
        opacity,
        translate: `${-300 - f * speed}px 0`,
      }}
    >
      {Array(6).fill(text).join("  ·  ")}
    </div>
  );
};

/** Пылинки / снег в луче света */
export const Dust: React.FC<{ n?: number; color?: string; seed?: string; opacity?: number }> = ({ n = 46, color = "#fff", seed = "d", opacity = 0.7 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`${seed}x${i}`) * 1080;
        const y0 = random(`${seed}y${i}`) * 2100;
        const sp = 0.4 + random(`${seed}s${i}`) * 1.4;
        const sz = 2 + random(`${seed}z${i}`) * 6;
        const y = ((y0 - f * sp) % 2100 + 2100) % 2100 - 90;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (12 + i % 9) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(f / 40 + i) * 20,
              top: y,
              width: sz,
              height: sz,
              borderRadius: sz,
              background: color,
              opacity: opacity * tw * (sz > 6 ? 0.5 : 1),
              filter: sz > 6 ? "blur(2px)" : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Тёплый световой блик (light leak), плывёт по кадру */
export const Leak: React.FC<{ opacity?: number; hue?: string; seed?: number }> = ({ opacity = 0.35, hue = "255,170,110", seed = 0 }) => {
  const f = useCurrentFrame() + seed * 37;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity }}>
      <div
        style={{
          position: "absolute",
          width: 1400,
          height: 1400,
          left: -500 + Math.sin(f / 50) * 260,
          top: -400 + Math.cos(f / 60) * 300,
          background: `radial-gradient(closest-side, rgba(${hue},.9), rgba(${hue},0))`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          right: -560 + Math.cos(f / 45) * 200,
          bottom: -300 + Math.sin(f / 55) * 260,
          background: "radial-gradient(closest-side, rgba(255,235,210,.6), rgba(255,235,210,0))",
        }}
      />
    </AbsoluteFill>
  );
};

/** Вспышка на склейке */
export const Flash: React.FC<{ at: number[]; dur?: number; max?: number; color?: string }> = ({ at, dur = 8, max = 0.75, color = "#fff" }) => {
  const f = useCurrentFrame();
  let o = 0;
  for (const a of at) if (f >= a && f < a + dur) o = Math.max(o, max * (1 - (f - a) / dur) ** 2);
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} /> : null;
};

/** Вход/выход сцены: быстрый «наезд» из размытия и уход с ускорением */
export const SceneFX: React.FC<{ d: number; children: React.ReactNode }> = ({ d, children }) => {
  const f = useCurrentFrame();
  const i = interpolate(f, [0, 12], [1, 0], { ...clamp, easing: EASE });
  const o = interpolate(f, [d - 7, d], [0, 1], { ...clamp, easing: (t) => t * t });
  const sc = 1 + 0.14 * i + 0.08 * o;
  const bl = 18 * i + 12 * o;
  return (
    <AbsoluteFill style={{ scale: `${sc}`, filter: bl > 0.3 ? `blur(${bl}px)` : undefined }}>{children}</AbsoluteFill>
  );
};

/** Число, которое «прокручивается» к значению */
export const fmt = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** 3D-подложка: перспектива + поворот */
export const Tilt: React.FC<{ rx?: number; ry?: number; rz?: number; persp?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  rx = 0,
  ry = 0,
  rz = 0,
  persp = 2200,
  style,
  children,
}) => (
  // 3D без preserve-3d: перспектива внутри transform самого элемента (стабильно рендерится в Chrome)
  <div style={style}>
    <div style={{ transform: `perspective(${persp}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` }}>{children}</div>
  </div>
);
