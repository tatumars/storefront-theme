"""Оригинальный трек для stories SOHOGIRLS (120 BPM, A-минор) + звуковой дизайн под монтаж.
Все события заданы в кадрах (30 fps) и совпадают с src/fx.tsx / src/scenes.tsx.
Запуск: python3 music.py  →  public/music.wav
"""
import numpy as np
import scipy.signal as ss
import wave

SR = 48000
FPS = 30
TOTAL = 1560
N = int(TOTAL / FPS * SR) + SR // 2
rng = np.random.default_rng(26)

STARTS = [0, 300, 540, 780, 960, 1140, 1320]
CUTS = STARTS[1:]
DROP, DRUMS_END = 180, 1440
BEAT = 15  # кадров на долю


def fr(x):  # кадр → сэмпл
    return int(round(x / FPS * SR))


def mid(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def t_(sec):
    return np.arange(int(sec * SR)) / SR


def bus():
    return np.zeros((N, 2))


def put(b, sig, at, gain=1.0, pan=0.0):
    """Положить моно/стерео сигнал в шину b с сэмпла at."""
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    at = max(0, at)
    n = min(len(sig), N - at)
    if n > 0:
        b[at:at + n] += sig[:n] * gain


def sos_f(kind, f, order=2):
    return ss.butter(order, f, btype=kind, fs=SR, output="sos")


def filt(x, kind, f, order=2):
    return ss.sosfilt(sos_f(kind, f, order), x, axis=0)


def sweep_bp(noise, f0, f1, q=0.6, block=512):
    """Шум через полосовой фильтр, центр которого плывёт f0→f1 (экспоненциально)."""
    out = np.zeros_like(noise)
    nb = int(np.ceil(len(noise) / block))
    zi = None
    for i in range(nb):
        c = f0 * (f1 / f0) ** (i / max(1, nb - 1))
        lo, hi = max(30, c * (1 - q / 2)), min(SR / 2 - 100, c * (1 + q / 2))
        sos = ss.butter(2, [lo, hi], btype="band", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        seg = noise[i * block:(i + 1) * block]
        out[i * block:i * block + len(seg)], zi = ss.sosfilt(sos, seg, zi=zi)
    return out


# ───────────────────────── инструменты ─────────────────────────
def kick():
    t = t_(0.55)
    f = 48 + 120 * np.exp(-t / 0.032)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.3)
    click = filt(rng.standard_normal(len(t)), "high", 3000) * np.exp(-t / 0.003) * 0.35
    return np.tanh(1.6 * (body + click)) * 0.95


def clap():
    t = t_(0.45)
    n = filt(rng.standard_normal(len(t)), "band", [900, 4200])
    env = np.zeros(len(t))
    for d in (0, 0.011, 0.022):
        m = t >= d
        env[m] += np.exp(-(t[m] - d) / 0.007)
    m = t >= 0.03
    env[m] += 0.9 * np.exp(-(t[m] - 0.03) / 0.11)
    return n * env * 0.5


def hat(open_=False):
    t = t_(0.35 if open_ else 0.08)
    n = filt(rng.standard_normal(len(t)), "high", 7500)
    return n * np.exp(-t / (0.09 if open_ else 0.018)) * 0.35


def bass_note(m, dur=0.21):
    t = t_(dur)
    f = mid(m)
    x = np.tanh(2.2 * np.sin(2 * np.pi * f * t)) + 0.25 * np.sin(4 * np.pi * f * t)
    env = np.minimum(1, t / 0.004) * np.exp(-t / 0.13)
    return filt(x * env, "low", 900) * 0.55


def pluck(m, dur=0.32):
    t = t_(dur)
    f = mid(m)
    x = sum((1 / k) * np.sin(2 * np.pi * k * f * t) * np.exp(-t * (5 + 4.5 * k)) for k in range(1, 11))
    return x * np.minimum(1, t / 0.002) * 0.3


def pad_chord(notes, dur, bright=2400):
    t = t_(dur)
    L, R = np.zeros(len(t)), np.zeros(len(t))
    for m in notes:
        for det, pan in ((-9, -0.7), (0, 0), (8, 0.7)):
            f = mid(m) * 2 ** (det / 1200)
            saw = 2 * ((f * t + rng.random()) % 1) - 1
            L += saw * (1 - pan) / 2
            R += saw * (1 + pan) / 2
    env = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.45)
    st = np.stack([L, R], 1) * env[:, None] / len(notes) / 3
    return filt(st, "low", bright, 2) * 0.9


