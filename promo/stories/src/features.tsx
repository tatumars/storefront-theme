import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { clamp } from "./ui";
import { Big, Card, Finish, Flash, Float, HEAD, Head, LogoOutro, LogoWindow, OUT_EXPO, Pill, Screen, Shot, Stage } from "./kit";

/**
 * SOHOGIRLS — ролик «Функционал нового сайта» (v5).
 * Только то, что действительно есть на sohogirls.ru: живые записи сайта с телефона в «парящих» 3D-экранах.
 * Каждая подпись сверена с живым сайтом (см. README → «Что проверено»).
 * Музыка: «Mustard Beat» (Arulo, Mixkit Free License), 124 BPM; дроп трека = кадр D.
 */
const BEATF = 0.484 * 30; // 14.52 кадра на долю
const D = 116.16; // кадр дропа
export const bf = (k: number) => Math.round(D + k * BEATF);
export const FEATURES_END = 1170;
const len = (a: number, b: number) => bf(b) - bf(a);
const beat = (k: number) => Math.round(k * BEATF);

const Seg: React.FC<{ a: number; b: number; children: React.ReactNode; name: string }> = ({ a, b, children, name }) => (
  <Sequence name={name} from={bf(a)} durationInFrames={bf(b) - bf(a)} layout="none">
    {children}
  </Sequence>
);

