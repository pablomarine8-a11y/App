# Verdi — sonorização do logo reveal

Sound design for the 6-second Verdi logo animation (corn-cob mascot sprouts,
grows, camera pushes in, the "Verdi" wordmark resolves with the mascot as the
tittle of the *i*).

The audio timeline is a Remotion composition. Every sound is synthesised from
oscillators and noise by `tools/sound_design.py` — there are no sampled or
stock sources — so each hit can be moved to the sample and retuned without
hunting for a replacement library.

## Result

`deliverables/verdi_motion_sound.mp4` — 1080×1920, 30 fps, 6.00 s, AAC 256 kbps
stereo. The bare soundtrack is alongside it as `verdi_soundtrack.wav` if you
need to drop it onto another edit.

`npm run render` writes to `out/`, which is ignored; `deliverables/` holds the
released copy.

- **-15.0 LUFS integrated, -1.08 dBTP.** Roughly 1 dB under the -14 LUFS that
  social platforms normalise to, which keeps the transient punch of a sting
  rather than flattening it to hit a number.
- **The video stream is the original, byte for byte** (verified by MD5 of the
  demuxed H.264). Nothing is re-encoded, so the brand green is exactly the
  source green.

## How the sound is pitched to the picture

`tools/analyze_motion.py` measures per-frame motion energy off the animation
itself. Two things fell out of that:

1. The animation already sits on a **120 BPM** grid — the cob rises on beat 2
   (0.50 s), the mascot pops on beat 3 (1.00 s), and the reveal lands squarely
   on beat 3 of bar 2 (3.00 s). The music is written to that grid.
2. The camera push is a **two-stage** move, not a smooth ramp. The riser's
   amplitude envelope is driven from the measured curve, so the build tracks
   the acceleration instead of approximating it.

Key of **F major pentatonic**, and the palette is warm and acoustic-leaning —
kalimba and marimba tones, breathy air, a woody impact over a deep but soft
sub. A fresh-produce brand should not sound like a metallic sci-fi braam.

| Frame | Time | Cue | What it is |
|------:|-----:|-----|------------|
| 0   | 0.00 s | `bed`     | air + root drone under the whole piece |
| 5   | 0.17 s | `sprout`  | earthy thud, leaves unfurling, dry crackles |
| 14  | 0.47 s | `rise`    | airy whoosh, landing on a woody F4 pluck at 0.67 s |
| 27  | 0.90 s | `pop`     | cartoon boink + three bells as the face and tuft spring in |
| 30  | 1.00 s | `motif`   | kalimba brand phrase (F5–A5–C6), sustained root bridging into the build |
| 45  | 1.50 s | `riser`   | noise + detuned saws + sub, accelerating ticks, whip-away at 2.87 s |
| 90  | 3.00 s | `impact`  | the hit: sub drop 95→33 Hz, warm tom/wood body, air bloom |
| 90  | 3.00 s | `chord`   | F major add9 resolution, holds to the end |
| 91  | 3.03 s | `reveal`  | glass shimmer as the wordmark draws on |
| 108 | 3.60 s | `sparkle` | the mascot lands as the tittle of the *i* |

Two details that do the heavy lifting: frame 89 is a deliberate near-silence
(-23.6 dB against -14.4 dB just before it) so the impact on frame 90 lands
into a hole, and the bed ducks under the hit and eases back over the following
45 frames.

## Layout

```
data/cues.json          when each stem fires and at what level
data/motion_energy.json per-frame motion curve measured off the animation
src/VerdiReveal.tsx     the Remotion composition (video + the ten stems)
tools/dsp.py            synthesis toolkit: oscillators, filters, reverb, voices
tools/sound_design.py   the composition — one function per cue
tools/analyze_motion.py extracts the motion curve
tools/preview_mix.py    bounces a reference mix and reports loudness
public/audio/*.wav      the generated stems
```

`data/cues.json` is the single source of truth for the timeline: both the
Remotion composition and the Python reference mixer read it, so they cannot
drift apart.

Levels are set so the **summed stems** land at -1.1 dBTP with no master
processing after the fact — there is no limiter downstream of Remotion, so the
sum itself has to behave.

## Running it

```bash
npm install
npm run stems     # regenerate the audio (needs python3 + numpy + scipy)
npm run mix       # bounce a reference mix and print loudness/true-peak
npm run studio    # open the Remotion timeline
npm run render    # export the mix and mux it onto the original video
```

`npm run render` is two steps: Remotion renders the mix with `--codec=wav`,
then ffmpeg muxes it against the original video with `-c:v copy`.

Rendering the **composition to video** instead is not the delivery path, for
two reasons: it round trips the frames through the browser, which shifts the
brand green by a few percent, and Remotion's muxer writes the audio edit list
with `media_time=0`, leaving the AAC encoder's 2048 priming samples
uncompensated — a real 42.7 ms audio delay. Going out through ffmpeg gives
`media_time=1024` and sample-accurate sync.

If Remotion cannot download its own Chromium, point it at an existing one:

```bash
REMOTION_BROWSER_EXECUTABLE=/path/to/chrome npm run render
```
