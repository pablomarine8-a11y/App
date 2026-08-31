#!/usr/bin/env python3
"""
Verdi -- logo reveal sound design.

Brief: a corn-cob mascot sprouts, grows, the camera pushes in, and the
"Verdi" wordmark resolves with the mascot as the tittle of the i.
Brand read: fresh, organic, wholesome, friendly. So the palette is warm and
acoustic-leaning -- kalimba and marimba tones, breathy air, a woody impact
with a deep but soft sub -- rather than the metallic braam a tech logo would
take.

Key: F major pentatonic.  Tempo: 120 BPM, which is the grid the animation is
already cut to (cob rises on beat 2, mascot pops on beat 3, reveal lands
squarely on beat 3 of bar 2 at 3.00s).

Each cue is written as its own stem; the timeline lives in the Remotion
composition (src/VerdiReveal.tsx) so levels and placement stay editable.
"""
from __future__ import annotations

import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import (  # noqa: E402
    SR, bandpass, bell, env_ad, env_swell, fade, filt, filt_sweep, impulse_response,
    mallet, n_samples, noise, normalize, note, osc, pad_to, place, pluck, reverb,
    saturate, silence, sweep, t_axis, to_stereo, widen, write_wav,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "audio")

HALL = impulse_response(2.6, decay=1.15, damp=5200, seed=7)
ROOM = impulse_response(1.2, decay=0.42, damp=6500, seed=11)


# ==========================================================================
# 1. bed -- air under the whole piece
# ==========================================================================
def make_bed(dur: float = 6.0) -> np.ndarray:
    t = t_axis(dur)
    air = noise(dur, seed=21, colour="pink")
    # slow breathing filter so the floor never sits still
    cut = 900 + 500 * np.sin(2 * np.pi * 0.13 * t) + 260 * np.sin(2 * np.pi * 0.31 * t + 1.1)
    air = filt_sweep(air, cut, "low")
    air = filt(air, 180, "high") * (0.55 + 0.12 * np.sin(2 * np.pi * 0.19 * t))

    # a barely-there root drone so the silence has a key
    drone = (osc(note("F2"), dur, "sine") * 0.5
             + osc(note("C3"), dur, "sine") * 0.28
             + osc(note("F3"), dur, "tri") * 0.12)
    drone *= 0.35 * env_swell(dur, peak_at=0.45, shape=0.8)

    mono = fade(air * 0.5 + drone * 0.5, 0.25, 0.6)
    return widen(mono, 0.5, seed=5)


# ==========================================================================
# 2. sprout -- leaves unfurl (f5-f14)
# ==========================================================================
def make_sprout(dur: float = 0.6) -> np.ndarray:
    # soft earthy thud as it breaks ground
    thud = osc(sweep(120, 62, 0.18), 0.18, "sine") * env_ad(0.18, 0.002, 0.075)

    # the unfurl itself: a narrow band of noise opening upward
    body = noise(0.42, seed=33)
    body = filt_sweep(body, sweep(240, 1700, 0.42), "low", order=3)
    body = filt_sweep(body, sweep(180, 900, 0.42), "high", order=2)
    body *= env_swell(0.42, peak_at=0.55, shape=1.4) * 0.9

    out = silence(dur)
    place(out, thud, 0.0, 0.55)
    place(out, body, 0.02, 0.85)

    # a few dry leaf crackles
    rng = np.random.default_rng(4)
    for at in (0.09, 0.17, 0.24, 0.31, 0.37):
        d = 0.03
        crack = bandpass(noise(d, seed=int(at * 1000)), 1400, 6000)
        crack *= env_ad(d, 0.0005, 0.010)
        place(out, crack, at + rng.uniform(-0.01, 0.01), 0.22)

    return widen(reverb(fade(out), ROOM, 0.18), 0.3, seed=9)


