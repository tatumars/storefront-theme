import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Chip, EASE, Eyebrow, Fade, INK, MUTED, Phone, SOFT, Scene, Grain, clamp, useIn, useSpring } from "./ui";
import { BEAT, Dust, Leak, Letters, Marquee, Title, Tilt, fmt } from "./fx";
import { LOGO_PATHS } from "./logo-path";

const L = 80;
const TOP = 200;

/* ═════════════ 1. ИНТРО: тизер → монтаж под бит → логотип-окно → «Новый сайт» ═════════════ */
const SHOTS: { v?: string; p?: string; from?: number; word: string }[] = [
  { v: "vid/sg_video_kurtka-fluff-graphite.mp4", from: 30, word: "Новый" },
  { p: "ph/1952297521_0_l.webp", word: "сайт" },
  { v: "vid/sg_video_kurtka-fluff-silver-mist.mp4", from: 60, word: "Новые" },
  { p: "ph/471577921_0_l.webp", word: "образы" },
  { v: "vid/sg_video_kurtka-short-cream.mp4", from: 150, word: "Новый" },
  { p: "ph/1939204849_0_l.webp", word: "опыт" },
  { p: "ph/492738226_0_l.webp", word: "soho" },
  { v: "vid/sg_video_kurtka-fluff-black.mp4", from: 90, word: "girls" },
];
const ZOOM_TO = { x: 527, y: 127 }; // самая «толстая» точка в букве логотипа

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const line = interpolate(f, [4, 34], [0, 1], { ...clamp, easing: EASE });
  const lineOut = interpolate(f, [48, 60], [0, 1], { ...clamp, easing: (t) => t * t });
  const slam = useSpring(180, 13);
  const zt = interpolate(f, [222, 252], [0, 1], { ...clamp, easing: (t) => t * t * t });
  const base = 980 / 1908;
  const s = (base + (1 - slam) * 1.1) * Math.pow(70 / base, zt);
  const ax = 954 + (ZOOM_TO.x - 954) * Math.min(1, zt * 2.2);
  const ay = 129 + (ZOOM_TO.y - 129) * Math.min(1, zt * 2.2);
  const clipped = f < 252;
  const tail1 = useIn(248, 14);
  return (
    <Scene bg="#000" color="#fff">
      {f < 60 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 1 - lineOut }}>
          <Letters text="Winter 26" start={10} size={46} stagger={2} tracking="0.4em" style={{ marginBottom: 44, opacity: 0.9 }} />
          <div style={{ width: 760 * line * (1 + lineOut * 0.6), height: 2, background: "#fff" }} />
          <Letters text="sohogirls.ru" start={22} size={40} stagger={1.5} upper={false} tracking="0.2em" style={{ marginTop: 44, opacity: 0.7 }} />
        </AbsoluteFill>
      ) : null}
      {SHOTS.map((sh, k) => {
        const st = 60 + k * BEAT;
        const lf = f - st;
        if (lf < 0 || lf >= BEAT) return null;
        const z = interpolate(lf, [0, BEAT], [1.28, 1.08], { ...clamp, easing: EASE });
        return (
          <AbsoluteFill key={k}>
            <AbsoluteFill style={{ scale: `${z}`, rotate: `${k % 2 ? 1.2 : -1.2}deg` }}>
              {sh.v ? (
                <Sequence from={st} durationInFrames={BEAT} layout="none">
                  <OffthreadVideo src={staticFile(sh.v)} startFrom={sh.from} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Sequence>
              ) : (
                <Img src={staticFile(sh.p!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              )}
            </AbsoluteFill>
            <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 50%,rgba(0,0,0,.45),rgba(0,0,0,.15) 70%,rgba(0,0,0,.35))" }} />
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textShadow: "0 0 50px rgba(0,0,0,.55), 0 4px 18px rgba(0,0,0,.35)" }}>
              <Letters text={sh.word} start={st} size={210} stagger={0.7} dur={8} color="#fff" />
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}
      {f >= 180 ? (
        <>
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <defs>
              <clipPath id="sg-logo-clip" clipPathUnits="userSpaceOnUse">
                <path d={LOGO_PATHS[0]} transform={`translate(${540 - s * ax} ${960 - s * ay}) scale(${s})`} />
              </clipPath>
            </defs>
          </svg>
          <AbsoluteFill style={{ clipPath: clipped ? "url(#sg-logo-clip)" : undefined }}>
            <AbsoluteFill style={{ scale: `${interpolate(f, [180, 300], [1.25, 1.05], clamp)}`, filter: `brightness(${interpolate(f, [236, 256], [2.1, 1], clamp)}) contrast(1.1)` }}>
              <Sequence from={180} layout="none">
                <OffthreadVideo src={staticFile("sg_feature.mp4")} startFrom={45} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </Sequence>
            </AbsoluteFill>
          </AbsoluteFill>
          {clipped ? (
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - zt }}>
              <path d={LOGO_PATHS[0]} transform={`translate(${540 - s * ax} ${960 - s * ay}) scale(${s})`} fill="rgba(255,255,255,.08)" stroke="#fff" strokeOpacity={0.85} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
            </svg>
          ) : null}
          {clipped ? (
            <Letters text="новый сайт" start={192} size={40} stagger={1.2} tracking="0.5em" style={{ position: "absolute", left: 0, right: 0, top: 1140, textAlign: "center", opacity: 1 - zt }} />
          ) : null}
          {f >= 248 ? (
            <>
              <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,.85) 80%)", opacity: tail1 }} />
              <div style={{ position: "absolute", left: L, bottom: 470 }}>
                <Letters text="sohogirls.ru · winter 26" start={250} size={30} stagger={0.8} tracking="0.22em" style={{ opacity: 0.75, marginBottom: 24 }} />
                <Title lines={["Новый", "сайт"]} start={254} size={240} gap={6} />
              </div>
            </>
          ) : null}
        </>
      ) : null}
      <Dust n={30} opacity={f >= 180 && f < 252 ? 0.6 : 0} seed="intro" />
      <Grain />
    </Scene>
  );
};

