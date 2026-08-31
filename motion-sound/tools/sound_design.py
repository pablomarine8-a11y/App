#!/usr/bin/env python3
"""
Verdi -- logo reveal sound design.

Three effects, nothing else:

    growth   f5   0.17s   a plant pushing up out of the ground
    whoosh   f47  1.57s   the camera push, closing exactly on the cut
    reveal   f90  3.00s   the logo lands, and its tail carries to the end

There is no music, no bed and no percussion. The gap between the growth
settling and the whoosh starting is deliberate -- the picture holds still
there too -- and the reveal's tail covers the last two and a half seconds,
so nothing extra is needed to fill them.

Everything is synthesised in tools/dsp.py. Two rules carried over from
earlier passes and kept here: no pure oscillators left ringing (a sustained
sine reads as electronic, so wood modes are inharmonic and die in tens of
milliseconds), and no periodic modulation (steady LFOs are what make
designed sounds read as synthetic, so every wobble here moves on
band-limited noise).

The timings come from tools/analyze_motion.py, which measures the animation
frame by frame; the whoosh is shaped by that same curve, so it tracks the
real acceleration of the camera rather than approximating it.
"""
from __future__ import annotations

import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import (  # noqa: E402
    brush, crackle, env_ad, env_swell, fade, filt, filt_sweep, impulse_response,
    n_samples, noise, place, rand_lfo, reverb, saturate, silence, sweep,
    t_axis, widen, wood_creak, wood_knock, write_wav,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "audio")

ROOM = impulse_response(1.8, decay=0.60, damp=4000, predelay=0.013, seed=11)
TAIL = impulse_response(2.8, decay=1.05, damp=4600, predelay=0.02, seed=17)


# ==========================================================================
# 1. growth -- the plant comes up (f5-f30)
# ==========================================================================
def make_growth(dur: float = 2.1) -> np.ndarray:
    out = silence(dur)

    # the stalk itself: fibre under tension, dragged upward. Stick-slip
    # friction is what makes this read as something growing rather than as a
    # filter sweep.
    place(out, wood_creak(0.85, seed=41, f0=170, f1=880), 0.0, 1.0)
    place(out, wood_creak(0.5, seed=42, f0=320, f1=1500), 0.18, 0.35)

    # earth and leaves letting go around it
    place(out, crackle(0.8, seed=43, density=30, lo=1400, hi=7000), 0.0, 0.4)

    # air moving as it opens out
    air = brush(0.9, seed=44, peak_at=0.72, lo=400, hi=3800)
    air *= rand_lfo(0.9, 6.0, seed=45, floor=0.5)
    place(out, air, 0.02, 0.42)

    # it reaches full height and settles (the face arrives at f27 = 0.90s)
    place(out, wood_knock(140, 0.3, seed=46), 0.73, 0.5)
    place(out, crackle(0.45, seed=47, density=42, lo=2200, hi=9000), 0.73, 0.3)

    out = saturate(out, 1.4)
    return widen(reverb(fade(out, 0.01, 0.55), TAIL, 0.34), 0.32, seed=9)


# ==========================================================================
# 2. whoosh -- the camera push (f47-f90), ending on the cut
# ==========================================================================
def motion_envelope(start_f: int, end_f: int, length: int) -> np.ndarray:
    with open(os.path.join(ROOT, "data", "motion_energy.json")) as fh:
        data = json.load(fh)
    e = np.asarray(data["energy"][start_f:end_f], dtype=float)
    e = e / (e.max() + 1e-9)
    env = np.interp(np.linspace(0, len(e) - 1, length), np.arange(len(e)), e)
    k = n_samples(0.02)
    return np.clip(np.convolve(env, np.hanning(k) / np.hanning(k).sum(), mode="same"), 0, 1)


