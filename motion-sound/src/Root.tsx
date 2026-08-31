import React from "react";
import { Composition } from "remotion";
import { VerdiReveal } from "./VerdiReveal";
import { DURATION_IN_FRAMES, FPS } from "./cues";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="VerdiReveal"
    component={VerdiReveal}
    durationInFrames={DURATION_IN_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
