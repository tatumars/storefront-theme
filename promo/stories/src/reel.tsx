import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { EASE, Grain, Logo, clamp } from "./ui";

/**
 * SOHOGIRLS — «Новый сайт», ролик v3 в эстетике fashion-референсов:
 * тёмная студия, жёсткий свет, склейки строго в долю, медленные проезды без тряски,
 * минимум текста, в финале — пауза и логотип на «бум».
 * Темп музыки 112.5 BPM: доля = 16 кадров, такт = 64 (см. music.py).
 */
export const BEAT = 16;
export const TL = { DROP: 64, FEAT: 320, CLIMAX: 576, STOP: 704, BOOM: 720, END: 840 };

// Шрифты: заголовки — широкий гротеск, текст — он же светлым начертанием.
// Если появятся лицензионные Heading Now 91 / Artegra Sans Extended — положить в public/ и поменять здесь.
export const HEAD = "Unbounded";
export const BODY = "Unbounded";
loadFont({ family: HEAD, url: staticFile("unbounded-cyrillic-wght-normal.woff2"), weight: "200 900", unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" });
loadFont({ family: HEAD, url: staticFile("unbounded-latin-wght-normal.woff2"), weight: "200 900", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" });

type ShotT = {
  at: number;
  d: number;
  src: string;
  kind?: "photo" | "screen" | "video";
  z?: [number, number]; // масштаб в начале/конце кадра — медленный «наезд»
  pos?: string; // точка фокуса (object-position)
  from?: number; // для видео: с какого кадра исходника
};

const GRADE_PHOTO = "grayscale(.28) contrast(1.16) brightness(.8) saturate(.9)";
const GRADE_SCREEN = "grayscale(.15) contrast(1.06) brightness(.86)";
const GRADE_VIDEO = "grayscale(.25) contrast(1.12) brightness(.82)";

const Shot: React.FC<{ s: ShotT }> = ({ s }) => {
  const f = useCurrentFrame();
  const [z0, z1] = s.z ?? [1.0, 1.05];
  const p = interpolate(f, [0, s.d], [0, 1], clamp);
  const sc = z0 + (z1 - z0) * p; // линейно — без рывков и «тряски»
  const kind = s.kind ?? "photo";
  const common: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: s.pos ?? "50% 35%",
    transform: `scale(${sc})`,
    transformOrigin: s.pos ?? "50% 35%",
  };
  return (
    <AbsoluteFill style={{ background: "#0b0b0b", overflow: "hidden" }}>
      {kind === "video" ? (
        <OffthreadVideo src={staticFile(s.src)} startFrom={s.from ?? 0} muted style={{ ...common, filter: GRADE_VIDEO }} />
      ) : (
        <Img src={staticFile(s.src)} style={{ ...common, filter: kind === "screen" ? GRADE_SCREEN : GRADE_PHOTO }} />
      )}
      {/* «жёсткий свет»: белый циклорамный фон превращается в серую студию с пятном света */}
      <AbsoluteFill
        style={{
          mixBlendMode: "multiply",
          background:
            kind === "screen"
              ? "radial-gradient(130% 90% at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)"
              : "radial-gradient(85% 60% at 38% 34%, rgba(255,255,255,1) 0%, rgba(150,150,150,1) 52%, rgba(40,40,40,1) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Строки текста: проявляются из лёгкого размытия, без прыжков. Межстрочный — плотный. */
const Reveal: React.FC<{
  lines: string[];
  start: number;
  end: number;
  size: number;
  weight?: number;
  family?: string;
  lh?: number;
  tracking?: string;
  upper?: boolean;
  align?: "left" | "center";
  stagger?: number;
}> = ({ lines, start, end, size, weight = 500, family = HEAD, lh = 1.02, tracking = "-0.01em", upper = true, align = "center", stagger = 3 }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [end - 6, end], [1, 0], clamp);
  return (
    <div style={{ fontFamily: family, fontSize: size, fontWeight: weight, lineHeight: lh, letterSpacing: tracking, textTransform: upper ? "uppercase" : "none", textAlign: align, color: "#fff", opacity: out }}>
      {lines.map((l, i) => {
        const p = interpolate(f, [start + i * stagger, start + i * stagger + 16], [0, 1], { ...clamp, easing: EASE });
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 0.18}em)`, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, whiteSpace: "nowrap" }}>
            {l}
          </div>
        );
      })}
    </div>
  );
};

// ─────────────── монтаж ───────────────
const SHOTS: ShotT[] = [
  // вступление: тёмное видео FLUFF, руки по фактуре
  { at: 0, d: 64, src: "vid/sg_feature.mp4", kind: "video", from: 0, z: [1.08, 1.12], pos: "50% 45%" },
  // дроп — портреты и детали новой коллекции, склейка в долю
  { at: 64, d: 32, src: "nc/s109.jpg", z: [1.12, 1.06], pos: "50% 22%" },
  { at: 96, d: 32, src: "nc/s94.jpg", z: [1.0, 1.05], pos: "50% 22%" },
  { at: 128, d: 32, src: "nc/s12.jpg", z: [1.02, 1.07], pos: "50% 55%" },
  { at: 160, d: 16, src: "nc/s114.jpg", z: [1.3, 1.36], pos: "40% 45%" },
  { at: 176, d: 16, src: "nc/s40.jpg", z: [1.04, 1.08], pos: "50% 20%" },
  { at: 192, d: 32, src: "vid/sg_video_kurtka-fluff-graphite.mp4", kind: "video", from: 60, z: [1.02, 1.06], pos: "50% 30%" },
  { at: 224, d: 32, src: "nc/s161.jpg", z: [1.06, 1.0], pos: "50% 20%" },
  { at: 256, d: 32, src: "nc/s91.jpg", z: [1.0, 1.05], pos: "50% 60%" },
  { at: 288, d: 32, src: "nc/s69.jpg", z: [1.05, 1.1], pos: "50% 25%" },
  // сайт: экран → образ, по 2 доли
  { at: 320, d: 32, src: "shots/m-v-looks.png", kind: "screen", z: [1.44, 1.48], pos: "50% 100%" },
  { at: 352, d: 32, src: "nc/s169.jpg", z: [1.03, 1.08], pos: "50% 55%" },
  { at: 384, d: 32, src: "shots/m-pdp-top.png", kind: "screen", z: [1.0, 1.04], pos: "50% 0%" },
  { at: 416, d: 32, src: "nc/s97.jpg", z: [1.04, 1.09], pos: "50% 30%" },
  { at: 448, d: 32, src: "shots/m-new-top.png", kind: "screen", z: [1.0, 1.04], pos: "50% 0%" },
  { at: 480, d: 32, src: "nc/s135.jpg", z: [1.06, 1.1], pos: "50% 20%" },
  { at: 512, d: 32, src: "nc/s198.jpg", z: [1.02, 1.07], pos: "50% 25%" },
  { at: 544, d: 32, src: "nc/s122.jpg", z: [1.08, 1.03], pos: "50% 22%" },
  // кульминация — быстрее, по доле
  { at: 576, d: 16, src: "nc/s2.jpg", z: [1.08, 1.11], pos: "50% 20%" },
  { at: 592, d: 16, src: "nc/s176.jpg", z: [1.08, 1.11], pos: "50% 25%" },
  { at: 608, d: 16, src: "nc/s59.jpg", z: [1.08, 1.11], pos: "50% 20%" },
  { at: 624, d: 16, src: "nc/s18.jpg", z: [1.08, 1.11], pos: "50% 25%" },
  { at: 640, d: 16, src: "nc/s200.jpg", z: [1.06, 1.09], pos: "50% 22%" },
  { at: 656, d: 16, src: "nc/s111.jpg", z: [1.06, 1.09], pos: "50% 25%" },
  { at: 672, d: 16, src: "nc/s95.jpg", z: [1.06, 1.09], pos: "50% 22%" },
  { at: 688, d: 16, src: "vid/sg_feature.mp4", kind: "video", from: 120, z: [1.1, 1.12], pos: "50% 45%" },
];

const FEATURES = [
  { at: 320, t: ["Собери", "образ"], b: "Весь образ — в корзину в одно касание" },
  { at: 384, t: ["Оплата", "частями"], b: "Долями и Сплитом — 4 платежа без переплат" },
  { at: 448, t: ["Найди", "своё"], b: "Фильтры по размеру, цвету и цене" },
  { at: 512, t: ["Soho", "bonus"], b: "До 7% бонусами с каждой покупки" },
];

const Feature: React.FC<{ t: string[]; b: string }> = ({ t, b }) => {
  const f = useCurrentFrame();
  const pb = interpolate(f, [10, 26], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [58, 64], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.62) 78%, rgba(0,0,0,.7) 100%)" }} />
      <div style={{ position: "absolute", left: 84, right: 84, top: 1150 }}>
        <Reveal lines={t} start={2} end={64} size={112} align="left" />
        <div style={{ marginTop: 20, fontFamily: BODY, fontWeight: 300, fontSize: 34, lineHeight: 1.2, letterSpacing: "0.01em", color: "rgba(255,255,255,.86)", maxWidth: 760, opacity: pb * out, transform: `translateY(${(1 - pb) * 10}px)` }}>
          {b}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Небольшой знак SOHOGIRLS по центру — как подпись бренда в референсах */
const Mark: React.FC<{ start: number; end: number; width?: number }> = ({ start, end, width = 420 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 18], [0, 1], { ...clamp, easing: EASE });
  const o = interpolate(f, [end - 6, end], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: p * o, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>
        <Logo width={width} color="#fff" />
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame(); // от BOOM
  const p = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: EASE });
  const q = interpolate(f, [12, 30], [0, 1], { ...clamp, easing: EASE });
  const fl = interpolate(f, [0, 12], [0.22, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#050505", alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: p, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined, transform: `scale(${1.04 - 0.04 * p + 0.02 * (f / 120)})` }}>
        <Logo width={600} color="#fff" />
      </div>
      <div style={{ marginTop: 38, opacity: q, fontFamily: HEAD, fontWeight: 400, fontSize: 30, letterSpacing: "0.32em", color: "rgba(255,255,255,.88)", textTransform: "uppercase", paddingLeft: "0.32em" }}>
        Новый сайт
      </div>
      <div style={{ marginTop: 12, opacity: q * 0.7, fontFamily: BODY, fontWeight: 300, fontSize: 30, letterSpacing: "0.06em", color: "#fff" }}>sohogirls.ru</div>
      <AbsoluteFill style={{ background: "#fff", opacity: fl }} />
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  const fadeIn = interpolate(f, [0, 18], [1, 0], clamp);
  const fadeOut = interpolate(f, [TL.END - 14, TL.END], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={s.d} layout="none">
          <Shot s={s} />
        </Sequence>
      ))}

      {/* вступление: знак бренда */}
      <Sequence from={0} durationInFrames={64} layout="none">
        <Mark start={8} end={63} width={380} />
      </Sequence>

      {/* дроп: главное сообщение */}
      <Sequence from={TL.DROP} durationInFrames={124} layout="none">
        <AbsoluteFill style={{ background: "radial-gradient(70% 40% at 50% 50%, rgba(0,0,0,.35), rgba(0,0,0,0))" }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <Reveal lines={["Новый", "сайт"]} start={1} end={124} size={150} stagger={4} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={196} durationInFrames={124} layout="none">
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <Reveal lines={["sohogirls.ru"]} start={0} end={124} size={64} weight={400} tracking="0.02em" upper={false} />
        </AbsoluteFill>
      </Sequence>

      {FEATURES.map((x) => (
        <Sequence key={x.at} from={x.at} durationInFrames={64} layout="none">
          <Feature t={x.t} b={x.b} />
        </Sequence>
      ))}

      <Sequence from={TL.CLIMAX + 32} durationInFrames={TL.STOP - TL.CLIMAX - 32} layout="none">
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <Reveal lines={["Уже", "открыт"]} start={0} end={TL.STOP - TL.CLIMAX - 32} size={130} stagger={4} />
        </AbsoluteFill>
      </Sequence>

      {/* пауза в тишине → логотип на «бум» */}
      <Sequence from={TL.STOP} durationInFrames={TL.BOOM - TL.STOP} layout="none">
        <AbsoluteFill style={{ background: "#050505" }} />
      </Sequence>
      <Sequence from={TL.BOOM} durationInFrames={TL.END - TL.BOOM} layout="none">
        <Outro />
      </Sequence>

      {/* общая «плёнка»: виньетка, зерно */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,.45) 100%)" }} />
      <Grain />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(fadeIn, fadeOut), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