# ==========================================================================
# 3. rise -- the cob pushes up out of the leaves (f15-f20, lands 0.67s)
# ==========================================================================
def make_rise(dur: float = 0.75) -> np.ndarray:
    out = silence(dur)

    # airy upward whoosh
    air = noise(0.26, seed=44)
    air = filt_sweep(air, sweep(500, 4200, 0.26), "low", order=3)
    air = filt_sweep(air, sweep(300, 2200, 0.26), "high", order=2)
    air *= env_swell(0.26, peak_at=0.72, shape=1.6)
    place(out, air, 0.0, 0.75)

    # tonal body under it so the move has pitch, not just wind
    tone = osc(sweep(190, 760, 0.24), 0.24, "tri") * env_swell(0.24, 0.7, 1.8)
    place(out, tone, 0.0, 0.30)

    # it lands: a woody pluck on the root
    land = pluck(note("F4"), 0.45, damp=0.55, seed=6) * env_ad(0.45, 0.001, 0.26)
    place(out, land, 0.20, 0.62)
    mal = mallet(note("C5"), 0.35, brightness=0.7) * 0.5
    place(out, mal, 0.20, 0.45)

    return widen(reverb(fade(out), ROOM, 0.22), 0.32, seed=12)


# ==========================================================================
# 4. pop -- face and hair tuft appear (f27-f30)
# ==========================================================================
def make_pop(dur: float = 0.95) -> np.ndarray:
    out = silence(dur)

    # cartoon "boink": fast upward pitch blip, lightly saturated for character
    blip = osc(sweep(250, 1150, 0.13), 0.13, "sine") * env_ad(0.13, 0.001, 0.055)
    place(out, saturate(blip, 2.2), 0.0, 0.85)

    # lip-pop transient to give it a mouth-like front
    click = bandpass(noise(0.012, seed=55), 900, 4500) * env_ad(0.012, 0.0003, 0.005)
    place(out, click, 0.0, 0.5)

    # the tuft springs up: three bells climbing the pentatonic
    for i, (nm, at) in enumerate((("F5", 0.085), ("A5", 0.145), ("C6", 0.205))):
        b = bell(note(nm), 0.5, ratio=3.01, index=2.2, decay=0.2)
        place(out, b, at, 0.34 - i * 0.05)

    # a soft bounce underneath so it feels springy
    boing = osc(sweep(420, 300, 0.2), 0.2, "tri") * env_ad(0.2, 0.004, 0.09)
    place(out, boing, 0.06, 0.18)

    return widen(reverb(fade(out), ROOM, 0.24), 0.35, seed=15)


# ==========================================================================
# 5. motif -- the brand phrase while the mascot idles (f30-f47)
# ==========================================================================
def make_motif(dur: float = 1.5) -> np.ndarray:
    out = silence(dur)
    # eighths at 120 BPM
    for nm, at, amp in (("F5", 0.00, 1.00), ("A5", 0.25, 0.92), ("C6", 0.50, 0.85)):
        place(out, mallet(note(nm), 0.9, brightness=0.85), at, amp * 0.8)
    # low root grounding into the build
    place(out, mallet(note("F3"), 1.0, brightness=0.5), 0.75, 0.5)
    place(out, bell(note("F6"), 0.6, ratio=2.01, index=1.6, decay=0.22), 0.50, 0.12)

    # and a sustained root under it, so the phrase hands over to the riser
    # rather than leaving a hole between them
    bridge_d = dur - 0.5
    bridge = (osc(note("F3"), bridge_d, "tri") * 0.6
              + osc(note("C4"), bridge_d, "sine") * 0.3
              + osc(note("F4"), bridge_d, "sine") * 0.15)
    bridge *= env_swell(bridge_d, peak_at=0.70, shape=0.85) * 0.5
    bridge = filt(bridge, 2600, "low")
    place(out, bridge, 0.5, 0.95)
    return widen(reverb(fade(out), HALL, 0.26), 0.3, seed=18)