/* ═════════════ 2. ВСЁ С ТЕЛЕФОНА: 3D-телефон, прокрутка в такт ═════════════ */
const PW = 600;
const K = (PW - PW * 0.028 * 2) / 390;
const at = (css: number) => css * K;
export const Mobile: React.FC = () => {
  const f = useCurrentFrame();
  const enter = useSpring(4, 15);
  const back = useSpring(14, 18);
  const st = [0, 608, 1789, 2471].map(at);
  const scroll = interpolate(f, [0, 42, 62, 102, 122, 162, 182], [0, 0, st[1], st[1], st[2], st[2], st[3]], { ...clamp, easing: EASE });
  const ry = -14 * (1 - enter) - 9 + Math.sin(f / 38) * 6;
  const rx = 38 * (1 - enter) + 7 + Math.cos(f / 47) * 2;
  return (
    <Scene bg={SOFT}>
      <Marquee text="mobile first" top={1430} size={300} speed={6} opacity={0.07} />
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="01 · Сделан для телефона" />
        <Title lines={["Всё —", "с телефона"]} start={6} size={124} />
      </div>
      <Tilt ry={-28} rx={6} style={{ position: "absolute", right: -60, top: 760 + Math.sin(f / 30) * 14 + (1 - back) * 900, filter: "blur(4px)", opacity: 0.85 }}>
        <Phone width={380} src="shots/m-pdp-top.png" />
      </Tilt>
      <div style={{ position: "absolute", left: 160, top: 1650, width: 760, height: 90, borderRadius: "50%", background: "rgba(0,0,0,.28)", filter: "blur(40px)", opacity: enter }} />
      <Tilt rx={rx} ry={ry} style={{ position: "absolute", left: (1080 - PW) / 2 - 30, top: 590, translate: `0 ${(1 - enter) * 1000}px` }}>
        <Phone width={PW} src="shots/m-home.png" scroll={scroll} gloss={interpolate(f, [20, 70, 150, 200], [-80, 80, -80, 80], clamp)}>
          <div style={{ position: "absolute", left: 0, top: at(698), width: at(390), height: at(585) }}>
            <OffthreadVideo src={staticFile("sg_feature.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </Phone>
      </Tilt>
      <Chip text="▶  Видео товара" start={60} style={{ position: "absolute", left: 40, top: 1000, translate: `0 ${Math.sin(f / 20) * 8}px` }} />
      <Chip text="Собери образ" start={120} style={{ position: "absolute", right: 40, top: 1180, translate: `0 ${Math.sin(f / 22 + 1) * 8}px` }} />
      <Chip text="Новинки первыми" start={180} style={{ position: "absolute", left: 40, top: 1360, translate: `0 ${Math.sin(f / 24 + 2) * 8}px` }} />
      <Leak opacity={0.18} />
    </Scene>
  );
};

/* ═════════════ 3. СОБЕРИ ОБРАЗ: 3D-карусель, образ летит в корзину ═════════════ */
const LOOKS: [string, string][] = [
  ["cut_1869546945_0", "Light Grey"],
  ["cut_1880217289_0", "Grid Cocoa"],
  ["cut_1952297521_2", "Warm Chocolate"],
  ["cut_1939204849_1", "Velvet Grey"],
  ["cut_1917853153_0", "Warm Graphite"],
  ["cut_1947768393_0", "Warm Black"],
  ["cut_1869551961_0", "Dark Blue"],
];
export const ADD = [52, 112, 172]; // нажатия «в корзину»
export const Looks: React.FC = () => {
  const f = useCurrentFrame();
  const s1 = useSpring(60, 14), s2 = useSpring(120, 14), s3 = useSpring(180, 14);
  const idx = 1 + s1 + s2 + s3;
  const step = [60, 120, 180].filter((t) => f >= t).length;
  const cur = 1 + step;
  const adds = ADD.filter((t) => f >= t + 12).length;
  const lastAdd = ADD[Math.max(0, adds - 1)] + 12;
  const badge = useSpring(lastAdd, 8);
  const btnIn = useIn(24);
  const press = ADD.reduce((m, t) => Math.max(m, interpolate(f, [t, t + 4, t + 12], [0, 1, 0], clamp)), 0);
  return (
    <Scene bg={SOFT}>
      <Marquee text="try the look" top={860} size={330} speed={7} opacity={0.08} />
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="02 · Try the look" />
        <Title lines={["Собери", "образ"]} start={6} size={150} />
      </div>
      <div style={{ position: "absolute", right: L, top: TOP + 20, width: 124, height: 124, borderRadius: 62, background: "#fff", display: "grid", placeItems: "center", boxShadow: "0 24px 60px -20px rgba(0,0,0,.35)", scale: `${1 + 0.18 * (adds ? Math.sin(Math.min(1, badge) * Math.PI) : 0)}` }}>
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="1.5"><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
        {adds > 0 ? (
          <div style={{ position: "absolute", right: -8, top: -8, minWidth: 58, height: 58, borderRadius: 29, background: INK, color: "#fff", display: "grid", placeItems: "center", fontSize: 30, scale: `${0.3 + 0.7 * badge}` }}>{adds * 3}</div>
        ) : null}
      </div>
      {ADD.map((t) => {
        const p = interpolate(f, [t + 2, t + 14], [0, 1], { ...clamp, easing: EASE });
        if (p <= 0 || p >= 1) return null;
        const x = 540 + (862 - 540) * p;
        const y = 1740 - (1740 - 300) * p - Math.sin(p * Math.PI) * 180;
        return <div key={t} style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: INK, color: "#fff", display: "grid", placeItems: "center", fontSize: 28, scale: `${1 - p * 0.4}` }}>+3</div>;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, height: 960, perspective: 1800 }}>
        {LOOKS.map(([src], i) => {
          const d = i - idx;
          const ad = Math.abs(d);
          return (
            <div
              key={src}
              style={{
                position: "absolute",
                left: 540,
                bottom: 0,
                transform: `translateX(calc(-50% + ${d * 360}px)) translateZ(${-ad * 260}px) rotateY(${-d * 28}deg)`,
                transformOrigin: "50% 100%",
                opacity: interpolate(ad, [0, 1.3, 2.6], [1, 0.8, 0], clamp),
                filter: `blur(${interpolate(ad, [0, 1, 2], [0, 4, 9], clamp)}px)`,
                zIndex: 10 - Math.round(ad),
              }}
            >
              <Img src={staticFile(`cut/${src}.webp`)} style={{ height: 900, display: "block", filter: "drop-shadow(0 40px 40px rgba(0,0,0,.18))" }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1586, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <Letters key={cur} text={LOOKS[cur][1]} start={[0, 60, 120, 180][step] + 4} size={44} stagger={1} dur={14} tracking="0.06em" />
        <div style={{ height: 92, padding: "0 46px", borderRadius: 999, background: INK, color: "#fff", display: "flex", alignItems: "center", fontSize: 30, letterSpacing: "0.12em", textTransform: "uppercase", opacity: btnIn, scale: `${1 - 0.08 * press}`, overflow: "hidden", position: "relative" }}>
          Весь образ в корзину&nbsp;&nbsp;+
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%)", translate: `${((f * 4) % 300) - 150}% 0` }} />
        </div>
      </div>
    </Scene>
  );
};

/* ═════════════ 4. ПЛАТИ ЧАСТЯМИ: карточка разворачивается, сумма делится на 4 ═════════════ */
const SEGS = ["сегодня", "через 2 нед", "через 4 нед", "через 6 нед"];
const Seg: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const t0 = 105 + i * BEAT;
  const p = interpolate(f, [t0, t0 + 9], [0, 1], { ...clamp, easing: EASE });
  const dot = useSpring(t0 + 6, 9);
  return (
    <div>
      <div style={{ height: 10, borderRadius: 5, background: "#e6e6e6", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${p * 100}%`, background: INK }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 16 }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: INK, scale: `${dot}`, display: "grid", placeItems: "center", flex: "none" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5"><path d="M5 12l5 5 9-10" /></svg>
        </div>
        <div style={{ fontSize: 22, color: MUTED, opacity: 0.4 + 0.6 * p, whiteSpace: "nowrap" }}>{SEGS[i]}</div>
      </div>
      <div style={{ fontSize: 32, marginTop: 6, opacity: 0.3 + 0.7 * p }}>5 748 ₽</div>
    </div>
  );
};
export const Pay: React.FC = () => {
  const f = useCurrentFrame();
  const card = useSpring(16, 15);
  const phoneIn = useSpring(6, 18);
  const count = interpolate(f, [52, 84], [22990, 5748], { ...clamp, easing: EASE });
  const x4 = useSpring(84, 10);
  const stamp = useSpring(96, 11);
  return (
    <Scene bg="#fff">
      <div style={{ position: "absolute", right: -120, bottom: 120, fontSize: 1000, lineHeight: 0.8, letterSpacing: "-0.08em", color: "transparent", WebkitTextStroke: "3px #000", opacity: 0.06, scale: `${interpolate(f, [0, 180], [1.1, 1], clamp)}` }}>×4</div>
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="03 · Оплата частями" />
        <Title lines={["Плати", "частями"]} start={4} size={150} />
        <Fade start={22} style={{ marginTop: 26 }}>
          <div style={{ fontSize: 42, lineHeight: 1.3, color: MUTED }}>Долями и Сплит — прямо<br />в карточке товара</div>
        </Fade>
      </div>
      <Tilt ry={22 - 6 * Math.sin(f / 40)} rx={4} rz={-4} style={{ position: "absolute", left: 40, top: 820, translate: `${(1 - phoneIn) * -800}px 0` }}>
        <Phone width={440} src="shots/m-pdp-top.png" gloss={interpolate(f, [10, 70], [-80, 80], clamp)} />
      </Tilt>
      <Tilt ry={-(1 - card) * 75 - 8 + Math.sin(f / 36) * 4} rx={6 + Math.cos(f / 44) * 2} style={{ position: "absolute", left: 230, right: 40, top: 1100, translate: `${(1 - card) * 500}px 0` }}>
        <div style={{ background: "#fff", borderRadius: 44, padding: "46px 48px 50px", boxShadow: "0 70px 130px -40px rgba(0,0,0,.4), 0 0 0 1.5px #ececec" }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 34 }}>
            {["Долями", "Сплит"].map((t, i) => (
              <div key={t} style={{ height: 66, padding: "0 30px", borderRadius: 999, display: "flex", alignItems: "center", fontSize: 30, background: i ? "#fff" : INK, color: i ? INK : "#fff", boxShadow: "inset 0 0 0 1.5px #ddd" }}>{t}</div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 22, height: 100 }}>
            <div style={{ fontSize: 92, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{fmt(count)} ₽</div>
            <div style={{ fontSize: 56, color: MUTED, scale: `${x4}`, opacity: Math.min(1, x4) }}>× 4</div>
          </div>
          <div style={{ marginTop: 18, display: "inline-block", padding: "10px 24px", borderRadius: 999, background: INK, color: "#fff", fontSize: 28, scale: `${2.2 - 1.2 * stamp}`, rotate: `${-12 + 9 * stamp}deg`, opacity: Math.min(1, stamp * 2) }}>без переплат</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginTop: 40 }}>
            {[0, 1, 2, 3].map((i) => <Seg key={i} i={i} />)}
          </div>
        </div>
      </Tilt>
    </Scene>
  );
};

/* ═════════════ 5. НАЙДЁШЬ СВОЁ: фильтры прилетают в такт, сердце взрывается ═════════════ */
export const Find: React.FC = () => {
  const f = useCurrentFrame();
  const heart = useSpring(100, 8);
  const heartIn = useSpring(84, 12);
  const heartOp = useIn(84, 10);
  const phoneIn = useSpring(2, 16);
  const toast = useSpring(112, 14);
  const toastOp = useIn(112, 10);
  const burst = interpolate(f, [100, 128], [0, 1], { ...clamp, easing: EASE });
  const chips = ["Размер S · в наличии", "Цвет · Chocolate", "Цена · до 10 000 ₽"];
  return (
    <Scene bg={INK} color="#fff">
      <Leak opacity={0.22} seed={2} />
      <Marquee text="new in" top={1560} size={300} speed={6} color="#fff" opacity={0.08} />
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="04 · Каталог" color="rgba(255,255,255,.6)" />
        <Title lines={["Найдёшь", "своё"]} start={4} size={150} />
      </div>
      <Tilt ry={16 + Math.sin(f / 34) * 5} rx={5} style={{ position: "absolute", left: L - 10, top: 610, translate: `0 ${(1 - phoneIn) * 1000}px` }}>
        <Phone width={500} src="shots/m-new-top.png" dark scroll={interpolate(f, [70, 110], [0, 170], { ...clamp, easing: EASE })} gloss={interpolate(f, [20, 80], [-80, 80], clamp)} />
      </Tilt>
      {chips.map((t, i) => {
        const st = 30 + i * BEAT;
        const p = interpolate(f, [st, st + 12], [0, 1], { ...clamp, easing: EASE });
        return (
          <div key={t} style={{ position: "absolute", right: 40, top: 720 + i * 130, translate: `${(1 - p) * 420}px 0`, filter: p < 1 ? `blur(${(1 - p) * 16}px)` : undefined, opacity: p }}>
            <Chip text={t} start={-100} />
          </div>
        );
      })}
      <div style={{ position: "absolute", right: 150, top: 1180, width: 170, height: 170 }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2 + random(`a${i}`) * 0.3;
          const r = 60 + burst * (150 + random(`r${i}`) * 90);
          return <div key={i} style={{ position: "absolute", left: 85 + Math.cos(a) * r - 6, top: 85 + Math.sin(a) * r - 6, width: 12, height: 12, borderRadius: 6, background: i % 3 ? "#fff" : "#f2b8c6", opacity: burst > 0 && burst < 1 ? 1 - burst : 0, scale: `${1 - burst * 0.6}` }} />;
        })}
        <div style={{ position: "absolute", inset: -burst * 120, borderRadius: "50%", border: "2px solid rgba(255,255,255,.7)", opacity: burst > 0 && burst < 1 ? 1 - burst : 0 }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 85, background: "#fff", display: "grid", placeItems: "center", scale: `${0.6 + 0.4 * heartIn}`, opacity: heartOp }}>
          <svg width="84" height="84" viewBox="0 0 24 24" style={{ scale: `${1 + 0.35 * Math.sin(Math.min(1, heart) * Math.PI)}` }}>
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={f >= 100 ? INK : "none"} stroke={INK} strokeWidth="1.6" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", left: L, top: 1500, translate: `0 ${(1 - toast) * 60}px`, opacity: toastOp }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 18, height: 92, padding: "0 36px", borderRadius: 999, background: "#fff", color: INK, fontSize: 34 }}>
          <svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={INK} /></svg>
          Добавлено в избранное
        </div>
      </div>
      <Grain />
    </Scene>
  );
};

/* ═════════════ 6. SOHO BONUS: карты влетают в такт, 3D-вращение и блики ═════════════ */
const CARDS = [
  { lvl: "Gray Card", pct: "3%", num: "0303", bg: "radial-gradient(120% 140% at 0% 0%,#9a9a9d 0%,#5d5e62 45%,#2f3034 100%)", fg: "#fff" },
  { lvl: "Gold Card", pct: "5%", num: "0505", bg: "linear-gradient(125deg,#7a5a24 0%,#c9a25a 28%,#f3dfae 46%,#c19443 62%,#8c6a2e 100%)", fg: "#2b1e08" },
  { lvl: "Platinum Card", pct: "7%", num: "0707", bg: "linear-gradient(125deg,#c9ccd2 0%,#f4f5f7 30%,#d7dae0 48%,#ffffff 60%,#b7bbc3 100%)", fg: "#1c1d20" },
];
const BonusCard: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const c = CARDS[i];
  const s = useSpring(28 + i * BEAT, 13);
  const final = [{ x: -70, y: 0, r: -8 }, { x: 0, y: 190, r: 0 }, { x: 70, y: 380, r: 7 }][i];
  const shine = interpolate(f, [90 + i * BEAT, 112 + i * BEAT], [-70, 70], clamp);
  const W = 800;
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - W) / 2,
        top: 0,
        width: W,
        aspectRatio: "1.586",
        borderRadius: 34,
        overflow: "hidden",
        color: c.fg,
        background: c.bg,
        boxShadow: "0 50px 90px -30px rgba(0,0,0,.8), inset 0 0 0 1.5px rgba(255,255,255,.15)",
        transform: `translate(${final.x * s}px, ${final.y * s + (1 - s) * 1300}px) rotate(${final.r * s + (1 - s) * 30}deg) rotateY(${(1 - s) * 140}deg) translateZ(${i * 30}px)`,
      }}
    >
      <svg viewBox="0 0 1908 258" style={{ position: "absolute", left: 56, top: 62, width: 360 }}>
        <path d={LOGO_PATHS[0]} fill={c.fg} fillRule="evenodd" />
      </svg>
      <div style={{ position: "absolute", right: 56, top: 44, fontSize: 108, letterSpacing: "-0.03em" }}>{c.pct}</div>
      <div style={{ position: "absolute", left: 56, top: 215, width: 104, height: 80, borderRadius: 12, background: "linear-gradient(135deg,#f6e3a6,#c9a24f 50%,#f2d88f)", boxShadow: "inset 0 0 0 1.5px rgba(0,0,0,.15)" }} />
      <div style={{ position: "absolute", left: 56, bottom: 56, fontSize: 30, letterSpacing: "0.18em", opacity: 0.85 }}>•••• {c.num}</div>
      <div style={{ position: "absolute", right: 56, bottom: 56, fontSize: 26, letterSpacing: "0.2em", textTransform: "uppercase", opacity: 0.9 }}>{c.lvl}</div>
      <div style={{ position: "absolute", inset: "-40%", background: "linear-gradient(105deg,transparent 40%,rgba(255,255,255,.7) 50%,transparent 60%)", translate: `${shine}% 0`, mixBlendMode: "overlay" }} />
    </div>
  );
};
export const Bonus: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bg={INK} color="#fff">
      <Leak opacity={0.25} hue="240,200,120" seed={5} />
      <Dust n={36} opacity={0.5} seed="bonus" />
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="05 · SOHO BONUS" color="rgba(255,255,255,.6)" />
        <Title lines={["До 7%", "бонусами"]} start={4} size={150} />
        <Fade start={20} style={{ marginTop: 26 }}>
          <div style={{ fontSize: 42, lineHeight: 1.3, color: "rgba(255,255,255,.65)" }}>с каждой покупки — и оплачивай<br />ими до 30% следующей</div>
        </Fade>
      </div>
      <Tilt rx={8 + Math.sin(f / 30) * 4} ry={Math.sin(f / 26) * 12} persp={2400} style={{ position: "absolute", left: 0, right: 0, top: 790 }}>
        <div style={{ position: "relative", height: 900, transformStyle: "preserve-3d" }}>
          {[0, 1, 2].map((i) => <BonusCard key={i} i={i} />)}
        </div>
      </Tilt>
      <Grain />
    </Scene>
  );
};

/* ═════════════ 7. ФИНАЛ: логотип прорисовывается линией, ссылка ═════════════ */
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [8, 58], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const fill = interpolate(f, [48, 72], [0, 1], clamp);
  const end = interpolate(f, [222, 240], [0, 1], clamp);
  const btnOp = useIn(104, 14);
  const btn = useSpring(104, 14);
  return (
    <Scene bg="#000" color="#fff">
      <AbsoluteFill style={{ scale: `${interpolate(f, [0, 240], [1.3, 1.08], clamp)}`, opacity: interpolate(f, [0, 20], [0, 1], clamp), filter: "blur(2px) brightness(.85)" }}>
        <OffthreadVideo src={staticFile("sg_feature.mp4")} startFrom={0} playbackRate={0.85} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.6) 45%,rgba(0,0,0,.9))" }} />
      <Dust n={40} opacity={0.7} seed="outro" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
        <svg viewBox="-10 -10 1928 278" style={{ width: 880, overflow: "visible", filter: `drop-shadow(0 0 ${30 * fill}px rgba(255,255,255,.35))` }}>
          <path d={LOGO_PATHS[0]} fill="#fff" fillOpacity={fill} fillRule="evenodd" stroke="#fff" strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeOpacity={1 - fill * 0.8} />
        </svg>
        <Letters text="sohogirls.ru" start={64} size={84} stagger={1.4} upper={false} tracking="-0.01em" />
        <Fade start={84}>
          <div style={{ fontSize: 40, color: "rgba(255,255,255,.75)", textAlign: "center", lineHeight: 1.35 }}>Новая коллекция Winter 26<br />уже на сайте</div>
        </Fade>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 420, display: "flex", justifyContent: "center", opacity: btnOp, translate: `0 ${(1 - btn) * 80 + Math.sin(f / 7) * 5}px` }}>
        <div style={{ position: "relative", overflow: "hidden", height: 100, padding: "0 54px", borderRadius: 999, background: "#fff", color: INK, display: "flex", alignItems: "center", fontSize: 34, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          Перейти на сайт ↓
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,transparent 35%,rgba(0,0,0,.12) 50%,transparent 65%)", translate: `${((f * 5) % 300) - 150}% 0` }} />
        </div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Grain />
    </Scene>
  );
};
