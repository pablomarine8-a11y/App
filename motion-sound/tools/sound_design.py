#!/usr/bin/env python3
"""
Verdi -- logo reveal sound design.

Brief: a corn-cob mascot sprouts, grows, the camera pushes in, and the
"Verdi" wordmark resolves with the mascot as the tittle of the i.

Brand read: a bakery that makes bread by hand. So the palette is entirely
acoustic -- nylon-string guitar, felt piano, music box, accordion reeds,
hand percussion and wood -- plus real kitchen gestures: flour puffs, a
wooden tap, crust cooling. Nothing here sweeps, drops or shimmers. The
reveal is a loaf being set down on a board, not a cinematic hit.

Key: G major pentatonic, chosen so the guitar can ring on open strings.
Tempo: 120 BPM, which is the grid the animation is already cut to (the cob
rises on beat 2, the mascot pops on beat 3, and the reveal lands squarely on
beat 3 of bar 2 at 3.00s) -- but written sparely, with a half-time feel, so
it reads unhurried rather than driving.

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
    SR, bandpass, brush, clap, crackle, env_ad, env_swell, fade, felt_piano,
    filt, filt_sweep, flour_puff, impulse_response, music_box, n_samples, noise,
    normalize, note, nylon, osc, place, reed, saturate, shaker, silence, strum,
    sweep, t_axis, to_stereo, upright_bass, widen, wood_knock, write_wav,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "audio")

# A bakery is a small warm room, not a concert hall. Both spaces are short
# and damped -- long bright tails are what made the first pass sound cinematic.
KITCHEN = impulse_response(0.9, decay=0.30, damp=3200, predelay=0.008, seed=7)
ROOM = impulse_response(1.8, decay=0.70, damp=3800, predelay=0.014, seed=11)

CHORD_G = ("G2", "D3", "G3", "B3", "D4", "A4")   # G add9, guitar voicing


# ==========================================================================
# 1. bed -- the room itself
# ==========================================================================
def make_bed(dur: float = 6.0) -> np.ndarray:
    t = t_axis(dur)
    air = noise(dur, seed=21, colour="pink")
    cut = 700 + 260 * np.sin(2 * np.pi * 0.11 * t) + 140 * np.sin(2 * np.pi * 0.27 * t + 1.1)
    air = filt_sweep(air, cut, "low")
    air = filt(air, 150, "high") * (0.5 + 0.1 * np.sin(2 * np.pi * 0.17 * t))

    # a reed drone so quiet it reads as warmth rather than as a note
    drone = reed(note("G2"), dur, detune=6.0, breath=0.05, seed=4) * 0.30
    drone += reed(note("D3"), dur, detune=5.0, breath=0.04, seed=5) * 0.16
    drone *= env_swell(dur, peak_at=0.42, shape=0.8)

    mono = fade(air * 0.62 + drone * 0.38, 0.3, 0.7)
    return widen(mono, 0.45, seed=5)


# ==========================================================================
# 2. sprout -- it breaks the surface (f5-f14)
# ==========================================================================
def make_sprout(dur: float = 0.7) -> np.ndarray:
    out = silence(dur)
    place(out, wood_knock(96, 0.22, seed=31), 0.0, 0.55)      # something set down
    place(out, flour_puff(0.34, seed=32), 0.01, 0.85)         # a soft dry bloom
    # a cloth or a paper bag opening
    cloth = brush(0.3, seed=33, peak_at=0.55, lo=900, hi=4200)
    place(out, cloth, 0.03, 0.4)
    place(out, crackle(0.34, seed=34, density=26, lo=1800, hi=7000), 0.05, 0.16)
    return widen(reverb_(out, KITCHEN, 0.14), 0.28, seed=9)


# ==========================================================================
# 3. rise -- the cob pushes up, lands 0.67s
# ==========================================================================
def make_rise(dur: float = 0.85) -> np.ndarray:
    out = silence(dur)
    place(out, brush(0.24, seed=41, peak_at=0.78, lo=600, hi=4600), 0.0, 0.5)
    # a hand sliding up the neck, then the note
    place(out, nylon(note("G3"), 0.7, brightness=0.9, damp=0.45, seed=42), 0.20, 0.85)
    place(out, nylon(note("D4"), 0.6, brightness=0.8, damp=0.5, seed=43), 0.215, 0.42)
    place(out, wood_knock(150, 0.14, seed=44), 0.20, 0.22)
    return widen(reverb_(out, KITCHEN, 0.18), 0.3, seed=12)


# ==========================================================================
# 4. pop -- face and hair tuft appear (f27-f30)
# ==========================================================================
def make_pop(dur: float = 1.0) -> np.ndarray:
    out = silence(dur)
    place(out, wood_knock(320, 0.16, seed=51), 0.0, 0.68)     # a bright little tock
    place(out, clap(0.22, seed=52), 0.005, 0.18)
    for nm, at, amp in (("G5", 0.075, 0.5), ("B5", 0.135, 0.42), ("D6", 0.195, 0.32)):
        place(out, music_box(note(nm), 0.6, warmth=1.0), at, amp)
    place(out, flour_puff(0.18, seed=53), 0.0, 0.3)
    return widen(reverb_(out, KITCHEN, 0.2), 0.32, seed=15)


# ==========================================================================
# 5. motif -- the brand phrase over the idle (f30-f47)
# ==========================================================================
def make_motif(dur: float = 1.6) -> np.ndarray:
    out = silence(dur)
    for nm, at, amp in (("G4", 0.00, 1.0), ("B4", 0.25, 0.9), ("D5", 0.50, 0.82)):
        place(out, nylon(note(nm), 1.1, brightness=0.85, damp=0.5,
                         seed=61 + int(at * 100)), at, amp * 0.8)
        place(out, felt_piano(note(nm), 1.0, soft=1.0), at, amp * 0.22)
    place(out, upright_bass(note("G2"), 1.2, seed=64), 0.75, 0.5)

    # a reed sustain handing the phrase over to the build rather than
    # leaving a hole between them
    bd = dur - 0.5
    bridge = reed(note("G3"), bd, detune=7.0, breath=0.07, seed=65) * 0.55
    bridge += reed(note("D4"), bd, detune=6.0, breath=0.05, seed=66) * 0.3
    bridge *= env_swell(bd, peak_at=0.7, shape=0.85)
    place(out, bridge, 0.5, 0.82)
    return widen(reverb_(out, ROOM, 0.2), 0.3, seed=18)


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


def make_riser(dur: float = 1.5) -> np.ndarray:
    n = n_samples(dur)
    t = t_axis(dur)

    # the texture follows the two-stage camera push; the ramp makes sure it
    # still arrives; the floor keeps the middle from sagging
    motion = motion_envelope(45, 90, n)
    ramp = (t / dur) ** 1.15
    floor = 0.34 * np.clip(t / 0.12, 0, 1)
    env = np.clip(0.40 * motion + 0.60 * ramp + floor, 0, 1.25)

    out = silence(dur)

    # accordion swelling up a fifth -- the anticipation, played not swept
    sw = reed(note("G3"), dur, detune=9.0, breath=0.10, seed=71) * 0.6
    sw += reed(note("D4"), dur, detune=8.0, breath=0.08, seed=72) * 0.4
    sw += reed(note("B4"), dur, detune=7.0, breath=0.06, seed=73) * 0.22
    out += sw * env * 0.55

    # a brush roll under it
    out += brush(dur, seed=74, peak_at=0.95, lo=500, hi=4200) * env * 0.42

    # bass walking up to the root
    for nm, at, amp in (("D2", 0.00, 0.5), ("E2", 0.50, 0.55), ("F#2", 1.00, 0.6)):
        place(out, upright_bass(note(nm), 0.75, seed=75 + int(at * 10)), at, amp * 0.6)

    # hand percussion accelerating -- mirrors the easing of the zoom
    at, gap = 0.0, 0.155
    while at < dur - 0.05:
        place(out, shaker(0.055, seed=int(at * 10000) % 9999, tone=0.9), at,
              0.34 * (0.3 + 0.7 * (at / dur) ** 1.2))
        gap *= 0.80
        at += max(gap, 0.028)

    # an ascending guitar figure, arriving as the picture does
    figure = ("G3", "B3", "D4", "G4", "B4", "D5", "G5")
    for k, nm in enumerate(figure):
        at = 0.55 + k * 0.115 * (1 - 0.06 * k)
        if at < dur - 0.05:
            place(out, nylon(note(nm), 0.5, brightness=0.9, damp=0.55, seed=80 + k),
                  at, 0.30 + 0.03 * k)

    # claps joining in near the top
    for at, amp in ((1.06, 0.18), (1.20, 0.21), (1.31, 0.24)):
        place(out, clap(0.2, seed=90 + int(at * 100)), at, amp)

    # the mascot whips away just before the cut (f86-f89)
    place(out, brush(0.16, seed=95, peak_at=0.28, lo=400, hi=3600), 1.37, 0.36)

    # a breath of near-silence right before the reveal
    g = n_samples(0.045)
    out[-g:] *= np.linspace(1.0, 0.06, g) ** 1.5

    return widen(reverb_(fade(out, 0.03, 0.004), ROOM, 0.16), 0.38, seed=21)


# ==========================================================================
# 7. the reveal at 3.00s -- a loaf set down on the board
# ==========================================================================
def make_impact(dur: float = 3.0) -> np.ndarray:
    out = silence(dur)

    # the board: a big soft wooden thump, round rather than sharp
    place(out, wood_knock(78, 0.5, seed=101), 0.0, 1.0)
    place(out, wood_knock(124, 0.3, seed=102), 0.004, 0.55)

    # the weight of it, from a plucked bass rather than a synth sub
    place(out, upright_bass(note("G1"), 2.2, seed=103), 0.0, 0.95)
    place(out, upright_bass(note("D2"), 1.6, seed=104), 0.012, 0.4)

    # the chord lands with it
    place(out, strum([note(x) for x in CHORD_G], 2.6, spread=0.016,
                     brightness=1.0, seed=105), 0.0, 0.8)
    for nm, amp in (("G3", 0.5), ("B3", 0.36), ("D4", 0.32)):
        place(out, felt_piano(note(nm), 2.2, soft=1.0), 0.006, amp * 0.5)

    # flour lifting off the crust
    place(out, flour_puff(0.6, seed=106), 0.0, 0.5)
    place(out, clap(0.26, seed=107), 0.0, 0.16)

    out = saturate(out, 1.8)
    return widen(reverb_(fade(out, 0.001, 0.5), ROOM, 0.26), 0.4, seed=24)


# ==========================================================================
# 8. reveal -- the wordmark draws on (f91-f107)
# ==========================================================================
def make_reveal(dur: float = 1.4) -> np.ndarray:
    out = silence(dur)
    # paper or a cloth being smoothed out
    place(out, brush(0.5, seed=111, peak_at=0.5, lo=800, hi=3800), 0.03, 0.2)
    for nm, at, amp in (("D5", 0.06, 0.34), ("G5", 0.16, 0.3), ("B5", 0.27, 0.24),
                        ("D6", 0.38, 0.17), ("G6", 0.50, 0.12)):
        place(out, music_box(note(nm), 0.9, warmth=1.0), at, amp)
    return widen(reverb_(out, ROOM, 0.28), 0.36, seed=27)


# ==========================================================================
# 9. sparkle -- the mascot lands as the tittle of the i (f108)
# ==========================================================================
def make_sparkle(dur: float = 1.3) -> np.ndarray:
    out = silence(dur)
    place(out, music_box(note("G6"), 1.0, warmth=1.0), 0.0, 0.6)
    place(out, music_box(note("D6"), 0.9, warmth=1.0), 0.03, 0.3)
    place(out, wood_knock(520, 0.08, seed=121), 0.0, 0.12)
    return widen(reverb_(out, ROOM, 0.3), 0.34, seed=30)


# ==========================================================================
# 10. chord -- the resolution, holds to the end
# ==========================================================================
def make_chord(dur: float = 3.0) -> np.ndarray:
    out = silence(dur)

    # the guitar rings on
    place(out, strum([note(x) for x in CHORD_G], dur, spread=0.02,
                     brightness=0.85, seed=131), 0.0, 0.7)
    # a second, softer rake so it breathes rather than decays flat
    place(out, strum([note(x) for x in ("G3", "B3", "D4", "G4")], dur - 1.2,
                     spread=0.022, brightness=0.7, seed=132), 1.2, 0.3)

    for nm, amp in (("G2", 0.4), ("D3", 0.3), ("G3", 0.34), ("B3", 0.26), ("D4", 0.22)):
        place(out, felt_piano(note(nm), dur - 0.1, soft=1.0), 0.0, amp * 0.5)

    # accordion holding the pad underneath
    x = np.linspace(0.0, 1.0, n_samples(dur))
    pad = (reed(note("G3"), dur, detune=7.0, breath=0.06, seed=133) * 0.5
           + reed(note("B3"), dur, detune=6.0, breath=0.05, seed=134) * 0.3
           + reed(note("D4"), dur, detune=6.0, breath=0.05, seed=135) * 0.28
           + reed(note("A4"), dur, detune=5.0, breath=0.04, seed=136) * 0.16)
    attack = np.clip(x / 0.05, 0, 1) ** 0.7
    hold = 1.0 - 0.18 * np.clip((x - 0.05) / 0.5, 0, 1)
    release = np.clip((1.0 - x) / 0.45, 0, 1) ** 1.4
    pad *= attack * hold * (0.3 + 0.7 * release) * 0.4
    out += pad

    # the crust cooling under the hold -- the one bit of pure bakery foley
    cr = crackle(dur - 0.6, seed=137, density=13, lo=2200, hi=9000)
    cr *= np.clip(np.linspace(0, 1, len(cr)) / 0.15, 0, 1) * np.linspace(1.0, 0.15, len(cr))
    place(out, cr, 0.6, 0.1)

    return widen(reverb_(fade(out, 0.02, 0.9), ROOM, 0.32), 0.42, seed=33)


# ==========================================================================
def reverb_(x: np.ndarray, ir: np.ndarray, mix: float) -> np.ndarray:
    from dsp import reverb

    return reverb(x, ir, mix)


# Each stem is normalised to its own peak here; the balance between them is
# set by the gains in data/cues.json, which Remotion applies at render time.
STEMS = (
    ("bed",     make_bed,     -11.5),
    ("sprout",  make_sprout,   -5.0),
    ("rise",    make_rise,     -3.0),
    ("pop",     make_pop,      -2.5),
    ("motif",   make_motif,    -2.5),
    ("riser",   make_riser,    -1.5),
    ("impact",  make_impact,   -1.5),
    ("reveal",  make_reveal,   -4.0),
    ("sparkle", make_sparkle,  -4.5),
    ("chord",   make_chord,    -2.5),
)


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    print(f"{'stem':10} {'seconds':>8} {'peak dBFS':>10}")
    print("-" * 30)
    for name, fn, peak_db in STEMS:
        db, secs = write_wav(os.path.join(OUT, f"{name}.wav"), fn(), peak_db)
        print(f"{name:10} {secs:8.3f} {db:10.2f}")
    print(f"\nwrote {len(STEMS)} stems to {OUT}")


if __name__ == "__main__":
    main()