# ==========================================================================
# 6. riser -- the push-in (f45-f90). Envelope driven by measured motion.
# ==========================================================================
def motion_envelope(start_f: int, end_f: int, length: int) -> np.ndarray:
    with open(os.path.join(ROOT, "data", "motion_energy.json")) as fh:
        data = json.load(fh)
    e = np.asarray(data["energy"][start_f:end_f], dtype=float)
    e = e / (e.max() + 1e-9)
    # stretch the per-frame curve out to audio rate and smooth the stair-steps
    env = np.interp(np.linspace(0, len(e) - 1, length), np.arange(len(e)), e)
    k = n_samples(0.02)
    env = np.convolve(env, np.hanning(k) / np.hanning(k).sum(), mode="same")
    return np.clip(env, 0, 1)


def make_riser(dur: float = 1.5) -> np.ndarray:
    n = n_samples(dur)
    t = t_axis(dur)

    # blend the real motion curve with a guaranteed ramp: the texture follows
    # the two-stage camera push, the ramp makes sure it still arrives. The
    # floor keeps the middle of the build from sagging -- the camera barely
    # moves early on, but the music still has to be going somewhere.
    motion = motion_envelope(45, 90, n)
    ramp = (t / dur) ** 1.15
    floor = 0.34 * np.clip(t / 0.12, 0, 1)
    env = np.clip(0.40 * motion + 0.60 * ramp + floor, 0, 1.25)

    # noise layer opening up
    nz = noise(dur, seed=66)
    nz = filt_sweep(nz, sweep(220, 7600, dur), "high", order=2)
    nz = filt_sweep(nz, sweep(2400, 11000, dur), "low", order=2)
    layer_noise = nz * env * 0.72

    # detuned saw cluster climbing two octaves
    tonal = np.zeros(n)
    for cents, amp in ((-7, 0.5), (0, 0.6), (+9, 0.5)):
        f = sweep(note("F3") * 2 ** (cents / 1200), note("F5") * 2 ** (cents / 1200), dur)
        tonal += osc(f, dur, "saw") * amp
    tonal = filt_sweep(tonal, sweep(500, 9500, dur), "low", order=2) * env * 0.42

    # sub swell
    sub = osc(sweep(40, 58, dur), dur, "sine") * env * 0.55

    # a held tension tone climbing a fifth underneath everything
    hold = (osc(sweep(note("F3"), note("C4"), dur), dur, "tri") * 0.6
            + osc(sweep(note("F4"), note("C5"), dur), dur, "sine") * 0.25)
    hold *= (0.50 + 0.50 * ramp) * 0.62

    out = layer_noise + tonal + sub + hold

    # accelerating woody ticks -- mirrors the easing of the zoom
    at, gap = 0.0, 0.155
    while at < dur - 0.05:
        d = 0.05
        tick = bandpass(noise(d, seed=int(at * 10000) % 9999), 700, 5200)
        tick *= env_ad(d, 0.0004, 0.016)
        amp = 0.30 * (0.25 + 0.75 * (at / dur) ** 1.3)
        place(out, tick, at, amp)
        gap *= 0.80
        at += max(gap, 0.028)

    # the mascot whips away just before the cut (f86-f89)
    away = noise(0.16, seed=77)
    away = filt_sweep(away, sweep(6000, 700, 0.16), "low", order=3)
    away *= env_swell(0.16, 0.3, 1.3)
    place(out, away, 1.37, 0.55)

    # reverse swell into the hit
    rev = noise(0.34, seed=88)
    rev = filt(rev, 3000, "high")
    rev *= np.linspace(0, 1, n_samples(0.34)) ** 2.4
    place(out, rev, dur - 0.34, 0.35)

    # and the classic breath of near-silence right before the impact
    gapn = n_samples(0.045)
    out[-gapn:] *= np.linspace(1.0, 0.06, gapn) ** 1.5

    return widen(fade(out, 0.03, 0.004), 0.42, seed=21)


