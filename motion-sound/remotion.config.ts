import { Config } from "@remotion/cli/config";

// Remotion's job in this project is the audio timeline. `npm run render`
// exports the mix with `--codec=wav` and muxes it against the untouched
// original video stream, so the delivered picture is the source stream bit
// for bit. Video-encoding options are therefore left at their defaults --
// several of them (crf, pixel format, audio codec) are rejected outright by
// the wav codec, and a video render would round trip the frames through the
// browser, which shifts the brand green by a few percent.
Config.setChromiumOpenGlRenderer("angle");

// Lets a sandbox point Remotion at a Chromium it already has instead of
// downloading one: REMOTION_BROWSER_EXECUTABLE=/path/to/chrome npm run render
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