# ───────────────────────── эффекты ─────────────────────────
def riser(sec, f0=300, f1=9000):
    n = rng.standard_normal(int(sec * SR))
    x = sweep_bp(n, f0, f1, q=0.9)
    t = t_(sec)
    tone = np.sin(2 * np.pi * np.cumsum(200 * (4 ** (t / sec))) / SR) * 0.25
    env = (t / sec) ** 2.2
    return (x * 1.6 + tone) * env * 0.5


def whoosh(sec=0.5, f0=5000, f1=350):
    n = rng.standard_normal(int(sec * SR))
    x = sweep_bp(n, f0, f1, q=1.1)
    t = t_(sec)
    env = np.sin(np.pi * t / sec) ** 2
    pan = np.linspace(-0.8, 0.8, len(t))
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * env * l, x * env * r], 1) * 1.1


def impact(big=True):
    sec = 2.2 if big else 0.9
    t = t_(sec)
    f = 34 + (70 if big else 50) * np.exp(-t / 0.08)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.6 if big else 0.25))
    nz = filt(rng.standard_normal(len(t)), "low", 2500) * np.exp(-t / (0.12 if big else 0.05)) * 0.6
    return np.tanh(1.4 * (sub + nz)) * (0.9 if big else 0.55)


def pop(f0=700, f1=1300):
    t = t_(0.09)
    f = f1 + (f0 - f1) * np.exp(-t / 0.012)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03) * 0.35


def click():
    t = t_(0.012)
    return filt(rng.standard_normal(len(t)), "high", 2500) * np.exp(-t / 0.002) * 0.5


def tick(f=2600):
    t = t_(0.025)
    return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.005) * 0.25


def ding():
    t = t_(0.7)
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1318.5, 1), (2637, 0.3)))
    y = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1760, 1), (3520, 0.3)))
    y = np.concatenate([np.zeros(int(0.07 * SR)), y])[: len(t)]
    return (x * np.exp(-t / 0.18) + y * np.exp(-np.maximum(0, t - 0.07) / 0.25)) * 0.16


def thud():
    t = t_(0.25)
    return np.tanh(2 * np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.02)) * t)) * np.exp(-t / 0.07) * 0.6


def shimmer(sec=0.9, base=2000):
    t = t_(sec)
    x = np.zeros(len(t))
    for i in range(14):
        f = base * (1 + rng.random() * 2.5)
        x += np.sin(2 * np.pi * f * t + rng.random() * 6) * (0.5 + 0.5 * np.sin(2 * np.pi * (6 + i) * t))
    return x / 14 * np.sin(np.pi * t / sec) ** 2 * 0.35


def tape_rev(sig):
    return sig[::-1].copy()


# ───────────────────────── аранжировка ─────────────────────────
drums, music, fx, send = bus(), bus(), bus(), bus()
# A-минор: Am9 → Fmaj9 → C(add9) → G6
PROG = [
    (45, [57, 60, 64, 67, 71]),
    (41, [53, 57, 60, 64, 67]),
    (48, [55, 60, 62, 64, 67]),
    (43, [55, 59, 62, 64, 69]),
]
BARS = TOTAL // 60