# ==========================================================================
# 7. impact -- the reveal at 3.00s
# ==========================================================================
def make_impact(dur: float = 3.0) -> np.ndarray:
    n = n_samples(dur)

    # sub drop, kept mono and clean so it survives small speakers
    drop = osc(sweep(95, 33, 0.5), 0.5, "sine") * env_ad(0.5, 0.001, 0.34)
    sub = np.zeros(n)
    sub[: len(drop)] += drop
    sub += osc(33.0, dur, "sine") * env_ad(dur, 0.002, 1.15) * 0.55
    sub += osc(49.5, dur, "sine") * env_ad(dur, 0.004, 0.7) * 0.2   # fifth, adds weight
    sub = saturate(sub, 2.1)

    # warm body: a tom-ish drop plus a wooden knock -- organic, not metallic
    body = silence(0.3)
    place(body, osc(sweep(165, 70, 0.22), 0.22, "sine") * env_ad(0.22, 0.001, 0.13), 0.0, 0.9)
    place(body, osc(230.0, 0.16, "tri") * env_ad(0.16, 0.0008, 0.055), 0.0, 0.45)
    place(body, bandpass(noise(0.09, seed=99), 320, 1500) * env_ad(0.09, 0.0004, 0.028), 0.0, 0.5)

    # a soft-edged transient: enough to define the hit, not a metallic crack
    trans = bandpass(noise(0.02, seed=101), 2200, 8500) * env_ad(0.02, 0.0002, 0.007)

    # air bloom blowing outward behind the hit
    bloom = noise(0.75, seed=111)
    bloom = filt_sweep(bloom, sweep(7000, 1100, 0.75), "low", order=2)
    bloom *= env_ad(0.75, 0.004, 0.3)

    front = silence(dur)
    place(front, body, 0.0, 1.0)
    place(front, trans, 0.0, 0.45)
    place(front, bloom, 0.005, 0.42)
    front = reverb(front, HALL, 0.34)

    st = widen(front, 0.45, seed=24)
    st = st + sub[None, :] * 0.95          # sub sits centred under both sides
    return np.stack([fade(ch, 0.001, 0.5) for ch in st])


# ==========================================================================
# 8. reveal -- the wordmark draws on (f91-f107)
# ==========================================================================
def make_reveal(dur: float = 1.3) -> np.ndarray:
    out = silence(dur)

    # the letters drawing in: a soft band of air swelling and closing
    draw = noise(0.55, seed=123)
    draw = bandpass(draw, 900, 4200, order=2)
    draw *= env_swell(0.55, peak_at=0.5, shape=1.6)
    place(out, draw, 0.03, 0.16)

    # glass shimmer climbing as it resolves
    for nm, at, amp in (("C6", 0.06, 0.30), ("F6", 0.16, 0.26), ("A6", 0.27, 0.20),
                        ("C7", 0.38, 0.14), ("F6", 0.50, 0.12)):
        place(out, bell(note(nm), 0.8, ratio=2.01, index=1.5, decay=0.34), at, amp)

    # a fine upward glass sweep tying it together
    glass = osc(sweep(1400, 4200, 0.45), 0.45, "sine") * env_swell(0.45, 0.6, 2.0)
    place(out, glass, 0.05, 0.07)

    return widen(reverb(fade(out), HALL, 0.4), 0.4, seed=27)


# ==========================================================================
# 9. sparkle -- the mascot lands as the tittle of the i (f108)
# ==========================================================================
def make_sparkle(dur: float = 1.2) -> np.ndarray:
    out = silence(dur)
    place(out, bell(note("F6"), 0.9, ratio=2.01, index=1.8, decay=0.4), 0.0, 0.55)
    place(out, bell(note("A6"), 0.8, ratio=3.01, index=1.2, decay=0.3), 0.035, 0.28)
    place(out, bell(note("C7"), 0.6, ratio=2.01, index=1.0, decay=0.2), 0.075, 0.16)
    tw = bandpass(noise(0.05, seed=131), 6000, 13000) * env_ad(0.05, 0.001, 0.02)
    place(out, tw, 0.0, 0.10)
    return widen(reverb(fade(out), HALL, 0.42), 0.38, seed=30)


