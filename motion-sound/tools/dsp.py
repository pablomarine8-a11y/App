"""
A small synthesis toolkit for the Verdi sound design.

Everything in the final mix is generated from oscillators and noise here --
there are no sampled sources -- so every hit can be placed to the sample and
retuned without hunting for a replacement library.
"""
from __future__ import annotations

import numpy as np
from scipy import signal

SR = 48_000


# --------------------------------------------------------------------------
# basics
# --------------------------------------------------------------------------
def n_samples(seconds: float) -> int:
    return int(round(seconds * SR))


def t_axis(seconds: float) -> np.ndarray:
    return np.arange(n_samples(seconds)) / SR


def silence(seconds: float) -> np.ndarray:
    return np.zeros(n_samples(seconds))


def note(name: str) -> float:
    """'F4' / 'A#3' / 'Db5' -> frequency in Hz (A4 = 440)."""
    steps = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    letter, rest = name[0].upper(), name[1:]
    semis = steps[letter]
    while rest and rest[0] in "#b":
        semis += 1 if rest[0] == "#" else -1
        rest = rest[1:]
    octave = int(rest)
    midi = 12 * (octave + 1) + semis
    return 440.0 * 2 ** ((midi - 69) / 12)


def place(dest: np.ndarray, src: np.ndarray, at_seconds: float, gain: float = 1.0) -> None:
    """Mix `src` into `dest` at a time offset, clipped to the buffer."""
    i = n_samples(at_seconds)
    if i >= len(dest):
        return
    j = min(i + len(src), len(dest))
    dest[i:j] += src[: j - i] * gain


# --------------------------------------------------------------------------
# envelopes
# --------------------------------------------------------------------------
def env_ad(seconds: float, attack: float, decay: float, curve: float = 3.0) -> np.ndarray:
    """Attack then exponential decay. `decay` is the time to ~-60 dB."""
    n = n_samples(seconds)
    t = np.arange(n) / SR
    e = np.exp(-curve * t / max(decay, 1e-6))
    a = n_samples(attack)
    if a > 1:
        e[:a] *= np.linspace(0.0, 1.0, a) ** 0.6
    return e


def env_swell(seconds: float, peak_at: float = 0.5, shape: float = 2.0) -> np.ndarray:
    """Rise to a peak then fall away -- for pads and whooshes."""
    n = n_samples(seconds)
    x = np.linspace(0.0, 1.0, n)
    p = np.clip(peak_at, 1e-3, 1 - 1e-3)
    up = np.clip(x / p, 0, 1) ** shape
    down = np.clip((1 - x) / (1 - p), 0, 1) ** shape
    return np.minimum(up, down) if peak_at < 1 else up


def fade(x: np.ndarray, fade_in: float = 0.005, fade_out: float = 0.02) -> np.ndarray:
    """Guard against clicks at buffer edges."""
    y = x.copy()
    a, b = n_samples(fade_in), n_samples(fade_out)
    if a > 1:
        y[:a] *= np.linspace(0, 1, a)
    if b > 1:
        y[-b:] *= np.linspace(1, 0, b)
    return y


# --------------------------------------------------------------------------
# oscillators
# --------------------------------------------------------------------------
def sweep(f0: float, f1: float, seconds: float, curve: str = "exp") -> np.ndarray:
    """Frequency contour in Hz."""
    n = n_samples(seconds)
    x = np.linspace(0.0, 1.0, n)
    if curve == "exp":
        return f0 * (f1 / f0) ** x
    if curve == "log":
        return f0 + (f1 - f0) * (1 - (1 - x) ** 2)
    return f0 + (f1 - f0) * x


def osc(freq, seconds: float, kind: str = "sine", phase0: float = 0.0) -> np.ndarray:
    """Oscillator; `freq` may be a scalar or a per-sample contour."""
    n = n_samples(seconds)
    f = np.full(n, float(freq)) if np.isscalar(freq) else np.asarray(freq)[:n]
    ph = phase0 + 2 * np.pi * np.cumsum(f) / SR
    if kind == "sine":
        return np.sin(ph)
    if kind == "tri":
        return 2 / np.pi * np.arcsin(np.sin(ph))
    if kind == "saw":
        return 2 * ((ph / (2 * np.pi)) % 1.0) - 1
    if kind == "square":
        return np.sign(np.sin(ph))
    raise ValueError(kind)


