#!/usr/bin/env python3
"""
Verdi -- logo reveal sound design.

Brief: a corn-cob mascot sprouts, grows, the camera pushes in, and the
"Verdi" wordmark resolves with the mascot as the tittle of the i.

Verdi makes bread by hand, so this is a foley piece, not a music cue. There
is no melody, no chord and no pad anywhere in it. What carries the six
seconds is the work itself: a bag opened, flour sifted, dough pressed and
slapped on the bench, a pin rolled, an oven behind it all, and then the loaf
set down and left to crackle as it cools.

The only sustained tones are an oven hum -- deliberately inharmonic, so it
reads as a machine rather than a note -- and the resonance of the wooden
board after it is struck. Both are body, not music.

Rhythm still lands on the 120 BPM grid the animation is cut to (the cob rises
on beat 2, the mascot appears on beat 3, the loaf lands on beat 3 of bar 2 at
3.00s). Hands working at a steady tempo read as intent; hands working at
random read as a mistake.

Each cue is its own stem; the timeline lives in the Remotion composition
(src/VerdiReveal.tsx) so levels and placement stay editable.
"""
from __future__ import annotations

import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import (  # noqa: E402
    SR, bandpass, bench_tap, cloth_swipe, crackle, dough_press, env_ad,
    env_swell, fade, filt, filt_sweep, flour_puff, flour_sift,
    impulse_response, knead_slap, n_samples, noise, normalize, oven_hum,
    paper_rustle, place, rand_lfo, reverb, rolling_pin, saturate, silence,
    steam, sweep, t_axis, to_stereo, widen, wood_creak, wood_knock, write_wav,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "audio")

# A bakery is a small hard room. Short and damped -- long bright tails are
# what makes foley sound like a sound-effects library instead of a place.
KITCHEN = impulse_response(0.9, decay=0.28, damp=3400, predelay=0.007, seed=7)
ROOM = impulse_response(1.8, decay=0.60, damp=4000, predelay=0.013, seed=11)

BEAT = 0.5   # seconds, at 120 BPM


# ==========================================================================
# 1. bed -- the oven and the room
# ==========================================================================
def make_bed(dur: float = 6.0) -> np.ndarray:
    t = t_axis(dur)
    hum = oven_hum(dur, seed=21, level=1.0)
    hum *= 0.75 + 0.25 * env_swell(dur, peak_at=0.5, shape=0.7)

    air = noise(dur, seed=22, colour="pink")
    cut = 620 + 220 * np.sin(2 * np.pi * 0.09 * t) + 120 * np.sin(2 * np.pi * 0.23 * t + 1.1)
    air = filt_sweep(air, cut, "low")
    air = filt(air, 130, "high") * 0.32

    mono = fade(hum * 0.7 + air * 0.5, 0.35, 0.8)
    return widen(mono, 0.3, seed=5)


# ==========================================================================
# 2. sprout -- the bag opens, flour goes down (f5-f14)
# ==========================================================================
def make_sprout(dur: float = 0.75) -> np.ndarray:
    out = silence(dur)
    place(out, paper_rustle(0.34, seed=31, density=150), 0.0, 0.9)
    place(out, flour_sift(0.4, seed=32, peak_at=0.45), 0.06, 0.55)
    place(out, flour_puff(0.3, seed=33), 0.02, 0.5)
    place(out, wood_knock(104, 0.2, seed=34), 0.0, 0.3)
    return widen(reverb(out, KITCHEN, 0.13), 0.28, seed=9)


# ==========================================================================
# 3. rise -- dough worked upward, pressed at 0.67s
# ==========================================================================
def make_rise(dur: float = 0.9) -> np.ndarray:
    out = silence(dur)
    place(out, dough_press(0.26, seed=41, wet=1.0), 0.0, 0.8)
    place(out, wood_creak(0.24, seed=42, f0=190, f1=430), 0.01, 0.34)
    place(out, flour_sift(0.22, seed=43, peak_at=0.7), 0.02, 0.3)
    # it settles onto the bench
    place(out, knead_slap(0.3, seed=44, weight=1.05), 0.20, 0.95)
    place(out, flour_puff(0.26, seed=45), 0.20, 0.4)
    return widen(reverb(out, KITCHEN, 0.17), 0.3, seed=12)


# ==========================================================================
# 4. pop -- the face appears (f27-f30)
# ==========================================================================
def make_pop(dur: float = 0.9) -> np.ndarray:
    out = silence(dur)
    place(out, flour_puff(0.22, seed=51), 0.0, 0.95)     # a puff of flour
    place(out, wood_knock(290, 0.13, seed=52), 0.0, 0.5)
    place(out, crackle(0.3, seed=53, density=55, lo=2600, hi=10000), 0.01, 0.34)
    place(out, flour_sift(0.26, seed=54, peak_at=0.3), 0.02, 0.26)
    return widen(reverb(out, KITCHEN, 0.19), 0.32, seed=15)


