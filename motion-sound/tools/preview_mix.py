#!/usr/bin/env python3
"""
Bounce the stems into a single reference mix and report on it.

This is the audition/QA path. The real mix is done by Remotion at render
time from the same data/cues.json, so what this writes should match the
audio in the delivered MP4.
"""
from __future__ import annotations

import json
import os
import sys
import wave

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import SR, n_samples, normalize, write_wav  # noqa: E402
from loudness import integrated_lufs, true_peak_db  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_wav(path: str) -> np.ndarray:
    with wave.open(path, "rb") as fh:
        assert fh.getsampwidth() == 2, path
        n, ch = fh.getnframes(), fh.getnchannels()
        raw = np.frombuffer(fh.readframes(n), dtype="<i2").astype(np.float64) / 32768.0
    return raw.reshape(-1, ch).T if ch > 1 else np.stack([raw, raw])


def main() -> None:
    with open(os.path.join(ROOT, "data", "cues.json")) as fh:
        sheet = json.load(fh)
    fps = sheet["fps"]
    total = n_samples(sheet["durationInFrames"] / fps)
    mix = np.zeros((2, total))

    duck = sheet.get("duck")
    for cue in sheet["cues"]:
        stem = read_wav(os.path.join(ROOT, "public", "audio", cue["file"]))
        gain = np.full(stem.shape[1], float(cue["gain"]))
        if duck and cue["id"] == duck["target"]:
            start = n_samples(duck["atFrame"] / fps)
            rec = max(n_samples(duck["recoverFrames"] / fps), 1)
            idx = np.arange(stem.shape[1])
            # Must match the volume callback in src/VerdiReveal.tsx exactly:
            # the recovery clamps at 1.0, so the bed returns to full level
            # once the ramp finishes rather than staying ducked to the end.
            through = np.clip((idx - start) / rec, 0.0, 1.0)
            env = np.where(idx < start, 1.0,
                           duck["toGain"] + (1 - duck["toGain"]) * through)
            gain = gain * env
        at = n_samples(cue["frame"] / fps)
        j = min(at + stem.shape[1], total)
        if at < total:
            mix[:, at:j] += stem[:, : j - at] * gain[: j - at]

    # This is exactly what Remotion will sum at render time -- no master
    # processing afterwards -- so the raw sum is what has to behave.
    out = os.path.join(ROOT, "public", "audio", "_preview_mix.wav")
    db, secs = write_wav(out, mix, None)

    mono = mix.mean(axis=0)
    win = n_samples(0.1)
    rms = np.sqrt(np.convolve(mono**2, np.ones(win) / win, mode="same"))

    print(f"mix: {secs:.2f}s")
    print(f"  sample peak : {db:+6.2f} dBFS")
    print(f"  true peak   : {true_peak_db(mix):+6.2f} dBTP   (want <= -1.0)")
    print(f"  integrated  : {integrated_lufs(mix):+6.2f} LUFS  (want ~ -14)")
    print(f"wrote {out}\n")
    print("loudness envelope (100ms RMS):")
    step = n_samples(0.15)
    top = rms.max() + 1e-12
    for i in range(0, len(rms), step):
        v = rms[i:i + step].max() / top
        t = i / SR
        print(f"  {t:4.2f}s |{'█' * int(v * 52):<52}| {20 * np.log10(rms[i:i + step].max() + 1e-12):6.1f} dB")


if __name__ == "__main__":
    main()
