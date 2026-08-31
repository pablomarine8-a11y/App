import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { CUES } from "./cues";

/**
 * The Verdi logo reveal with its sound design.
 *
 * The picture is untouched -- every frame of the source motion graphic is
 * passed straight through. What this composition adds is three effects,
 * placed against beats measured off the animation itself (see
 * tools/analyze_motion.py):
 *
 *   f5   0.17s  growth -- the plant pushes up, at full height by f27
 *   f47  1.57s  whoosh -- the camera push, closing exactly on the cut
 *   f90  3.00s  reveal -- the logo lands; its tail runs to the end
 *
 * There is no music and no bed. The quiet between the growth settling and
 * the whoosh starting is deliberate: the picture holds still there too.
 *
 * Levels come from data/cues.json and are tuned so the summed stems land
 * just under -1 dBTP with no master processing after the fact.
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

      {CUES.map((cue) => (
        <Sequence
          key={cue.id}
          name={`${cue.id} — ${cue.note}`}
          from={cue.frame}
          durationInFrames={durationInFrames - cue.frame}
        >
          <Audio src={staticFile(`audio/${cue.file}`)} volume={cue.gain} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
