# Verdi — sonorização do logo reveal

Sound design for the 6-second Verdi logo animation (corn-cob mascot sprouts,
grows, camera pushes in, the "Verdi" wordmark resolves with the mascot as the
tittle of the *i*).

Verdi makes bread by hand, so this is a **foley piece, not a music cue**. There
is no melody, no chord and no pad anywhere in it. What carries the six seconds
is the work itself: a bag opened, flour sifted, dough pressed and slapped on
the bench, a pin rolled, an oven behind it all, and then the loaf set down and
left to crackle as it cools.

The only sustained sources are an oven roar and the resonance of the wooden
board after it is struck. Both are built from filtered noise and broad
resonances rather than oscillators — a steady sine at 50 Hz reads as an
electrical hum, not a flame — so they register as body rather than as notes.

Everything is synthesised by `tools/sound_design.py`; there are no sampled or
stock sources, so each hit can be moved to the sample and reshaped without
hunting for a replacement library.

## Result

`deliverables/verdi_motion_sound.mp4` — 1080×1920, 30 fps, 6.00 s, AAC 256 kbps
stereo. The bare soundtrack is alongside it as `verdi_soundtrack.wav` if you
need to drop it onto another edit.

- **-15.7 LUFS integrated, -1.22 dBTP.** About a decibel under the -14 LUFS
  social platforms normalise to. Foley is transient-heavy and has a naturally
  high crest factor; squashing it the rest of the way would flatten the slaps
  and knocks that make it read as real, so the dynamic range is kept instead.
- **The video stream is the original, byte for byte** (verified by MD5 of the
  demuxed H.264). Nothing is re-encoded, so the brand green is exactly the
  source green.

`npm run render` writes to `out/`, which is ignored; `deliverables/` holds the
released copy.

## How the sound is pitched to the picture

`tools/analyze_motion.py` measures per-frame motion energy off the animation
itself. Two things fell out of that:

1. The animation already sits on a **120 BPM** grid — the cob rises on beat 2
   (0.50 s), the mascot appears on beat 3 (1.00 s), and the reveal lands
   squarely on beat 3 of bar 2 (3.00 s). The kneading is written to that grid,
   with a few milliseconds of drift on each hit: hands land *near* the beat,
   not on it, and quantised foley stops sounding like hands.
2. The camera push is a **two-stage** move, not a smooth ramp. The build's
   envelope is driven from the measured curve, so it tracks the acceleration
   instead of approximating it.

| Frame | Time | Cue | What it is |
|------:|-----:|-----|------------|
| 0   | 0.00 s | `bed`     | the oven and the room, under everything |
| 5   | 0.17 s | `sprout`  | the bag opens, flour goes down |
| 14  | 0.47 s | `rise`    | dough worked upward, pressed onto the bench at 0.67 s |
| 27  | 0.90 s | `pop`     | a puff of flour as the face appears |
| 30  | 1.00 s | `knead`   | hands working eighths on the grid, pin joining at the end |
| 45  | 1.50 s | `build`   | oven opening up, steam, pin and hands accelerating |
| 90  | 3.00 s | `impact`  | the loaf goes down on the board |
| 91  | 3.03 s | `reveal`  | crust answering as the wordmark draws on |
| 108 | 3.60 s | `sparkle` | the mascot lands as the tittle of the *i* |
| 90  | 3.00 s | `hold`    | the loaf resting, crust cooling to the end |

Details that do the heavy lifting:

- **Frame 89 is a deliberate near-silence** (-22.3 dB against -14.7 dB just
  before it) so the loaf lands on frame 90 into a hole. It is the loudest
  frame in the piece at -10.4 dB.
- **Nothing is periodic.** Steam flutter, the roll of the pin and the oven all
  move on band-limited noise rather than an LFO. Regular modulation is the
  fastest way to make foley sound synthesised.
- **Wood is mostly transient.** The knock modes are deliberately inharmonic
  (1 : 2.31 : 3.87 : 5.62) and decay in tens of milliseconds; long modal
  decays leave a sustained low sine behind, which is the synthesised-kick
  signature.
- **The impact and the build are gently saturated, not limited.** Both are
  made of transients that peak long before they sound big; rounding them lifts
  the body and buys about 2 dB of loudness without touching the ceiling.
- The bed ducks under the hit and eases back over the following 45 frames.

## Layout

```
data/cues.json          when each stem fires and at what level
data/motion_energy.json per-frame motion curve measured off the animation
src/VerdiReveal.tsx     the Remotion composition (video + the ten stems)
tools/dsp.py            synthesis toolkit: oscillators, filters, reverb, and
                        the foley generators (dough, flour, paper, rolling
                        pin, oven, steam, wood, crackle, cloth)
tools/sound_design.py   the composition — one function per cue
tools/analyze_motion.py extracts the motion curve
tools/preview_mix.py    bounces a reference mix and reports loudness
tools/loudness.py       ITU-R BS.1770-4 gated loudness and true peak
public/audio/*.wav      the generated stems
```

`data/cues.json` is the single source of truth for the timeline: both the
Remotion composition and the Python reference mixer read it, so they cannot
drift apart. The reference mixer has to reimplement the duck, though, so keep
its envelope identical to the volume callback in `src/VerdiReveal.tsx` — an
earlier version clamped differently and left the bed ducked to the end, which
made the reference read 1.4 dB louder than the actual render.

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
