"""Оригинальный трек для ролика SOHOGIRLS «Новый сайт» — тёмный минималистичный бас
в духе fashion-рилсов (808 с глайдом, сухой клэп, холодные «пинги», тёмный пэд).
112.5 BPM, ми-минор: доля = 16 кадров при 30 fps, такт = 64 кадра.
Все точки заданы в кадрах и совпадают с src/fx.tsx (TL). Финал: музыка обрывается,
пауза, глубокий «бум» на логотипе — как в референсах.
Запуск: python3 music.py  →  public/music.wav
"""
import numpy as np
import scipy.signal as ss
import wave

SR = 48000
FPS = 30
BEAT, BAR, STEP = 16, 64, 4          # кадров: доля, такт, 1/16
DROP, FEAT, CLIMAX, STOP, BOOM, END = 64, 320, 576, 704, 720, 840
FEATS = [320, 384, 448, 512]
N = int(END / FPS * SR) + SR
rng = np.random.default_rng(27)


def fr(x):
    return int(round(x / FPS * SR))


def mid(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def t_(sec):
    return np.arange(int(sec * SR)) / SR


def bus():
    return np.zeros((N, 2))


def put(b, sig, at, gain=1.0, pan=0.0):
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    at = max(0, at)
    n = min(len(sig), N - at)
    if n > 0:
        b[at:at + n] += sig[:n] * gain


def filt(x, kind, f, order=2):
    return ss.sosfilt(ss.butter(order, f, btype=kind, fs=SR, output="sos"), x, axis=0)


def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


# ───────────── инструменты ─────────────
def b808(m, dur, glide_from=None, drive=2.6, decay=0.32):
    """808: синус с коротким «щелчком» высоты в начале и необязательным глайдом с прошлой ноты."""
    t = t_(dur)
    f_end = mid(m)
    f = f_end * (1 + 1.6 * np.exp(-t / 0.018))
    if glide_from is not None:
        g = np.exp(-t / 0.06)
        f = f_end * (mid(glide_from) / f_end) ** g
    ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.minimum(1, t / 0.003) * np.exp(-t / decay)
    k = min(len(e), int(0.02 * SR))
    e[-k:] *= np.linspace(1, 0, k)
    x = np.sin(ph) * e
    return np.tanh(drive * x) / np.tanh(drive)


def kick_top():
    """тяжёлый кик с длинным падением высоты — как в референсах"""
    t = t_(0.42)
    f = 44 + 280 * np.exp(-t / 0.045)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    clk = filt(rng.standard_normal(len(t)), "band", [1500, 6000]) * np.exp(-t / 0.002)
    return np.tanh(2.4 * (body + 0.35 * clk)) / np.tanh(2.4)


def clap():
    t = t_(0.45)
    n = rng.standard_normal(len(t))
    e = np.zeros(len(t))
    for k, d in enumerate((0, 0.009, 0.018, 0.026)):
        i = int(d * SR)
        e[i:] += np.exp(-(t[: len(t) - i]) / (0.012 if k < 3 else 0.16))
    x = filt(n * e, "band", [900, 5200])
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05) * 0.5
    return np.tanh(1.4 * (x * 0.8 + tone))


def hat(open_=False):
    t = t_(0.32 if open_ else 0.05)
    x = filt(rng.standard_normal(len(t)), "high", 7500, 4)
    return x * np.exp(-t / (0.11 if open_ else 0.012))


def ping(m, dur=1.6):
    """холодный «пинг» (FM-колокольчик) — дорогой fashion-акцент"""
    t = t_(dur)
    f = mid(m)
    mod = np.sin(2 * np.pi * f * 2.0 * t) * 1.8 * np.exp(-t / 0.25)
    return np.sin(2 * np.pi * f * t + mod) * env(len(t), 0.002, 0.55)


def stab(notes, dur=0.5, cut=1300):
    t = t_(dur)
    x = np.zeros(len(t))
    for m in notes:
        for det in (-0.08, 0.08):
            x += ss.sawtooth(2 * np.pi * mid(m + det) * t)
    x = filt(x, "low", cut, 2) * env(len(t), 0.004, 0.16)
    return x / len(notes) / 2


def pad(notes, dur, cut=900):
    t = t_(dur)
    x = np.zeros((len(t), 2))
    for m in notes:
        for c, det in enumerate((-0.11, 0.11)):
            x[:, c] += ss.sawtooth(2 * np.pi * mid(m + det) * t + rng.random() * 6)
    a = int(0.35 * SR)
    e = np.ones(len(t))
    e[:a] = np.linspace(0, 1, a)
    e[-a:] = np.linspace(1, 0, a)
    return filt(x, "low", cut, 2) * e[:, None] / len(notes)


