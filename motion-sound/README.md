# Verdi — sonorização do logo reveal

Sound design for the 6-second Verdi logo animation (corn-cob mascot sprouts,
grows, camera pushes in, the "Verdi" wordmark resolves with the mascot as the
tittle of the *i*).

Verdi makes bread by hand, so the palette is entirely acoustic: nylon-string
guitar, felt piano, music box, accordion reeds, hand percussion and wood, plus
real kitchen gestures — flour puffs, a wooden tap, crust cooling under the
final hold. Nothing sweeps, drops or shimmers. The reveal is a loaf being set
down on a board, not a cinematic hit.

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

- **-14.7 LUFS integrated, -2.35 dBTP**, comfortably inside the delivery
  ceiling and close to the -14 LUFS social platforms normalise to.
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

Key of **G major pentatonic**, chosen so the guitar can ring on open strings.
Written sparely with a half-time feel, so it reads unhurried rather than
driving.

| Frame | Time | Cue | What it is |
|------:|-----:|-----|------------|
| 0   | 0.00 s | `bed`     | room tone + a reed drone so quiet it reads as warmth |
| 5   | 0.17 s | `sprout`  | wooden tap, flour puff, cloth, a little crackle |
| 14  | 0.47 s | `rise`    | brush sweep into a nylon G3, landing at 0.67 s |
| 27  | 0.90 s | `pop`     | wood tock, a clap, music-box triad as the face appears |
| 30  | 1.00 s | `motif`   | nylon guitar phrase G4–B4–D5, reeds bridging into the build |
| 45  | 1.50 s | `riser`   | accordion swell, brush roll, walking bass, accelerating shakers and claps |
| 90  | 3.00 s | `impact`  | the loaf lands: wooden thump, plucked bass, full strum, flour lifting |
| 90  | 3.00 s | `chord`   | G add9 on guitar, felt piano and reeds; crust cooling underneath |
| 91  | 3.03 s | `reveal`  | music box climbing as the wordmark draws on |
| 108 | 3.60 s | `sparkle` | the mascot lands as the tittle of the *i* |

Three details do the heavy lifting. Frame 89 is a deliberate near-silence so
the reveal on frame 90 lands into a hole. The bed ducks under the hit and eases
back over the following 45 frames. And the impact is gently saturated rather
than limited — a bare wooden transient peaks long before it sounds big, so
rounding the attack lets the hit sit 2 dB above everything else instead of
merely level with the mascot's entrance.

## Layout

```
data/cues.json          when each stem fires and at what level
data/motion_energy.json per-frame motion curve measured off the animation
src/VerdiReveal.tsx     the Remotion composition (video + the ten stems)
tools/dsp.py            synthesis toolkit: oscillators, filters, reverb, and
                        the acoustic voices (nylon, felt piano, music box,
                        reeds, bass, wood, brushes, claps, crackle)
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
