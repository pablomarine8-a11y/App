import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { CUES, DUCK } from "./cues";

/**
 * The Verdi logo reveal with its sound design.
 *
 * The picture is untouched -- every frame of the source motion graphic is
 * passed straight through. What this composition adds is the audio timeline:
 * ten synthesised foley stems placed against the beats measured off the
 * animation itself (see tools/analyze_motion.py), which land on a 120 BPM grid.
 *
 * Verdi makes bread by hand, so this is a foley piece rather than a music cue:
 * no melody, no chord, no pad. The work carries it.
 *
 *   f5   0.17s  the bag opens, flour goes down
 *   f14  0.47s  dough worked upward, pressed onto the bench at f20
 *   f27  0.90s  a puff of flour as the face appears
 *   f30  1.00s  hands kneading eighths on the grid
 *   f45  1.50s  the oven opens up; pin and hands accelerate
 *   f90  3.00s  THE REVEAL -- the loaf goes down on the board
 *   f108 3.60s  the mascot lands as the tittle of the i
 *
 * Levels come from data/cues.json and are tuned so the summed stems hit
 * -1.1 dBTP / -15.4 LUFS with no master processing after the fact.
 */
export const VerdiReveal: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#71A05F" }}>
      <OffthreadVideo
        src={staticFile("verdi_motion.mp4")}
        // The source has no audio track; this is belt and braces.
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />

      {CUES.map((cue) => {
        const isDucked = cue.id === DUCK.target;

        // The bed steps back for the impact so the hit has room, then eases
        // back in under the logo hold.
        const volume = isDucked
          ? (frame: number) => {
              const absolute = cue.frame + frame;
              if (absolute < DUCK.atFrame) return cue.gain;
              const through = Math.min(
                (absolute - DUCK.atFrame) / DUCK.recoverFrames,
                1,
              );
              return cue.gain * (DUCK.toGain + (1 - DUCK.toGain) * through);
            }
          : cue.gain;

        return (
          <Sequence
            key={cue.id}
            name={`${cue.id} — ${cue.note}`}
            from={cue.frame}
            durationInFrames={durationInFrames - cue.frame}
          >
            <Audio src={staticFile(`audio/${cue.file}`)} volume={volume} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