def noise_swell(sec, f0=400, f1=6000):
    t = t_(sec)
    x = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    blk = 1024
    for i in range(0, len(t), blk):
        c = f0 * (f1 / f0) ** (i / len(t))
        out[i:i + blk] = filt(x[i:i + blk], "band", [c * 0.6, min(SR / 2 - 100, c * 1.6)], 1)
    return out * (t / sec) ** 2.2


# ───────────── партитура ─────────────
drums, bass, music, fx, send = bus(), bus(), bus(), bus(), bus()

# гармония по тактам (ми-минор): Em – C – Am – B
PROG = [(28, [52, 55, 59]), (36, [48, 52, 55]), (33, [45, 48, 52]), (35, [47, 51, 54])]
PAT808 = [(0, False), (6, True), (10, False), (14, True)]   # шаг 1/16, глайд

bar_starts = list(range(DROP, STOP, BAR))
hits808 = []
for bi, b0 in enumerate(bar_starts):
    root, chord = PROG[bi % 4]
    for stp, gl in PAT808:
        if stp == 14 and bi % 2 == 0:
            continue
        note = root + (7 if stp == 14 else 0) + (12 if stp == 10 and bi % 4 == 3 else 0)
        hits808.append((b0 + stp * STEP, note, gl))
for i, (at, note, gl) in enumerate(hits808):
    nxt = hits808[i + 1][0] if i + 1 < len(hits808) else STOP
    dur = (min(nxt, STOP) - at) / FPS
    put(bass, b808(note, dur, glide_from=(hits808[i - 1][1] if gl and i else None)), fr(at), 0.5)
KICKS = [b0 + s_ * STEP for b0 in bar_starts for s_ in (0, 4, 8, 12)]
KICKS += [b0 + 14 * STEP for bi, b0 in enumerate(bar_starts) if bi % 2 == 1]
for k in KICKS:
    put(drums, kick_top(), fr(k), 0.85)

for b0 in bar_starts:
    for stp in (4, 12):
        put(drums, clap(), fr(b0 + stp * STEP), 0.55)
        put(send, clap(), fr(b0 + stp * STEP), 0.08)
    climax = b0 >= CLIMAX
    for stp in range(16):
        if stp % 2 == 1 or (climax and stp not in (4, 12)):
            g = 0.16 if stp % 4 == 2 else 0.1
            sw = 1 if stp % 2 else 0  # лёгкий свинг
            put(drums, hat(), fr(b0 + stp * STEP) + sw * int(0.012 * SR), g, pan=0.25)
    if (b0 - DROP) // BAR % 2 == 1:
        put(drums, hat(True), fr(b0 + 14 * STEP), 0.12, pan=-0.2)

# пэд — с самого начала, тёмный, приоткрывается к фичам и кульминации
for bi in range(-1, len(bar_starts)):
    b0 = DROP + bi * BAR
    root, chord = PROG[bi % 4]
    cut = 600 if b0 < DROP else (900 if b0 < FEAT else (1300 if b0 < CLIMAX else 1700))
    p = pad([m - 12 for m in chord] + [chord[0]], (BAR + 8) / FPS, cut)
    put(music, p, fr(max(0, b0)), 0.55 if b0 >= DROP else 0.42)
    put(send, p, fr(max(0, b0)), 0.12)

# тёмная «рябь» 1/16 в середине спектра (как фактура в референсах)
ACC = [1, .35, .6, .35, .8, .35, .6, .45, 1, .35, .6, .35, .8, .5, .6, .35]
def blip(m, cut):
    t = t_(0.11)
    x = ss.square(2 * np.pi * mid(m) * t, 0.3) + ss.square(2 * np.pi * mid(m + 0.1) * t, 0.3)
    return filt(x, "low", cut) * env(len(t), 0.002, 0.035) * 0.5
ARP = [0, 12, 7, 12, 3, 12, 7, 15]
for bi, b0 in enumerate(bar_starts):
    root, chord = PROG[bi % 4]
    cut = 1100 if b0 < FEAT else (1500 if b0 < CLIMAX else 2200)
    for stp in range(16):
        m = chord[0] - 12 + ARP[stp % 8] + (0 if chord[1] - chord[0] == 3 else 1 if ARP[stp % 8] == 3 else 0)
        put(music, blip(m, cut), fr(b0 + stp * STEP), 0.22 * ACC[stp], pan=(0.3 if stp % 2 else -0.3))

# стабы через такт — сухо, глухо
for bi, b0 in enumerate(bar_starts):
    root, chord = PROG[bi % 4]
    if bi % 2 == 0:
        s = stab(chord, 0.45, 1400 if b0 < CLIMAX else 2000)
        put(music, s, fr(b0 + 6 * STEP), 0.5, pan=-0.15)
        put(send, s, fr(b0 + 6 * STEP), 0.25)