kicks = []
for b in range(BARS):
    root, chord = PROG[b % 4]
    b0 = b * 60
    # пэд: всё время, в интро — приглушённый и тёмный
    if b0 < DRUMS_END:
        pc = pad_chord(chord, 2.4, 900 if b0 < DROP else 2600)
        put(music, pc, fr(b0), 0.55 if b0 < 60 else 0.42)
        put(send, pc, fr(b0), 0.3)
    for beat in range(4):
        fb = b0 + beat * BEAT
        # бочка: монтаж (60–180) и основной грув, «дырка» перед склейками
        if 60 <= fb < DRUMS_END and fb + BEAT not in CUTS + [DROP]:
            put(drums, kick(), fr(fb), 0.5 if fb >= DROP else 0.42)
            kicks.append(fr(fb))
        if fb >= DROP and fb < DRUMS_END:
            if beat in (1, 3):
                c = clap()
                put(drums, c, fr(fb), 0.8)
                put(send, c, fr(fb), 0.35)
            # бас на офбитах восьмыми
            if fb + BEAT not in CUTS:
                put(music, bass_note(root + 12), fr(fb + 7.5), 0.9)
            # открытый хэт на офбите
            put(drums, hat(True), fr(fb + 7.5), 0.55, 0.25)
        # хэты шестнадцатыми
        if (fb >= 120 and fb < DRUMS_END):
            for s16, v in enumerate((0.35, 0.18, 0.55, 0.22)):
                put(drums, hat(), fr(fb + s16 * 3.75), v * (0.6 if fb < DROP else 1), -0.3 + 0.2 * s16)
        # арпеджио-плак шестнадцатыми с 300 кадра
        if 300 <= fb < DRUMS_END:
            seq = [chord[0] + 12, chord[2] + 12, chord[4] + 12, chord[1] + 24]
            for s16 in range(4):
                n = seq[(beat * 4 + s16) % 4] if beat % 2 == 0 else seq[(beat * 4 + s16 + 2) % 4]
                p = pluck(n)
                put(music, p, fr(fb + s16 * 3.75), 0.5, -0.4 if s16 % 2 else 0.4)
                put(send, p, fr(fb + s16 * 3.75), 0.25)

# дробь малого перед дропом (150–180), ускоряется
for i, x in enumerate(np.concatenate([np.arange(150, 165, 3.75), np.arange(165, 180, 1.875)])):
    c = clap()
    put(drums, c, fr(x), 0.25 + 0.5 * i / 12)
put(fx, riser(4.0), fr(DROP) - int(4.0 * SR), 0.9)                 # большой подъём к дропу
put(fx, riser(2.0, 200, 4000), 0, 0.5)                              # вступление
put(fx, impact(True), fr(DROP), 1.0)
put(send, impact(True), fr(DROP), 0.5)
put(fx, impact(False), fr(60), 0.6)
# монтаж: щелчок «затвора» на каждом кадре
for k in range(8):
    put(fx, click(), fr(60 + k * BEAT), 0.9, -0.5 + k / 7)
    put(fx, whoosh(0.18, 6000, 1500), fr(60 + k * BEAT) - int(0.09 * SR), 0.35)
# пролёт сквозь логотип
put(fx, whoosh(1.0, 300, 7000), fr(222), 1.1)
put(fx, impact(False), fr(252), 0.8)
# склейки сцен
for c in CUTS:
    put(fx, whoosh(0.5), fr(c) - int(0.38 * SR), 1.0)
    put(fx, impact(False), fr(c), 0.75)
    put(send, impact(False), fr(c), 0.3)
# финал
put(fx, impact(True), fr(DRUMS_END), 1.0)
put(send, impact(True), fr(DRUMS_END), 0.6)
pc = pad_chord(PROG[0][1] + [76], 4.2, 2200)
put(music, pc, fr(DRUMS_END), 0.5)
put(send, pc, fr(DRUMS_END), 0.6)

# ── UI-звуки, по кадрам сцен ──
M, Lk, P, F, B, O = STARTS[1:]
for x in (60, 120, 180):
    put(fx, pop(), fr(M + x), 0.8, 0.3)
for a, b_ in ((42, 62), (102, 122), (162, 182)):
    put(fx, whoosh((b_ - a) / FPS, 2500, 800), fr(M + a), 0.35)
for a in (52, 112, 172):
    put(fx, click(), fr(Lk + a), 1.0)
    put(fx, ding(), fr(Lk + a + 12), 0.9, 0.4)
    put(send, ding(), fr(Lk + a + 12), 0.3)
for a in (60, 120, 180):
    put(fx, whoosh(0.35, 3000, 900), fr(Lk + a) - int(0.1 * SR), 0.45)