# ==========================================================================
# 10. chord -- the brand resolution, F major add9, holds to the end
# ==========================================================================
def make_chord(dur: float = 3.0) -> np.ndarray:
    voices = (("F3", 0.55, "sine"), ("C4", 0.40, "sine"), ("F4", 0.36, "tri"),
              ("A4", 0.34, "sine"), ("C5", 0.22, "sine"), ("G5", 0.16, "sine"))
    pad = np.zeros(n_samples(dur))
    for nm, amp, kind in voices:
        f = note(nm)
        # two slightly detuned copies per voice for warmth
        pad += osc(f * 0.9985, dur, kind) * amp * 0.5
        pad += osc(f * 1.0015, dur, kind) * amp * 0.5
    # attack, then hold most of its level before easing away, so the logo
    # hold has something under it right to the end of the frame
    x = np.linspace(0.0, 1.0, n_samples(dur))
    attack = np.clip(x / 0.06, 0, 1) ** 0.7
    body_hold = 1.0 - 0.15 * np.clip((x - 0.06) / 0.5, 0, 1)
    release = np.clip((1.0 - x) / 0.42, 0, 1) ** 1.5
    shape = attack * body_hold * (0.35 + 0.65 * release)
    pad *= shape * 0.6
    pad = filt(pad, 9000, "low")

    out = pad
    # a gentle arpeggio landing on the hit
    for nm, at, amp in (("F4", 0.00, 0.5), ("A4", 0.07, 0.42),
                        ("C5", 0.14, 0.34), ("F5", 0.21, 0.28)):
        place(out, mallet(note(nm), 1.4, brightness=0.6), at, amp * 0.55)

    # a slow shimmer over the hold so the tail keeps some air as it decays
    shimmer = noise(dur, seed=141)
    shimmer = bandpass(shimmer, 4500, 12000, order=2)
    x2 = np.linspace(0.0, 1.0, n_samples(dur))
    shimmer *= (np.clip(x2 / 0.1, 0, 1) * np.clip((1 - x2) / 0.55, 0, 1) ** 1.2) * 0.09
    place(out, shimmer, 0.0, 1.0)
    for nm, at, amp in (("C6", 0.30, 0.06), ("F6", 0.95, 0.05), ("A6", 1.70, 0.035)):
        place(out, bell(note(nm), 1.3, ratio=2.01, index=1.2, decay=0.6), at, amp)

    return widen(reverb(fade(out, 0.02, 0.9), HALL, 0.45), 0.45, seed=33)


# ==========================================================================
# Each stem is normalised to its own peak here; the balance between them is
# set by the gains in data/cues.json, which Remotion applies at render time.
STEMS = (
    ("bed",     make_bed,     -11.0),
    ("sprout",  make_sprout,   -5.0),
    ("rise",    make_rise,     -3.0),
    ("pop",     make_pop,      -2.5),
    ("motif",   make_motif,    -2.5),
    ("riser",   make_riser,    -1.5),
    ("impact",  make_impact,   -2.2),
    ("reveal",  make_reveal,   -4.0),
    ("sparkle", make_sparkle,  -4.5),
    ("chord",   make_chord,    -3.0),
)


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    print(f"{'stem':10} {'seconds':>8} {'peak dBFS':>10}")
    print("-" * 30)
    for name, fn, peak_db in STEMS:
        audio = fn()
        db, secs = write_wav(os.path.join(OUT, f"{name}.wav"), audio, peak_db)
        print(f"{name:10} {secs:8.3f} {db:10.2f}")
    print(f"\nwrote {len(STEMS)} stems to {OUT}")


if __name__ == "__main__":
    main()