# «пинги»: короткий мотив раз в два такта, широко по панораме
MOTIF = [(0, 76), (3, 71), (6, 67), (11, 74)]
for bi, b0 in enumerate(bar_starts):
    if bi % 2 == 1 or b0 >= CLIMAX:
        for k, (stp, m) in enumerate(MOTIF):
            p = ping(m - (0 if bi % 4 < 2 else 2))
            put(music, p, fr(b0 + stp * STEP), 0.11, pan=(-0.5 if k % 2 else 0.5))
            put(send, p, fr(b0 + stp * STEP), 0.2)

# вступление: «сердцебиение» и всасывающий свелл в дроп
for at in (0, 32):
    put(bass, b808(28, 0.7, drive=1.2), fr(at), 0.35)
sw = noise_swell(1.6, 300, 7000)
put(fx, sw, fr(DROP) - len(sw) - int(0.05 * SR), 0.22)
put(send, sw, fr(DROP) - len(sw) - int(0.05 * SR), 0.15)
put(music, ping(64, 2.2), fr(DROP), 0.16)
put(send, ping(64, 2.2), fr(DROP), 0.35)

# короткие тихие свеллы перед каждой фичей
for a in FEATS:
    s = noise_swell(0.5, 800, 9000)
    put(fx, s, fr(a) - len(s), 0.08, pan=0.3)

# финальный «бум» на логотипе
t = t_(3.0)
sub = b808(28, 3.0, drive=1.8, decay=1.4) * np.exp(-t / 1.1)
ring = (np.sin(2 * np.pi * mid(76) * t) + 0.35 * np.sin(2 * np.pi * mid(88) * t)) * env(len(t), 0.002, 0.9)
crash = filt(rng.standard_normal(len(t)), "band", [300, 4000]) * np.exp(-t / 0.35)
put(bass, sub, fr(BOOM), 1.0)
put(drums, kick_top(), fr(BOOM), 0.7)
put(music, ring, fr(BOOM), 0.1)
put(send, ring, fr(BOOM), 0.4)
put(fx, crash, fr(BOOM), 0.12)
put(send, crash, fr(BOOM), 0.4)

# ───────────── сведение ─────────────
sc = np.ones(N)
for at in KICKS:
    k = fr(at)
    n = min(int(0.3 * SR), N - k)
    tt = np.arange(n) / SR
    sc[k:k + n] = np.minimum(sc[k:k + n], 1 - 0.6 * np.exp(-tt / 0.1))
music *= sc[:, None]
bass *= (sc ** 1.5)[:, None]

pre = fr(DROP)
music[:pre] = filt(music[:pre], "low", 700, 2)   # вступление «через стену»

ir_t = t_(3.2)
ir = np.stack([rng.standard_normal(len(ir_t)), rng.standard_normal(len(ir_t))], 1) * np.exp(-ir_t / 0.8)[:, None]
ir = filt(ir, "low", 4200)
ir /= np.sqrt((ir ** 2).sum(0))
rev = np.stack([ss.fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)

# обрыв перед логотипом: всё, кроме хвоста реверба, глушим на STOP
cut, bm, fade = fr(STOP), fr(BOOM), int(0.012 * SR)
for b_ in (drums, bass, music, fx):
    b_[cut:cut + fade] *= np.linspace(1, 0, fade)[:, None]
    b_[cut + fade:bm] = 0
rev[cut:bm] *= np.linspace(1, 0.25, bm - cut)[:, None]

bass = filt(bass, "low", 3000)
mix = drums * 0.9 + bass * 0.8 + music * 0.9 + fx * 0.9 + rev * 0.5
mix = filt(mix, "high", 25)
mix /= np.abs(mix).max()
mix = np.tanh(1.15 * mix) / np.tanh(1.15)
end = int(END / FPS * SR)
mix = mix[:end]
mix[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]
fo = int(0.8 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
# громкость: −14 LUFS (норма Instagram), пик не выше −1 dBFS
try:
    import pyloudnorm as pyln
    lufs = pyln.Meter(SR).integrated_loudness(mix)
    mix *= 10 ** ((-14 - lufs) / 20)
    print("LUFS", round(lufs, 1), "-> -14")
except ImportError:
    pass
pk = np.abs(mix).max()
if pk > 0.89:  # страховка от клиппинга
    mix *= 0.89 / pk

out = (mix * 32767).astype("<i2")
with wave.open("public/music.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(out.tobytes())
print("ok", len(out) / SR, "s")
