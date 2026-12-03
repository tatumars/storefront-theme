import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Chip, EASE, Eyebrow, Fade, INK, Lines, Logo, MUTED, Phone, SOFT, Scene, Grain, clamp, useIn, useSpring } from "./ui";

const L = 80; // поле слева
const TOP = 200; // безопасная зона сверху

/* ───────────── 1. Интро: видео FLUFF + «Новый сайт» ───────────── */
export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const logo = useIn(8, 34);
  const arrow = Math.sin(f / 6) * 10;
  return (
    <Scene bg={INK} color="#fff">
      <AbsoluteFill style={{ scale: `${interpolate(f, [0, 180], [1.18, 1.02], clamp)}` }}>
        <OffthreadVideo src={staticFile("sg_feature.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 26%,rgba(0,0,0,0) 45%,rgba(0,0,0,.86) 78%)" }} />
      <div style={{ position: "absolute", top: TOP + 10, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Logo width={720} color="#fff" reveal={logo} />
      </div>
      <div style={{ position: "absolute", left: L, right: L, bottom: 560 }}>
        <Eyebrow text="sohogirls.ru · Winter 26" start={34} color="rgba(255,255,255,.7)" />
        <Lines lines={["Новый", "сайт"]} start={40} size={230} gap={7} style={{ marginTop: 24 }} />
        <Fade start={78} style={{ marginTop: 34 }}>
          <div style={{ fontSize: 44, lineHeight: 1.3, color: "rgba(255,255,255,.82)" }}>Быстрее, красивее и удобнее —<br />особенно с телефона</div>
        </Fade>
      </div>
      <Fade start={110} style={{ position: "absolute", left: L, bottom: 380 }}>
        <div style={{ fontSize: 36, letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: 18, borderBottom: "2px solid #fff", paddingBottom: 10 }}>
          Смотри, что нового <span style={{ translate: `${arrow}px 0` }}>→</span>
        </div>
      </Fade>
      <Grain />
    </Scene>
  );
};

/* ───────────── 2. Телефон: прокрутка главной ───────────── */
const PW = 600; // ширина телефона
const K = (PW - PW * 0.028 * 2) / 390; // css-пиксель сайта → пиксель экрана
const at = (css: number) => css * K;
export const Mobile: React.FC = () => {
  const f = useCurrentFrame();
  const enter = useSpring(6, 20);
  const stops = [0, 608, 1789, 2471]; // hero → FLUFF → «Собери образ» → New in (css px)
  const scroll = interpolate(f, [0, 40, 70, 100, 125, 155, 175, 210], [0, 0, at(stops[1]), at(stops[1]), at(stops[2]), at(stops[2]), at(stops[3]), at(stops[3])], { ...clamp, easing: EASE });
  return (
    <Scene bg={SOFT}>
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="01 · Сделан для телефона" />
        <Lines lines={["Всё —", "с телефона"]} start={8} size={124} style={{ marginTop: 22 }} />
      </div>
      <div style={{ position: "absolute", left: (1080 - PW) / 2, top: 590, translate: `0 ${(1 - enter) * 900}px`, rotate: `${(1 - enter) * 6}deg` }}>
        <Phone width={PW} src="shots/m-home.png" scroll={scroll}>
          <div style={{ position: "absolute", left: 0, top: at(698), width: at(390), height: at(585), WebkitMaskImage: "radial-gradient(120% 90% at 50% 45%,#000 55%,transparent 100%)" }}>
            <OffthreadVideo src={staticFile("sg_feature.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </Phone>
      </div>
      <Chip text="▶  Видео товара" start={62} style={{ position: "absolute", left: 40, top: 1020 }} />
      <Chip text="Собери образ" start={118} style={{ position: "absolute", right: 40, top: 1200 }} />
      <Chip text="Новинки первыми" start={166} style={{ position: "absolute", left: 40, top: 1380 }} />
    </Scene>
  );
};

/* ───────────── 3. Собери образ: модели без фона ───────────── */
const LOOKS: [string, string][] = [
  ["cut_1869546945_0", "Light Grey"],
  ["cut_1880217289_0", "Grid Cocoa"],
  ["cut_1952297521_2", "Warm Chocolate"],
  ["cut_1939204849_1", "Velvet Grey"],
  ["cut_1917853153_0", "Warm Graphite"],
  ["cut_1947768393_0", "Warm Black"],
  ["cut_1869551961_0", "Dark Blue"],
];
export const Looks: React.FC = () => {
  const f = useCurrentFrame();
  const s1 = useSpring(50, 20), s2 = useSpring(100, 20), s3 = useSpring(150, 20);
  const idx = 1 + s1 + s2 + s3; // 1 → 4
  const cur = Math.round(idx);
  const adds = [s1, s2, s3].filter((s) => s > 0.5).length;
  const badge = useSpring([50, 100, 150][Math.max(0, adds - 1)] + 6, 9);
  return (
    <Scene bg={SOFT}>
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="02 · Try the look" />
        <Lines lines={["Собери", "образ"]} start={6} size={150} style={{ marginTop: 22 }} />
        <Fade start={26} style={{ marginTop: 26 }}>
          <div style={{ fontSize: 42, lineHeight: 1.3, color: MUTED }}>Весь лук — в корзину<br />в пару касаний</div>
        </Fade>
      </div>
      {/* корзина со счётчиком */}
      <div style={{ position: "absolute", right: L, top: TOP, width: 120, height: 120, borderRadius: 60, background: "#fff", display: "grid", placeItems: "center", boxShadow: "0 20px 50px -20px rgba(0,0,0,.3)" }}>
        <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="1.5"><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
        {adds > 0 ? (
          <div style={{ position: "absolute", right: -6, top: -6, width: 54, height: 54, borderRadius: 27, background: INK, color: "#fff", display: "grid", placeItems: "center", fontSize: 30, scale: `${0.4 + 0.6 * badge}` }}>{adds * 3}</div>
        ) : null}
      </div>
      {/* лента образов */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 930 }}>
        {LOOKS.map(([src, name], i) => {
          const d = i - idx;
          const ad = Math.abs(d);
          const scale = interpolate(ad, [0, 1, 2], [1, 0.72, 0.58], clamp);
          return (
            <div key={src} style={{ position: "absolute", left: 540, bottom: 0, translate: `calc(-50% + ${d * 330}px) 0`, scale: `${scale}`, transformOrigin: "50% 100%", opacity: interpolate(ad, [0, 1.2, 2.6], [1, 0.75, 0], clamp), filter: `blur(${interpolate(ad, [0, 1, 2], [0, 3, 7], clamp)}px)`, zIndex: 10 - Math.round(ad) }}>
              <Img src={staticFile(`cut/${src}.webp`)} style={{ height: 900, display: "block", filter: "drop-shadow(0 40px 40px rgba(0,0,0,.15))" }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1620, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ fontSize: 40, letterSpacing: "0.04em", textTransform: "uppercase", opacity: interpolate(Math.abs(idx - cur), [0, 0.35], [1, 0], clamp) }}>{LOOKS[cur][1]}</div>
        <div style={{ height: 84, padding: "0 40px", borderRadius: 999, background: INK, color: "#fff", display: "flex", alignItems: "center", fontSize: 32, letterSpacing: "0.12em", textTransform: "uppercase", scale: `${1 + 0.06 * Math.sin(f / 5) * (f > 30 ? 1 : 0)}`, opacity: useIn(30) }}>Смотреть образ&nbsp;&nbsp;+</div>
      </div>
    </Scene>
  );
};

/* ───────────── 4. Оплата частями ───────────── */
export const Pay: React.FC = () => {
  const f = useCurrentFrame();
  const card = useSpring(30, 18);
  const morph = interpolate(f, [70, 86], [0, 1], clamp);
  const tab = interpolate(f, [176, 190], [0, 1], clamp);
  const segs = ["сегодня", "через 2 нед", "через 4 нед", "через 6 нед"];
  return (
    <Scene bg="#fff">
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="03 · Оплата частями" />
        <Lines lines={["Плати", "частями"]} start={6} size={150} style={{ marginTop: 22 }} />
        <Fade start={26} style={{ marginTop: 26 }}>
          <div style={{ fontSize: 42, lineHeight: 1.3, color: MUTED }}>Долями и Сплит — прямо<br />в карточке товара</div>
        </Fade>
      </div>
      <div style={{ position: "absolute", left: 70, top: 840, rotate: "-5deg", translate: `${(1 - useSpring(10, 20)) * -700}px 0` }}>
        <Phone width={440} src="shots/m-pdp-top.png" />
      </div>
      {/* карточка графика платежей */}
      <div style={{ position: "absolute", left: 250, right: 50, top: 1120, translate: `${(1 - card) * 900}px 0`, rotate: `${(1 - card) * 8}deg`, background: "#fff", borderRadius: 44, padding: "46px 48px 50px", boxShadow: "0 60px 120px -40px rgba(0,0,0,.35), 0 0 0 1.5px #ececec" }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 34 }}>
          {["Долями", "Сплит"].map((t, i) => {
            const on = i === 0 ? 1 - tab : tab;
            return (
              <div key={t} style={{ height: 66, padding: "0 30px", borderRadius: 999, display: "flex", alignItems: "center", fontSize: 30, background: `rgba(11,11,11,${on})`, color: on > 0.5 ? "#fff" : INK, boxShadow: "inset 0 0 0 1.5px #ddd" }}>{t}</div>
            );
          })}
        </div>
        <div style={{ position: "relative", height: 96 }}>
          <div style={{ position: "absolute", fontSize: 84, letterSpacing: "-0.03em", opacity: 1 - morph, translate: `0 ${-morph * 30}px` }}>22 990 ₽</div>
          <div style={{ position: "absolute", fontSize: 84, letterSpacing: "-0.03em", opacity: morph, translate: `0 ${(1 - morph) * 30}px`, display: "flex", alignItems: "center", gap: 22 }}>
            5 748 ₽ <span style={{ fontSize: 50, color: MUTED }}>× 4</span>
          </div>
        </div>
        <Fade start={90} y={12} style={{ marginTop: 18 }}>
          <span style={{ display: "inline-block", padding: "8px 22px", borderRadius: 999, background: INK, color: "#fff", fontSize: 28 }}>без переплат</span>
        </Fade>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginTop: 40 }}>
          {segs.map((s, i) => {
            const p = interpolate(f, [100 + i * 18, 116 + i * 18], [0, 1], { ...clamp, easing: EASE });
            return (
              <div key={s}>
                <div style={{ height: 8, borderRadius: 4, background: "#e3e3e3", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${p * 100}%`, background: INK }} />
                </div>
                <div style={{ fontSize: 24, color: MUTED, marginTop: 16, opacity: 0.4 + 0.6 * p }}>{s}</div>
                <div style={{ fontSize: 32, marginTop: 6, opacity: 0.3 + 0.7 * p }}>5 748 ₽</div>
              </div>
            );
          })}
        </div>
      </div>
    </Scene>
  );
};

/* ───────────── 5. Каталог: фильтры и избранное ───────────── */
export const Find: React.FC = () => {
  const f = useCurrentFrame();
  const heart = useSpring(128, 9);
  const burst = interpolate(f, [128, 150], [0, 1], clamp);
  return (
    <Scene bg={INK} color="#fff">
      <div style={{ position: "absolute", left: L, top: TOP }}>
        <Eyebrow text="04 · Каталог" color="rgba(255,255,255,.6)" />
        <Lines lines={["Найдёшь", "своё"]} start={6} size={150} style={{ marginTop: 22 }} />
      </div>
      <div style={{ position: "absolute", left: L, top: 600, translate: `0 ${(1 - useSpring(4, 20)) * 900}px` }}>
        <Phone width={500} src="shots/m-new-top.png" dark scroll={interpolate(f, [60, 120], [0, 160], { ...clamp, easing: EASE })} />
      </div>
      <Chip text="Размер S · в наличии" start={46} style={{ position: "absolute", right: 40, top: 720 }} />
      <Chip text="Цвет · Chocolate" start={66} style={{ position: "absolute", right: 40, top: 850 }} />
      <Chip text="Цена · до 10 000 ₽" start={86} style={{ position: "absolute", right: 40, top: 980 }} />
      {/* избранное */}
      <div style={{ position: "absolute", right: 150, top: 1180, width: 170, height: 170 }}>
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 82, top: 82, width: 6, height: 34, borderRadius: 3, background: "#fff", rotate: `${i * 45}deg`, transformOrigin: "3px 0", translate: `0 ${60 + burst * 40}px`, opacity: burst > 0 && burst < 1 ? 1 - burst : 0 }} />
        ))}
        <div style={{ position: "absolute", inset: 0, borderRadius: 85, background: "#fff", display: "grid", placeItems: "center", scale: `${0.7 + 0.3 * useSpring(110, 12)}`, opacity: useIn(110, 12) }}>
          <svg width="84" height="84" viewBox="0 0 24 24" style={{ scale: `${1 + 0.25 * Math.sin(heart * Math.PI)}` }}>
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={heart > 0.3 ? INK : "none"} stroke={INK} strokeWidth="1.6" />
          </svg>
        </div>
      </div>
      <Fade start={140} y={20} style={{ position: "absolute", left: L, top: 1500 }}>
        <div style={{ fontSize: 38, lineHeight: 1.3 }}>Сохрани в избранное —<br /><span style={{ color: "rgba(255,255,255,.6)" }}>чтобы не потерять</span></div>
      </Fade>
    </Scene>
  );
};

/* ───────────── 6. SOHO BONUS: карты ───────────── */
const CARDS = [
  { lvl: "Gray Card", pct: "3%", num: "0303", bg: "radial-gradient(120% 140% at 0% 0%,#9a9a9d 0%,#5d5e62 45%,#2f3034 100%)", fg: "#fff" },
  { lvl: "Gold Card", pct: "5%", num: "0505", bg: "linear-gradient(125deg,#7a5a24 0%,#c9a25a 28%,#f3dfae 46%,#c19443 62%,#8c6a2e 100%)", fg: "#2b1e08" },
  { lvl: "Platinum Card", pct: "7%", num: "0707", bg: "linear-gradient(125deg,#c9ccd2 0%,#f4f5f7 30%,#d7dae0 48%,#ffffff 60%,#b7bbc3 100%)", fg: "#1c1d20" },
];
const BonusCard: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const c = CARDS[i];
  const s = useSpring(30 + i * 14, 16);
  const final = [{ x: -70, y: 0, r: -8 }, { x: 0, y: 190, r: 0 }, { x: 70, y: 380, r: 7 }][i];
  const shine = interpolate(f, [80 + i * 16, 120 + i * 16], [-70, 70], clamp);
  const W = 800;
  return (
    <div style={{ position: "absolute", left: (1080 - W) / 2, top: 0, width: W, aspectRatio: "1.586", borderRadius: 34, overflow: "hidden", color: c.fg, background: c.bg, boxShadow: "0 50px 90px -30px rgba(0,0,0,.8), inset 0 0 0 1.5px rgba(255,255,255,.15)", translate: `${final.x * s}px ${final.y * s + (1 - s) * 1400}px`, rotate: `${final.r * s + (1 - s) * 25}deg`, zIndex: i }}>
      <Logo width={360} color={c.fg} style={{ position: "absolute", left: 56, top: 62 }} />
      <div style={{ position: "absolute", right: 56, top: 44, fontSize: 108, letterSpacing: "-0.03em" }}>{c.pct}</div>
      <div style={{ position: "absolute", left: 56, top: 215, width: 104, height: 80, borderRadius: 12, background: "linear-gradient(135deg,#f6e3a6,#c9a24f 50%,#f2d88f)", boxShadow: "inset 0 0 0 1.5px rgba(0,0,0,.15)" }} />
      <div style={{ position: "absolute", left: 56, bottom: 56, fontSize: 30, letterSpacing: "0.18em", opacity: 0.85 }}>•••• {c.num}</div>
      <div style={{ position: "absolute", right: 56, bottom: 56, fontSize: 26, letterSpacing: "0.2em", textTransform: "uppercase", opacity: 0.9 }}>{c.lvl}</div>
      <div style={{ position: "absolute", inset: "-40%", background: "linear-gradient(105deg,transparent 40%,rgba(255,255,255,.6) 50%,transparent 60%)", translate: `${shine}% 0`, mixBlendMode: "overlay" }} />
    </div>
  );
};
export const Bonus: React.FC = () => (
  <Scene bg={INK} color="#fff">
    <div style={{ position: "absolute", left: L, top: TOP }}>
      <Eyebrow text="05 · SOHO BONUS" color="rgba(255,255,255,.6)" />
      <Lines lines={["До 7%", "бонусами"]} start={6} size={150} style={{ marginTop: 22 }} />
      <Fade start={26} style={{ marginTop: 26 }}>
        <div style={{ fontSize: 42, lineHeight: 1.3, color: "rgba(255,255,255,.65)" }}>с каждой покупки — и оплачивай<br />ими до 30% следующей</div>
      </Fade>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 770 }}>
      {[0, 1, 2].map((i) => <BonusCard key={i} i={i} />)}
    </div>
    <Grain />
  </Scene>
);

/* ───────────── 7. Финал: ссылка ───────────── */
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bg={INK} color="#fff">
      <AbsoluteFill style={{ scale: `${interpolate(f, [0, 180], [1.12, 1], clamp)}` }}>
        <Img src={staticFile("hero_0_m.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,.55) 45%,rgba(0,0,0,.85))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
        <Logo width={860} color="#fff" reveal={useIn(10, 36)} />
        <Fade start={40}><div style={{ fontSize: 84, letterSpacing: "-0.01em" }}>sohogirls.ru</div></Fade>
        <Fade start={58}><div style={{ fontSize: 40, color: "rgba(255,255,255,.75)", textAlign: "center", lineHeight: 1.35 }}>Новая коллекция Winter 26<br />уже на сайте</div></Fade>
      </div>
      <Fade start={80} style={{ position: "absolute", left: 0, right: 0, bottom: 420, display: "flex", justifyContent: "center" }}>
        <div style={{ height: 96, padding: "0 50px", borderRadius: 999, background: "#fff", color: INK, display: "flex", alignItems: "center", gap: 18, fontSize: 34, letterSpacing: "0.12em", textTransform: "uppercase", translate: `0 ${Math.sin(f / 7) * 6}px` }}>
          Перейти на сайт ↓
        </div>
      </Fade>
      <Grain />
    </Scene>
  );
};