// дроп: 4 доли — слова по одному на долю
const WORDS: { w: string; src: string; pos?: string }[] = [
  { w: "Новый", src: "u/u1.jpg", pos: "50% 40%" },
  { w: "сайт", src: "u/u2.jpg", pos: "50% 25%" },
  { w: "soho", src: "u/u4.jpg", pos: "50% 30%" },
  { w: "girls", src: "u/u3.jpg", pos: "50% 30%" },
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
        <Shot src={it.src} d={beat(1)} z={[1.04, 1.0]} pos={it.pos} />
      </Sequence>
      <AbsoluteFill style={{ background: "radial-gradient(75% 16% at 50% 50%, rgba(0,0,0,.42), rgba(0,0,0,0))" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 200, color: "#fff", textTransform: "uppercase", letterSpacing: "-0.03em", transform: `scale(${1.25 - 0.25 * q})`, opacity: q, filter: q < 1 ? `blur(${(1 - q) * 14}px)` : undefined, textShadow: "0 0 60px rgba(0,0,0,.5)" }}>
          {it.w}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Features: React.FC = () => (
  <AbsoluteFill style={{ background: "#050505" }}>
    <Sequence name="Intro" from={0} durationInFrames={bf(0)} layout="none">
      <LogoWindow d={bf(0)} sub="новый сайт" />
    </Sequence>

    <Seg name="Drop" a={0} b={4}>
      <Drop />
    </Seg>

    {/* Главная: на весь экран → камера отъезжает к «парящему» экрану */}
    <Seg name="Hero" a={4} b={10}>
      <Stage bg="nc/s109.jpg" word="SOHOGIRLS" d={len(4, 10)} />
      <Card d={len(4, 10)} fullFrom={beat(1.5)} ry={[10, -6]}>
        <Screen src="hero" parts={[[5.0, 9.7, 1]]} fit={len(4, 10)} />
      </Card>
      <Sequence from={beat(2.5)} layout="none">
        <Head eyebrow="Новый сайт" lines={["sohogirls.ru"]} d={len(4, 10) - beat(2.5)} size={84} delay={0} />
      </Sequence>
    </Seg>

    {/* 01. Удобный интерфейс: главная с видео коллекции (у карточек товаров видео нет) */}
    <Seg name="HomeVideo" a={10} b={16}>
      <Stage bg="nc/s95.jpg" word="FLUFF" d={len(10, 16)} />
      <Card d={len(10, 16)} ry={[-12, 6]}>
        <Screen src="fe" parts={[[0.8, 6.4, 1]]} fit={len(10, 16)} />
      </Card>
      <Head eyebrow="01 · Главная" lines={["Удобный", "интерфейс"]} d={len(10, 16)} />
      <Pill at={beat(1)} x={250} y={1330} d={len(10, 16)} dark>▶ FLUFF со звуком</Pill>
      <Pill at={beat(2.5)} x={810} y={1600} d={len(10, 16)}>На весь экран</Pill>
    </Seg>

    {/* 02. Собери образ */}
    <Seg name="Looks" a={16} b={24}>
      <Stage bg="nc/s198.jpg" word="LOOKS" d={len(16, 24)} />
      <Float src="cut/cut_1952297521_2.webp" x={-40} y={760} h={900} d={len(16, 24)} delay={4} drift={80} />
      <Float src="cut/cut_1947768393_0.webp" x={760} y={820} h={860} d={len(16, 24)} delay={8} drift={50} />
      <Card d={len(16, 24)} ry={[10, -8]}>
        <Screen src="looks" parts={[[0.5, 8.6, 1]]} fit={len(16, 24)} />
      </Card>
      <Head eyebrow="02 · Образы" lines={["Собери образ"]} d={len(16, 24)} size={84} />
      <Pill at={beat(1)} x={280} y={1420} d={len(16, 24)} dark>10 готовых образов</Pill>
      <Pill at={beat(4)} x={740} y={1690} d={len(16, 24)}>Весь образ — в корзину</Pill>
    </Seg>

    {/* 03. Готовые образы (лукбук) — на весь экран */}
    <Seg name="Lookbook" a={24} b={30}>
      <AbsoluteFill style={{ transform: `scale(1.04)` }}>
        <Screen src="zp" parts={[[2.2, 7.0, 1]]} fit={len(24, 30)} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.82) 0%, rgba(0,0,0,.6) 17%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 72%, rgba(0,0,0,.35) 100%)" }} />
      <Head eyebrow="03 · Коллекция" lines={["Готовые", "образы"]} d={len(24, 30)} />
      <Pill at={beat(2)} x={540} y={1760} d={len(24, 30)} dark>Раскрывается при прокрутке</Pill>
    </Seg>

    {/* 04. Каталог и меню: два экрана */}
    <Seg name="Catalog" a={30} b={36}>
      <Stage bg="nc/s176.jpg" word="CATALOG" d={len(30, 36)} />
      <Card d={len(30, 36)} w={520} x={330} y={1160} ry={[14, 4]} rz={-2}>
        <Screen src="menu" parts={[[0.3, 3.85, 1]]} fit={len(30, 36)} />
      </Card>
      <Card d={len(30, 36)} w={520} x={750} y={1200} ry={[-14, -4]} rz={2} delay={4}>
        <Screen src="cat" parts={[[0.3, 7.6, 1]]} fit={len(30, 36) - 4} />
      </Card>
      <Head eyebrow="04 · Каталог" lines={["Удобный", "каталог"]} d={len(30, 36)} />
      <Pill at={beat(1.5)} x={250} y={1760} d={len(30, 36)} accent="#e0262e" dark>SALE</Pill>
      <Pill at={beat(3)} x={740} y={1800} d={len(30, 36)}>Сетка 1, 2 или 3 в ряд</Pill>
    </Seg>

    {/* 05. Фильтры */}
    <Seg name="Filters" a={36} b={42}>
      <Stage bg="nc/s135.jpg" word="FIND" d={len(36, 42)} />
      <Card d={len(36, 42)} ry={[-10, 7]}>
        <Screen src="filt" parts={[[0.2, 7.6, 1]]} fit={len(36, 42)} />
      </Card>
      <Head eyebrow="05 · Фильтры" lines={["Найди своё"]} d={len(36, 42)} size={90} />
      <Pill at={beat(1)} x={230} y={1250} d={len(36, 42)} dark>Цвет</Pill>
      <Pill at={beat(2)} x={840} y={1430} d={len(36, 42)} dark>Размер в наличии</Pill>
      <Pill at={beat(3)} x={260} y={1660} d={len(36, 42)}>Цена</Pill>
    </Seg>

    {/* 06. Карточка товара: цвета модели, «живое фото» */}
    <Seg name="PDP" a={42} b={50}>
      <Stage bg="nc/s97.jpg" word="COLOR" d={len(42, 50)} />
      <Card d={len(42, 50)} ry={[11, -7]}>
        <Screen src="pdp" parts={[[0.4, 3.2, 1.6], [5.0, 6.0, 1.3], [7.3, 8.3, 1.3], [10.5, 11.5, 1.2]]} fit={len(42, 50)} />
      </Card>
      <Head eyebrow="06 · Товар" lines={["Все цвета —", "в одно касание"]} d={len(42, 50)} />
      <Pill at={beat(0.8)} x={240} y={1300} d={len(42, 50)} dark>Живое фото</Pill>
      <Pill at={beat(3.5)} x={810} y={1560} d={len(42, 50)}>Black · Graphite · Silver</Pill>
    </Seg>

    {/* 07. Оплата частями */}
    <Seg name="Pay" a={50} b={56}>
      <Stage bg="nc/s161.jpg" word="SPLIT" d={len(50, 56)} />
      <Card d={len(50, 56)} x={600} ry={[-10, 6]}>
        <Screen src="pay" parts={[[0.3, 4.2, 1]]} fit={len(50, 56)} />
      </Card>
      <Head eyebrow="07 · Оплата" lines={["Оплата частями"]} d={len(50, 56)} size={80} />
      <Big at={beat(1)} d={len(50, 56)} x={200} y={1200} to={4} pre="×" size={190} />
      <Pill at={beat(2)} x={250} y={1400} d={len(50, 56)} dark>Долями и Сплитом</Pill>
      <Pill at={beat(3.5)} x={800} y={1720} d={len(50, 56)}>4 платежа без переплат</Pill>
    </Seg>

    {/* 08. Избранное и корзина */}
    <Seg name="CartFav" a={56} b={59}>
      <Stage bg="nc/s200.jpg" word="WISHLIST" d={len(56, 59)} />
      <Card d={len(56, 59)} w={520} x={330} y={1170} ry={[12, 6]} rz={-2}>
        <Screen src="fav" parts={[[0.3, 5.6, 1]]} fit={len(56, 59)} />
      </Card>
      <Card d={len(56, 59)} w={520} x={750} y={1200} ry={[-12, -6]} rz={2} delay={3}>
        <Screen src="cart" parts={[[0.2, 0.9, 1], [4.9, 6.1, 1]]} fit={len(56, 59) - 3} />
      </Card>
      <Head eyebrow="08 · Избранное" lines={["Избранное", "и корзина"]} d={len(56, 59)} />
    </Seg>

    {/* 09. Бонусы: уровни 3 / 5 / 7 %, бонусами — до 30 % покупки */}
    <Seg name="Bonus" a={59} b={62}>
      <Stage bg="nc/s122.jpg" word="BONUS" d={len(59, 62)} />
      <Card d={len(59, 62)} x={720} ry={[-9, 5]}>
        <Screen src="bonus" parts={[[0.6, 3.8, 1]]} fit={len(59, 62)} />
      </Card>
      <Head eyebrow="09 · SOHO BONUS" lines={["Бонусы"]} d={len(59, 62)} size={90} />
      <Big at={2} d={len(59, 62)} x={195} y={1250} to={7} pre="до" post="%" size={124} />
      <Pill at={beat(1)} x={215} y={1400} d={len(59, 62)} dark>с каждой покупки</Pill>
    </Seg>

    {/* пауза в треке → логотип на удар */}
    <Sequence name="Outro" from={bf(62)} durationInFrames={FEATURES_END - bf(62)} layout="none">
      <LogoOutro hit={beat(2)} line="Новый сайт уже открыт" />
    </Sequence>

    <Flash at={[bf(0), bf(64)]} max={0.55} />
    <Flash at={[bf(4), bf(10), bf(16), bf(24), bf(30), bf(36), bf(42), bf(50), bf(56), bf(59)]} max={0.18} dur={6} />
    <Finish end={FEATURES_END} />
  </AbsoluteFill>
);
