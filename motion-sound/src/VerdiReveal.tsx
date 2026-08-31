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
 * ten synthesised stems placed against the beats measured off the animation
 * itself (see tools/analyze_motion.py), which land on a 120 BPM grid.
 *
 *   f5   0.17s  leaves break ground
 *   f14  0.47s  the cob pushes up, landing on F4
 *   f27  0.90s  face and hair tuft spring in
 *   f30  1.00s  kalimba brand phrase over the idle
 *   f45  1.50s  the push-in build starts
 *   f90  3.00s  THE REVEAL -- impact, sub drop, F major add9 resolution
 *   f108 3.60s  the mascot lands as the tittle of the i
 *
 * Levels come from data/cues.json and are tuned so the summed stems hit
 * -1.1 dBTP / -15 LUFS with no master processing after the fact.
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
