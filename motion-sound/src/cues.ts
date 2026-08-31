import cueSheet from "../data/cues.json";

export type Cue = {
  id: string;
  file: string;
  /** Start frame on the 30fps timeline. */
  frame: number;
  /** Level in the mix. Tuned so the summed stems land at -1.1 dBTP. */
  gain: number;
  note: string;
};

export type Duck = {
  target: string;
  atFrame: number;
  toGain: number;
  recoverFrames: number;
};

export const FPS = cueSheet.fps;
export const DURATION_IN_FRAMES = cueSheet.durationInFrames;
export const CUES: Cue[] = cueSheet.cues;
export const DUCK: Duck = cueSheet.duck;
