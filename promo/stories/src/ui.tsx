import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import { LOGO_PATHS } from "./logo-path";

export const FONT = "Inter Tight";
export const INK = "#0b0b0b";
export const SOFT = "#f4f3f1";
export const MUTED = "#7a7a7a";
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

loadFont({
  family: FONT,
  url: staticFile("inter-tight-cyrillic.woff2"),
  weight: "300 600",
  unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116",
});
loadFont({
  family: FONT,
  url: staticFile("inter-tight-latin.woff2"),
  weight: "300 600",
  unicodeRange:
    "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
});

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 за `dur` кадров начиная с `start`, с мягким торможением */
export const useIn = (start: number, dur = 24) => {
  const f = useCurrentFrame();
  return interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: EASE });
};

export const useSpring = (start: number, damping = 18) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - start, fps, config: { damping, mass: 0.9 } });
};

/** Сцена: общий фон + плавное исчезновение в конце */
export const Scene: React.FC<{ bg?: string; color?: string; children: React.ReactNode }> = ({
  bg = "#fff",
  color = INK,
  children,
}) => (
  <AbsoluteFill style={{ background: bg, color, fontFamily: FONT, overflow: "hidden" }}>{children}</AbsoluteFill>
);

/** Строки заголовка выезжают снизу из-под маски, по очереди */
export const Lines: React.FC<{
  lines: string[];
  start: number;
  size: number;
  gap?: number;
  weight?: number;
  upper?: boolean;
  tracking?: string;
  style?: React.CSSProperties;
}> = ({ lines, start, size, gap = 5, weight = 400, upper = true, tracking = "-0.035em", style }) => {
  const f = useCurrentFrame();
  return (
    <div style={style}>
      {lines.map((l, i) => {
        const p = interpolate(f, [start + i * gap, start + i * gap + 26], [0, 1], { ...clamp, easing: EASE });
        return (
          <div key={i} style={{ overflow: "hidden", paddingTop: size * 0.16, marginTop: -size * 0.16, paddingBottom: size * 0.08, marginBottom: -size * 0.08 }}>
            <div
              style={{
                fontSize: size,
                lineHeight: 0.95,
                fontWeight: weight,
                letterSpacing: tracking,
                textTransform: upper ? "uppercase" : "none",
                translate: `0 ${(1 - p) * 110}%`,
              }}
            >
              {l}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Fade: React.FC<{ start: number; dur?: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  start,
  dur = 22,
  y = 30,
  style,
  children,
}) => {
  const p = useIn(start, dur);
  return <div style={{ opacity: p, translate: `0 ${(1 - p) * y}px`, ...style }}>{children}</div>;
};

export const Logo: React.FC<{ width: number; color?: string; reveal?: number; style?: React.CSSProperties }> = ({
  width,
  color = INK,
  reveal = 1,
  style,
}) => (
  <svg
    viewBox="0 0 1908 258"
    style={{ width, height: (width * 258) / 1908, display: "block", clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`, ...style }}
  >
    {LOGO_PATHS.map((d, i) => (
      <path key={i} d={d} fill={color} fillRule="evenodd" />
    ))}
  </svg>
);

/** Телефон: рамка + экран, внутри — скриншот (src) со сдвигом scroll (в пикселях экрана) */
export const Phone: React.FC<{
  width: number;
  src?: string;
  scroll?: number;
  dark?: boolean;
  gloss?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ width, src, scroll = 0, dark = false, gloss, style, children }) => {
  const pad = width * 0.028;
  const scr = width - pad * 2;
  return (
    <div
      style={{
        width,
        aspectRatio: "390 / 664",
        borderRadius: width * 0.11,
        padding: pad,
        background: "#111",
        boxShadow: dark
          ? "0 60px 120px -30px rgba(0,0,0,.9), inset 0 0 0 3px #3a3a3a"
          : "0 70px 120px -40px rgba(0,0,0,.45), inset 0 0 0 3px #2a2a2a",
        position: "relative",
        ...style,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: width * 0.085, overflow: "hidden", background: "#fff", position: "relative" }}>
        {src ? (
          <>
            {/* скрытая копия — Remotion ждёт загрузку картинки до кадра */}
            <Img src={staticFile(src)} style={{ position: "absolute", width: 2, height: 2, opacity: 0 }} />
            {/* видимый кусок скриншота — фоном, без огромного слоя */}
            <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile(src)})`, backgroundSize: `${scr}px auto`, backgroundPosition: `0 ${-scroll}px`, backgroundRepeat: "no-repeat" }} />
          </>
        ) : null}
        <div style={{ position: "absolute", left: 0, top: -scroll, width: scr }}>{children}</div>
        {gloss !== undefined ? (
          <div style={{ position: "absolute", inset: "-20%", background: "linear-gradient(110deg,transparent 42%,rgba(255,255,255,.55) 50%,transparent 58%)", translate: `${gloss}% 0`, mixBlendMode: "soft-light", pointerEvents: "none" }} />
        ) : null}
      </div>
    </div>
  );
};

export const Chip: React.FC<{ text: string; start: number; dark?: boolean; style?: React.CSSProperties }> = ({ text, start, dark, style }) => {
  const s = useSpring(start, 14);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        height: 84,
        padding: "0 34px",
        borderRadius: 999,
        background: dark ? "#262626" : "#fff",
        color: dark ? "#fff" : INK,
        boxShadow: dark ? "inset 0 0 0 1.5px rgba(255,255,255,.25)" : "0 20px 50px -18px rgba(0,0,0,.28)",
        fontSize: 36,
        letterSpacing: "-0.01em",
        opacity: Math.min(1, s * 1.4),
        scale: `${0.6 + 0.4 * s}`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Полоски сверху, как в stories: показывает номер сцены */
export const Eyebrow: React.FC<{ text: string; start?: number; color?: string }> = ({ text, start = 4, color = MUTED }) => (
  <Fade start={start} y={14}>
    <div style={{ fontSize: 30, letterSpacing: "0.22em", textTransform: "uppercase", color }}>{text}</div>
  </Fade>
);

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.06,
        mixBlendMode: "overlay",
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
        backgroundPosition: `${(f * 37) % 240}px ${(f * 53) % 240}px`,
      }}
    />
  );
};