# ==========================================================================
# 5. knead -- hands working, on the grid (f30-f47)
# ==========================================================================
def make_knead(dur: float = 1.6) -> np.ndarray:
    out = silence(dur)
    # eighths at 120 BPM: press, slap, press, slap
    pattern = ((0.00, 1.00, 1.05), (0.25, 0.55, 0.92), (0.50, 0.85, 1.00),
               (0.75, 0.50, 0.88), (1.00, 0.70, 0.98))
    rng = np.random.default_rng(600)
    for at, amp, weight in pattern:
        # a few milliseconds of drift, because hands land near the beat, not on it
        j = at + rng.uniform(-0.012, 0.012)
        place(out, knead_slap(0.3, seed=61 + int(at * 100), weight=weight),
              max(j, 0.0), amp * 0.85 * rng.uniform(0.9, 1.0))
        place(out, dough_press(0.22, seed=65 + int(at * 100)), max(j, 0.0) + 0.06, amp * 0.3)
    place(out, flour_sift(0.5, seed=69, peak_at=0.4), 0.1, 0.2)
    place(out, rolling_pin(dur - 1.1, seed=70, rate0=5.0, rate1=7.0), 1.1, 0.35)
    return widen(reverb(out, ROOM, 0.16), 0.3, seed=18)


# ==========================================================================
# 6. build -- the push-in (f45-f90). Shaped by the measured camera move.
# ==========================================================================
def motion_envelope(start_f: int, end_f: int, length: int) -> np.ndarray:
    with open(os.path.join(ROOT, "data", "motion_energy.json")) as fh:
        data = json.load(fh)
    e = np.asarray(data["energy"][start_f:end_f], dtype=float)
    e = e / (e.max() + 1e-9)
    env = np.interp(np.linspace(0, len(e) - 1, length), np.arange(len(e)), e)
    k = n_samples(0.02)
    return np.clip(np.convolve(env, np.hanning(k) / np.hanning(k).sum(), mode="same"), 0, 1)


def make_build(dur: float = 1.5) -> np.ndarray:
    n = n_samples(dur)
    t = t_axis(dur)

    # the texture follows the two-stage camera push; the ramp makes sure it
    # still arrives; the floor keeps the middle from sagging
    motion = motion_envelope(45, 90, n)
    ramp = (t / dur) ** 1.0
    floor = 0.50 * np.clip(t / 0.10, 0, 1)
    env = np.clip(0.38 * motion + 0.62 * ramp + floor, 0, 1.35)

    out = silence(dur)

    # the oven opening up behind everything. It is already lit when the build
    # starts, so it carries a floor rather than fading up from nothing --
    # that hole was what made the middle of the build sag.
    oven_env = 0.45 + 0.55 * env
    roar = oven_hum(dur, seed=71, level=1.0) * oven_env * 1.1
    roar += filt_sweep(noise(dur, seed=72), sweep(260, 1400, dur), "low", order=2) * oven_env * 0.5
    out += roar * 0.62

    # steam building
    out += steam(dur, seed=73, peak_at=0.92, lo=1800, hi=9500) * env * 0.42

    # the pin rolling faster and faster
    place(out, rolling_pin(dur, seed=74, rate0=6.0, rate1=26.0), 0.0, 0.55)

    # hands working, accelerating -- mirrors the easing of the zoom
    rng = np.random.default_rng(700)
    at, gap = 0.0, 0.185
    k = 0
    while at < dur - 0.06:
        amp = 0.5 * (0.35 + 0.65 * (at / dur) ** 1.15)
        j = max(at + rng.uniform(-0.010, 0.010), 0.0)
        place(out, knead_slap(0.26, seed=80 + k, weight=1.0 + 0.04 * (k % 3)), j,
              amp * rng.uniform(0.88, 1.0))
        if gap > 0.07:
            place(out, flour_sift(0.14, seed=100 + k, peak_at=0.3), j + gap * 0.5, amp * 0.35)
        gap *= 0.80
        at += max(gap, 0.052)
        k += 1

    # wooden taps filling the gaps as it tightens up
    at2, gap2 = 0.12, 0.16
    while at2 < dur - 0.05:
        place(out, bench_tap(0.11, seed=int(at2 * 9000) % 9999, bright=0.75),
              max(at2 + rng.uniform(-0.008, 0.008), 0.0),
              0.26 * (0.3 + 0.7 * (at2 / dur)))
        gap2 *= 0.82
        at2 += max(gap2, 0.034)

    # the mascot whips away just before the cut (f86-f89) -- an apron pulled
    # past the mic, not a filtered-noise transition swoosh
    place(out, cloth_swipe(0.18, seed=95, peak_at=0.3), 1.36, 0.5)

    # a breath of near-silence right before the loaf lands
    g = n_samples(0.045)
    out[-g:] *= np.linspace(1.0, 0.06, g) ** 1.5

    out = saturate(out, 1.5)
    return widen(reverb(fade(out, 0.03, 0.004), ROOM, 0.15), 0.36, seed=21)