put(fx, whoosh(0.4, 1500, 4500), fr(P + 14), 0.6)
for x in np.arange(52, 84, 2):
    put(fx, tick(2200 + (x - 52) * 25), fr(P + x), 0.6)
put(fx, pop(500, 900), fr(P + 84), 0.9)
put(fx, thud(), fr(P + 96), 1.0)
for i in range(4):
    put(fx, tick(1600 * 2 ** (i * 4 / 12)), fr(P + 105 + i * BEAT), 1.0, -0.4 + i * 0.27)
for i in range(3):
    put(fx, whoosh(0.3, 6000, 1200), fr(F + 30 + i * BEAT) - int(0.05 * SR), 0.5, 0.6)
    put(fx, click(), fr(F + 36 + i * BEAT), 0.5)
put(fx, pop(400, 800), fr(F + 84), 0.7)
put(fx, pop(900, 1700), fr(F + 100), 1.0)
put(fx, shimmer(0.7, 3000), fr(F + 100), 0.7)
put(fx, pop(600, 1000), fr(F + 112), 0.5)
for i in range(3):
    put(fx, whoosh(0.45, 1200, 5000), fr(B + 28 + i * BEAT) - int(0.3 * SR), 0.6, -0.5 + i * 0.5)
    put(fx, thud(), fr(B + 36 + i * BEAT), 0.5)
    put(fx, shimmer(0.8, 2400), fr(B + 90 + i * BEAT), 0.5, -0.5 + i * 0.5)
put(fx, shimmer(1.8, 1800), fr(O + 8), 0.8)
put(fx, pop(500, 1000), fr(O + 104), 0.6)

# ───────────────────────── сведение ─────────────────────────
# сайдчейн от бочки на музыку
sc = np.ones(N)
for k in kicks:
    n = min(int(0.3 * SR), N - k)
    tt = np.arange(n) / SR
    sc[k:k + n] = np.minimum(sc[k:k + n], 1 - 0.55 * np.exp(-tt / 0.09))
music *= sc[:, None]

# вступление: «закрытый» фильтр, открывается к дропу
pre = fr(DROP)
music[:pre] = np.stack([sweep_bp(music[:pre, c], 400, 3000, q=1.6) for c in range(2)], 1) * 0.7 + music[:pre] * 0.45

# реверберация
ir_t = t_(2.6)
ir = np.stack([rng.standard_normal(len(ir_t)), rng.standard_normal(len(ir_t))], 1) * np.exp(-ir_t / 0.55)[:, None]
ir = filt(ir, "low", 5500)
ir /= np.sqrt((ir ** 2).sum(0))
rev = np.stack([ss.fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)

def bands(x, name):
    m = x.mean(1)
    F = np.abs(np.fft.rfft(m[: SR * 40])) ** 2
    fq = np.fft.rfftfreq(SR * 40, 1 / SR)
    tot = F.sum() + 1e-12
    out = [f"{lo}-{hi}:{10*np.log10(F[(fq>=lo)&(fq<hi)].sum()/tot+1e-12):5.1f}" for lo, hi in ((20,80),(80,250),(250,2000),(2000,6000),(6000,20000))]
    print(f"{name:6s} rms={20*np.log10(np.sqrt((m**2).mean())+1e-12):6.1f}dB", *out)
for nm, b_ in (("drums", drums), ("music", music), ("fx", fx), ("rev", rev)):
    bands(b_, nm)
mix = drums * 0.9 + music * 1.9 + fx * 0.8 + rev * 0.8
mix = filt(mix, "high", 28)
mix /= np.abs(mix).max()
mix = np.tanh(1.3 * mix) / np.tanh(1.3)          # «склейка» и громкость
end = int(TOTAL / FPS * SR)
mix = mix[:end]
mix[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]
fo = int(0.6 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
mix = mix / np.abs(mix).max() * 0.89

out = (mix * 32767).astype("<i2")
with wave.open("public/music.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(out.tobytes())
bands(mix, "MIX")
print("ok", len(out) / SR, "s", "rms", float(np.sqrt((mix ** 2).mean())))