def make_whoosh(dur: float = 1.4333) -> np.ndarray:
    n = n_samples(dur)
    t = t_axis(dur)

    # follows the measured camera move, with a ramp under it so it always
    # arrives. It starts almost inaudible, which is honest: at f47 the
    # picture has barely begun to move.
    motion = motion_envelope(47, 90, n)
    env = np.clip(0.40 * motion + 0.60 * (t / dur) ** 1.35 + 0.12, 0, 1.2)

    # the body of the whoosh, opening upward
    body = noise(dur, seed=51)
    body = filt_sweep(body, sweep(240, 6200, dur), "high", order=2)
    body = filt_sweep(body, sweep(1500, 13000, dur), "low", order=2)

    # a lower layer so it has weight and not just hiss
    low = noise(dur, seed=52)
    low = filt_sweep(low, sweep(140, 900, dur), "low", order=2)
    low = filt(low, 70, "high")

    out = body * env * 0.9 + low * env * 0.55

    # let it breathe, so it does not sound like a stock transition sweep
    out *= rand_lfo(dur, 5.0, seed=53, floor=0.72)

    # a breath of near-silence right before the logo lands
    g = n_samples(0.05)
    out[-g:] *= np.linspace(1.0, 0.05, g) ** 1.6

    out = saturate(out, 1.5)
    return widen(reverb(fade(out, 0.04, 0.004), ROOM, 0.14), 0.42, seed=21)


# ==========================================================================
# 3. reveal -- the logo lands at 3.00s, tail runs to the end
# ==========================================================================
def make_reveal(dur: float = 3.0) -> np.ndarray:
    out = silence(dur)

    # the hit: a broad soft transient over an inharmonic low body. No sine
    # sub, so it stays round instead of turning into a synth kick.
    place(out, wood_knock(52, 1.0, seed=61), 0.0, 1.0)
    place(out, wood_knock(96, 0.5, seed=62), 0.004, 0.5)
    thump = filt(noise(0.45, seed=63), 190, "low") * env_ad(0.45, 0.002, 0.11)
    place(out, thump, 0.0, 0.9)

    # the bloom opening outward behind it, bright closing to warm
    bloom = noise(1.0, seed=64)
    bloom = filt_sweep(bloom, sweep(9000, 900, 1.0), "low", order=2)
    bloom *= env_ad(1.0, 0.003, 0.34)
    place(out, bloom, 0.0, 0.62)

    # a little sparkle in the first moment, then it clears
    place(out, crackle(0.9, seed=65, density=60, lo=2600, hi=11000), 0.01, 0.3)

    # and the wash that carries the logo hold to the end of the frame
    wash = brush(dur - 0.1, seed=66, peak_at=0.10, lo=280, hi=4600)
    wash *= rand_lfo(dur - 0.1, 1.6, seed=67, floor=0.6)
    # hold most of its level before easing away, so the last two seconds of
    # logo hold still have something under them
    xw = np.linspace(0.0, 1.0, len(wash))
    wash *= 0.45 + 0.55 * np.clip((1.0 - xw) / 0.5, 0, 1) ** 0.9
    place(out, wash, 0.02, 0.5)

    out = saturate(out, 1.7)
    return widen(reverb(fade(out, 0.001, 0.55), TAIL, 0.42), 0.4, seed=24)


# ==========================================================================
# Each stem is normalised to its own peak here; the balance between them is
# set by the gains in data/cues.json, which Remotion applies at render time.
STEMS = (
    ("growth", make_growth, -2.5),
    ("whoosh", make_whoosh, -2.0),
    ("reveal", make_reveal, -1.05),
)

STALE = ("bed.wav", "sprout.wav", "rise.wav", "pop.wav", "knead.wav",
         "build.wav", "impact.wav", "sparkle.wav", "hold.wav",
         "motif.wav", "chord.wav", "riser.wav")


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    for stale in STALE:
        old = os.path.join(OUT, stale)
        if os.path.exists(old):
            os.remove(old)
            print(f"removed stale {stale}")
    print(f"\n{'stem':10} {'seconds':>8} {'peak dBFS':>10}")
    print("-" * 30)
    for name, fn, peak_db in STEMS:
        db, secs = write_wav(os.path.join(OUT, f"{name}.wav"), fn(), peak_db)
        print(f"{name:10} {secs:8.3f} {db:10.2f}")
    print(f"\nwrote {len(STEMS)} stems to {OUT}")


if __name__ == "__main__":
    main()