def noise(seconds: float, seed: int = 0, colour: str = "white") -> np.ndarray:
    rng = np.random.default_rng(seed)
    x = rng.normal(0.0, 1.0, n_samples(seconds))
    if colour == "pink":
        b, a = [0.049922, -0.095993, 0.050612, -0.004408], [1, -2.494956, 2.017265, -0.522189]
        x = signal.lfilter(b, a, x)
        x /= np.max(np.abs(x)) + 1e-9
    return x


# --------------------------------------------------------------------------
# filters
# --------------------------------------------------------------------------
def filt(x: np.ndarray, cutoff: float, btype: str = "low", order: int = 2) -> np.ndarray:
    fc = np.clip(cutoff, 20.0, SR * 0.45) / (SR / 2)
    b, a = signal.butter(order, fc, btype=btype)
    return signal.lfilter(b, a, x)


def bandpass(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    lo = np.clip(lo, 20.0, SR * 0.44)
    hi = np.clip(hi, lo * 1.05, SR * 0.45)
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return signal.lfilter(b, a, x)


def filt_sweep(x: np.ndarray, cutoff: np.ndarray, btype: str = "low",
               order: int = 2, block: int = 128) -> np.ndarray:
    """Time-varying filter, processed in short blocks with state carried over."""
    y = np.zeros_like(x)
    cutoff = np.asarray(cutoff)
    zi = None
    for i in range(0, len(x), block):
        j = min(i + block, len(x))
        fc = float(np.clip(cutoff[i:j].mean(), 20.0, SR * 0.45))
        b, a = signal.butter(order, fc / (SR / 2), btype=btype)
        if zi is None:
            zi = signal.lfilter_zi(b, a) * x[i]
        if len(zi) != max(len(a), len(b)) - 1:
            zi = np.zeros(max(len(a), len(b)) - 1)
        y[i:j], zi = signal.lfilter(b, a, x[i:j], zi=zi)
    return y


# --------------------------------------------------------------------------
# voices
# --------------------------------------------------------------------------
def bell(freq: float, seconds: float, ratio: float = 2.01, index: float = 4.0,
         decay: float | None = None, attack: float = 0.002) -> np.ndarray:
    """FM bell -- glassy, used for the sparkles and the logo tings."""
    d = decay if decay is not None else seconds * 0.45
    t = t_axis(seconds)
    mod = np.sin(2 * np.pi * freq * ratio * t) * index * np.exp(-3 * t / (d * 0.45))
    y = np.sin(2 * np.pi * freq * t + mod) * env_ad(seconds, attack, d)
    return y


def mallet(freq: float, seconds: float, brightness: float = 1.0) -> np.ndarray:
    """Marimba/kalimba-ish struck tone: inharmonic partials + a mallet tick."""
    partials = ((1.0, 1.00, 1.00), (3.93, 0.28 * brightness, 0.38),
                (9.35, 0.09 * brightness, 0.16), (2.0, 0.12, 0.55))
    y = np.zeros(n_samples(seconds))
    for mult, amp, dec in partials:
        f = freq * mult
        if f > SR * 0.45:
            continue
        y += osc(f, seconds, "sine") * env_ad(seconds, 0.001, seconds * dec) * amp
    tick = noise(min(0.012, seconds), seed=int(freq) % 997)
    tick = bandpass(tick, 1800, 7000) * env_ad(min(0.012, seconds), 0.0002, 0.006)
    y[: len(tick)] += tick * 0.28 * brightness
    return y / (np.max(np.abs(y)) + 1e-9)


def pluck(freq: float, seconds: float, damp: float = 0.5, seed: int = 1) -> np.ndarray:
    """Karplus-Strong -- a woody, organic pluck for the growth accents."""
    n = n_samples(seconds)
    N = max(2, int(SR / freq))
    rng = np.random.default_rng(seed)
    buf = rng.normal(0, 1, N)
    buf = filt(buf, 4000, "low")
    out = np.zeros(n)
    idx = 0
    a = 0.5 - 0.5 * (1 - damp) * 0.1
    for i in range(n):
        cur = buf[idx]
        nxt = buf[(idx + 1) % N]
        buf[idx] = (cur * a + nxt * (1 - a)) * 0.996
        out[i] = cur
        idx = (idx + 1) % N
    return out / (np.max(np.abs(out)) + 1e-9)


# --------------------------------------------------------------------------
# acoustic voices -- the palette for a handmade bakery
# --------------------------------------------------------------------------
def nylon(freq: float, seconds: float, brightness: float = 1.0,
          damp: float = 0.5, seed: int = 1) -> np.ndarray:
    """Karplus-Strong nylon-string pluck: warm, woody, a real pick attack."""
    n = n_samples(seconds)
    N = max(2, int(round(SR / freq)))
    rng = np.random.default_rng(seed)

    # a plucked string is excited by a short shaped burst, not white noise
    exc = rng.normal(0, 1, N)
    exc = filt(exc, 1400 + 2600 * brightness, "low")
    exc *= np.linspace(1.0, 0.25, N) ** 0.7

    buf = exc.copy()
    out = np.zeros(n)
    idx = 0
    # heavier damping = the string dies sooner, as nylon does against steel
    a = 0.5 + 0.16 * (1.0 - damp)
    loss = 0.9995 - 0.0016 * damp
    for i in range(n):
        cur = buf[idx]
        nxt = buf[(idx + 1) % N]
        buf[idx] = (cur * a + nxt * (1 - a)) * loss
        out[i] = cur
        idx = (idx + 1) % N

    # a little box resonance so it sounds like a guitar and not a wire
    body = filt(out, 220, "low") * 0.35 + bandpass(out, 90, 260) * 0.3
    out = out + body
    k = min(n_samples(0.004), N, n)          # short strings hold fewer samples
    out[:k] += exc[:k] * 0.25 * brightness
    return fade(out / (np.max(np.abs(out)) + 1e-9), 0.0005, 0.02)


def strum(freqs, seconds: float, spread: float = 0.018, brightness: float = 1.0,
          seed: int = 1, updown: int = 1) -> np.ndarray:
    """A chord raked across the strings rather than hit all at once."""
    out = silence(seconds)
    order = list(freqs)[:: updown]
    for k, f in enumerate(order):
        v = nylon(f, max(seconds - k * spread, 0.05), brightness, 0.5, seed + k)
        place(out, v, k * spread, 1.0 - 0.06 * k)
    return out / (np.max(np.abs(out)) + 1e-9)


def felt_piano(freq: float, seconds: float, soft: float = 1.0) -> np.ndarray:
    """Upright piano with felt over the hammers: soft attack, no bite."""
    t = t_axis(seconds)
    B = 0.0004                       # string inharmonicity
    y = np.zeros(len(t))
    for k in range(1, 9):
        f = freq * k * np.sqrt(1 + B * k * k)
        if f > SR * 0.45:
            break
        amp = (1.0 / k) ** 1.35
        dec = seconds * (0.55 / (1 + 0.5 * (k - 1)))
        y += np.sin(2 * np.pi * f * t) * np.exp(-3 * t / max(dec, 1e-3)) * amp
    thump = osc(sweep(freq * 1.4, freq * 0.95, 0.03), 0.03, "sine")
    thump *= env_ad(0.03, 0.001, 0.012)
    y[: len(thump)] += thump * 0.25
    y = filt(y, 3200 + 1800 * (1 - soft), "low")     # the felt
    y *= env_ad(seconds, 0.004 * soft, seconds * 0.5)
    return y / (np.max(np.abs(y)) + 1e-9)


def music_box(freq: float, seconds: float, warmth: float = 1.0) -> np.ndarray:
    """A struck tine -- glockenspiel/music box. Additive, so it stays sweet
    where an FM bell would turn glassy."""
    t = t_axis(seconds)
    y = np.zeros(len(t))
    for mult, amp, dec in ((1.0, 1.0, 0.55), (2.76, 0.22, 0.28), (5.40, 0.06, 0.13)):
        f = freq * mult
        if f > SR * 0.45:
            continue
        y += np.sin(2 * np.pi * f * t) * np.exp(-3 * t / (seconds * dec)) * amp
    tick = noise(min(0.008, seconds), seed=int(freq) % 733)
    tick = bandpass(tick, 2500, 9000) * env_ad(min(0.008, seconds), 0.0003, 0.003)
    y[: len(tick)] += tick * 0.14
    y = filt(y, 5200 + 2500 * (1 - warmth), "low")
    return y / (np.max(np.abs(y)) + 1e-9)


def reed(freq: float, seconds: float, detune: float = 8.0, breath: float = 0.12,
         seed: int = 2) -> np.ndarray:
    """Accordion / harmonium reed: detuned pairs, slow vibrato, some air."""
    t = t_axis(seconds)
    vib = 1 + 0.003 * np.sin(2 * np.pi * 4.6 * t + 0.7)
    y = np.zeros(len(t))
    for cents, amp in ((-detune, 0.5), (0.0, 0.6), (+detune, 0.5)):
        f = freq * 2 ** (cents / 1200) * vib
        y += osc(f, seconds, "saw") * amp
    y = bandpass(y, max(freq * 0.7, 60), 2600, order=2)
    air = filt(noise(seconds, seed=seed), 2600, "low") * breath
    return (y * 0.8 + air) / (np.max(np.abs(y * 0.8 + air)) + 1e-9)


def upright_bass(freq: float, seconds: float, seed: int = 5) -> np.ndarray:
    """Plucked double bass: round, woody, no synth sub underneath it."""
    v = nylon(freq, seconds, brightness=0.25, damp=0.85, seed=seed)
    v = filt(v, 900, "low")
    v += osc(freq, seconds, "sine") * env_ad(seconds, 0.006, seconds * 0.35) * 0.55
    return v / (np.max(np.abs(v)) + 1e-9)


def wood_knock(freq: float, seconds: float = 0.18, seed: int = 6) -> np.ndarray:
    """Wooden tap -- a spoon on a board, a loaf set down."""
    t = t_axis(seconds)
    y = np.sin(2 * np.pi * freq * t) * np.exp(-3 * t / (seconds * 0.16))
    y += np.sin(2 * np.pi * freq * 2.4 * t) * np.exp(-3 * t / (seconds * 0.07)) * 0.35
    click = bandpass(noise(0.006, seed=seed), 600, 4200) * env_ad(0.006, 0.0002, 0.002)
    y[: len(click)] += click * 0.5
    return y / (np.max(np.abs(y)) + 1e-9)


def shaker(seconds: float = 0.06, seed: int = 7, tone: float = 1.0) -> np.ndarray:
    y = bandpass(noise(seconds, seed=seed), 3000 * tone, 9500 * tone)
    return y * env_ad(seconds, 0.0008, seconds * 0.22)


def brush(seconds: float, seed: int = 8, peak_at: float = 0.7,
          lo: float = 700, hi: float = 5200) -> np.ndarray:
    """A brush swept across a drum head."""
    y = bandpass(noise(seconds, seed=seed), lo, hi)
    return y * env_swell(seconds, peak_at=peak_at, shape=1.5)


def clap(seconds: float = 0.22, seed: int = 9) -> np.ndarray:
    """Hands -- a few reflections, not one clean burst."""
    out = silence(seconds)
    rng = np.random.default_rng(seed)
    for k, at in enumerate((0.0, 0.009, 0.017, 0.028)):
        b = bandpass(noise(0.05, seed=seed + k), 900, 5200)
        b *= env_ad(0.05, 0.0004, 0.014)
        place(out, b, at + rng.uniform(0, 0.003), 1.0 - 0.18 * k)
    tail = bandpass(noise(0.16, seed=seed + 40), 700, 3200) * env_ad(0.16, 0.004, 0.055)
    place(out, tail, 0.02, 0.22)
    return out / (np.max(np.abs(out)) + 1e-9)


def flour_puff(seconds: float = 0.3, seed: int = 10) -> np.ndarray:
    """Soft dry burst -- flour, dough, a cloth shaken out."""
    y = noise(seconds, seed=seed)
    y = filt_sweep(y, sweep(2200, 380, seconds), "low", order=2)
    y = filt(y, 140, "high")
    return y * env_ad(seconds, 0.006, seconds * 0.3)


def crackle(seconds: float, seed: int = 11, density: float = 40.0,
            lo: float = 2500, hi: float = 11000) -> np.ndarray:
    """Crust cooling. Sparse tiny ticks, never a rhythm."""
    out = silence(seconds)
    rng = np.random.default_rng(seed)
    at = 0.0
    while at < seconds - 0.01:
        d = 0.012
        t = bandpass(noise(d, seed=int(rng.integers(1, 10**6))), lo, hi)
        t *= env_ad(d, 0.0002, 0.0035)
        place(out, t, at, rng.uniform(0.25, 1.0))
        at += rng.exponential(1.0 / density)
    return out / (np.max(np.abs(out)) + 1e-9)


# --------------------------------------------------------------------------
# space and glue
# --------------------------------------------------------------------------
def impulse_response(seconds: float = 2.6, decay: float = 1.1, damp: float = 5200.0,
                     predelay: float = 0.018, seed: int = 7) -> np.ndarray:
    rng = np.random.default_rng(seed)
    t = t_axis(seconds)
    ir = rng.normal(0, 1, len(t)) * np.exp(-3.5 * t / decay)
    ir *= 1 - np.exp(-t / 0.012)          # soften the very front
    ir = filt(ir, damp, "low")
    ir = filt(ir, 140, "high")
    ir = np.concatenate([np.zeros(n_samples(predelay)), ir])
    return ir / (np.sqrt(np.sum(ir**2)) + 1e-9)


def reverb(x: np.ndarray, ir: np.ndarray, mix: float = 0.3) -> np.ndarray:
    wet = signal.fftconvolve(x, ir)[: len(x)]
    peak = np.max(np.abs(wet)) + 1e-9
    wet = wet / peak * (np.max(np.abs(x)) + 1e-9)
    return x * (1 - mix) + wet * mix


def saturate(x: np.ndarray, drive: float = 1.5) -> np.ndarray:
    return np.tanh(x * drive) / np.tanh(drive)


def widen(mono: np.ndarray, amount: float = 0.35, seed: int = 3) -> np.ndarray:
    """Mono -> (2, n) stereo with decorrelated sides. Stays mono-compatible."""
    rng = np.random.default_rng(seed)
    ir = rng.normal(0, 1, n_samples(0.03)) * np.exp(-np.linspace(0, 6, n_samples(0.03)))
    side = signal.fftconvolve(mono, ir)[: len(mono)]
    side /= np.max(np.abs(side)) + 1e-9
    side *= np.max(np.abs(mono)) + 1e-9
    return np.stack([mono + side * amount, mono - side * amount])


def to_stereo(x: np.ndarray) -> np.ndarray:
    return x if x.ndim == 2 else np.stack([x, x])


def pad_to(x: np.ndarray, seconds: float) -> np.ndarray:
    st = to_stereo(x)
    n = n_samples(seconds)
    if st.shape[1] >= n:
        return st[:, :n]
    return np.pad(st, ((0, 0), (0, n - st.shape[1])))


def normalize(x: np.ndarray, peak_db: float = -1.0) -> np.ndarray:
    target = 10 ** (peak_db / 20)
    p = np.max(np.abs(x)) + 1e-12
    return x * (target / p)


def write_wav(path: str, x: np.ndarray, peak_db: float | None = -1.0) -> tuple[float, float]:
    """Write 16-bit stereo WAV. Returns (peak dBFS, duration seconds)."""
    import wave

    st = to_stereo(np.asarray(x, dtype=np.float64))
    if peak_db is not None:
        st = normalize(st, peak_db)
    peak = float(np.max(np.abs(st)))
    st = np.clip(st, -1.0, 1.0)
    inter = (st.T.reshape(-1) * 32767.0).astype("<i2")
    with wave.open(path, "wb") as fh:
        fh.setnchannels(2)
        fh.setsampwidth(2)
        fh.setframerate(SR)
        fh.writeframes(inter.tobytes())
    db = 20 * np.log10(peak + 1e-12)
    return db, st.shape[1] / SR