# ==========================================================================
# 7. the reveal at 3.00s -- the loaf goes down on the board
# ==========================================================================
def make_impact(dur: float = 3.0) -> np.ndarray:
    out = silence(dur)

    # the board takes the weight
    place(out, wood_knock(74, 0.55, seed=101), 0.0, 1.0)
    place(out, wood_knock(118, 0.32, seed=102), 0.005, 0.6)
    place(out, knead_slap(0.4, seed=103, weight=0.85), 0.0, 0.9)

    # the low end comes from the board itself: a big inharmonic wooden boom
    # plus a dull air thump, so the weight is wood rather than a synth note
    place(out, wood_knock(46, 1.1, seed=104), 0.0, 0.75)
    boom = filt(noise(0.4, seed=109), 170, "low") * env_ad(0.4, 0.002, 0.10)
    place(out, boom, 0.0, 0.8)

    # flour lifts off the crust and the crust answers
    place(out, flour_puff(0.7, seed=105), 0.0, 0.75)
    place(out, flour_sift(0.8, seed=106, peak_at=0.12), 0.01, 0.35)
    place(out, crackle(0.9, seed=107, density=95, lo=2400, hi=11000), 0.02, 0.42)
    place(out, steam(0.9, seed=108, peak_at=0.08, lo=2000, hi=8500), 0.01, 0.3)

    out = saturate(out, 1.8)
    return widen(reverb(fade(out, 0.001, 0.5), ROOM, 0.24), 0.4, seed=24)


# ==========================================================================
# 8. reveal -- the wordmark draws on (f91-f107)
# ==========================================================================
def make_reveal(dur: float = 1.4) -> np.ndarray:
    out = silence(dur)
    place(out, crackle(1.0, seed=111, density=48, lo=2600, hi=11000), 0.02, 0.9)
    place(out, steam(0.8, seed=112, peak_at=0.2, lo=2400, hi=9000), 0.0, 0.4)
    place(out, paper_rustle(0.45, seed=113, density=70), 0.05, 0.3)
    return widen(reverb(out, ROOM, 0.26), 0.36, seed=27)


# ==========================================================================
# 9. sparkle -- the mascot lands as the tittle of the i (f108)
# ==========================================================================
def make_sparkle(dur: float = 0.9) -> np.ndarray:
    out = silence(dur)
    place(out, wood_knock(430, 0.12, seed=121), 0.0, 0.85)
    place(out, crackle(0.4, seed=122, density=40, lo=3500, hi=12000), 0.0, 0.4)
    place(out, flour_puff(0.16, seed=123), 0.0, 0.25)
    return widen(reverb(out, ROOM, 0.28), 0.34, seed=30)


# ==========================================================================
# 10. hold -- the loaf resting, crust cooling, to the end
# ==========================================================================
def make_hold(dur: float = 3.0) -> np.ndarray:
    out = silence(dur)
    x = np.linspace(0.0, 1.0, n_samples(dur))

    # crust cooling: busy at first, thinning out the whole way
    cr = crackle(dur, seed=131, density=34, lo=2200, hi=10500)
    cr *= np.clip(x / 0.02, 0, 1) * (1 - 0.74 * x) ** 1.25
    place(out, cr, 0.0, 1.0)
    cr2 = crackle(dur, seed=132, density=11, lo=900, hi=4200)
    cr2 *= np.clip(x / 0.05, 0, 1) * (1 - 0.70 * x) ** 1.1
    place(out, cr2, 0.0, 0.45)

    # steam easing off
    place(out, steam(1.6, seed=133, peak_at=0.05, lo=1800, hi=7500), 0.0, 0.34)

    # the board still settling, very low, felt rather than heard
    place(out, wood_knock(62, 1.0, seed=134), 0.0, 0.24)
    place(out, oven_hum(dur, seed=135, level=1.0) * (1 - 0.62 * x), 0.0, 0.30)

    return widen(reverb(fade(out, 0.02, 0.45), ROOM, 0.3), 0.4, seed=33)


# ==========================================================================
# Each stem is normalised to its own peak here; the balance between them is
# set by the gains in data/cues.json, which Remotion applies at render time.
STEMS = (
    ("bed",     make_bed,     -10.2),
    ("sprout",  make_sprout,   -5.0),
    ("rise",    make_rise,     -3.0),
    ("pop",     make_pop,      -2.5),
    ("knead",   make_knead,    -2.5),
    ("build",   make_build,    -1.5),
    ("impact",  make_impact,   -1.5),
    ("reveal",  make_reveal,   -4.0),
    ("sparkle", make_sparkle,  -4.5),
    ("hold",    make_hold,     -3.0),
)


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    for stale in ("motif.wav", "chord.wav", "riser.wav"):
        old = os.path.join(OUT, stale)
        if os.path.exists(old):
            os.remove(old)
            print(f"removed stale {stale}")
    print(f"{'stem':10} {'seconds':>8} {'peak dBFS':>10}")
    print("-" * 30)
    for name, fn, peak_db in STEMS:
        db, secs = write_wav(os.path.join(OUT, f"{name}.wav"), fn(), peak_db)
        print(f"{name:10} {secs:8.3f} {db:10.2f}")
    print(f"\nwrote {len(STEMS)} stems to {OUT}")


if __name__ == "__main__":
    main()
