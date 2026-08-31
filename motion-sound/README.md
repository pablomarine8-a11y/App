# Verdi — sonorização do logo reveal

Sound design for the 6-second Verdi logo animation (corn-cob mascot sprouts,
grows, camera pushes in, the "Verdi" wordmark resolves with the mascot as the
tittle of the *i*).

**Three effects, nothing else.** No music, no bed, no percussion.

| Frame | Time | Cue | What it is |
|------:|-----:|-----|------------|
| 5  | 0.17 s | `growth` | a plant pushing up out of the ground; full height by f27 |
| 47 | 1.57 s | `whoosh` | the camera push, closing exactly on the cut |
| 90 | 3.00 s | `reveal` | the logo lands; its tail carries to the end of the frame |

The quiet between the growth settling and the whoosh starting is deliberate —
the picture holds still there too — and the reveal's tail covers the last two
and a half seconds, so nothing extra is needed to fill them.

Everything is synthesised by `tools/sound_design.py`; there are no sampled or
stock sources, so each effect can be moved to the sample and reshaped without
hunting for a replacement library.

## Result

`deliverables/verdi_motion_sound.mp4` — 1080×1920, 30 fps, 6.00 s, AAC 256 kbps
stereo. The bare soundtrack is alongside it as `verdi_soundtrack.wav` if you
need to drop it onto another edit.

- **-13.7 LUFS integrated, -1.08 dBTP**, right on the -14 LUFS social
  platforms normalise to.
- **The video stream is the original, byte for byte** (verified by MD5 of the
  demuxed H.264). Nothing is re-encoded, so the brand green is exactly the
  source green.

`npm run render` writes to `out/`, which is ignored; `deliverables/` holds the
released copy.

## How the three effects are built

`tools/analyze_motion.py` measures per-frame motion energy off the animation.
The camera push turns out to be a **two-stage** move rather than a smooth
ramp, so the whoosh's envelope is driven from that measured curve and tracks
the real acceleration instead of approximating it. It also starts almost
inaudible, which is honest: at f47 the picture has barely begun to move.

- **`growth`** is stick-slip friction — fibre under tension dragged upward —
  with earth and leaves letting go around it. The irregular grip is what makes
  it read as something growing rather than as a filter sweep.
- **`whoosh`** is two noise layers opening upward, one bright and one carrying
  weight underneath, breathing on band-limited noise so it does not sound like
  a stock transition sweep.
- **`reveal`** is a broad soft transient over an inharmonic low body, a bloom
  that opens bright and closes warm, and a wash that holds its level before
  easing away.

Two rules carried through all of it, both learned the hard way on earlier
passes:

- **No pure oscillator left ringing.** A sustained sine reads as electronic
  rather than physical, so the wood modes are deliberately inharmonic
  (1 : 2.31 : 3.87 : 5.62) and die in tens of milliseconds.
- **No periodic modulation.** Steady LFOs are the fastest way to make a
  designed sound register as synthetic, so every wobble here moves on
  band-limited noise.

Two details do the heavy lifting at the cut: frame 89 is a deliberate
near-silence (-23.7 dB) so the logo lands on frame 90 into a hole — it jumps
15 dB, to -8.6 dB, the loudest frame in the piece — and the reveal is gently
saturated rather than limited, which lifts its body without touching the
transient's height.

## Layout

```
data/cues.json          when each effect fires and at what level
data/motion_energy.json per-frame motion curve measured off the animation
src/VerdiReveal.tsx     the Remotion composition (video + the three effects)
tools/dsp.py            synthesis toolkit
tools/sound_design.py   the composition — one function per effect
tools/analyze_motion.py extracts the motion curve
tools/preview_mix.py    bounces a reference mix and reports loudness
tools/loudness.py       ITU-R BS.1770-4 gated loudness and true peak
public/audio/*.wav      the three generated stems
```

`tools/dsp.py` carries a wider palette than these three effects use — dough,
flour, paper, oven, steam, reeds, plucked strings and so on, from earlier
directions. They are left in as a working palette; nothing in the current
composition calls them.

`data/cues.json` is the single source of truth for the timeline: both the
Remotion composition and the Python reference mixer read it, so they cannot
drift apart. Keep them in agreement — `npm run mix` should match the render
to within a couple of tenths of a dB per second, and if it does not, the
reference is lying to you and every level decision made against it is suspect.

Levels are set so the **summed stems** land just under -1 dBTP with no master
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
