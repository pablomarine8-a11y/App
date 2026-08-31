#!/usr/bin/env python3
"""
Extract a per-frame motion-energy curve from the source motion graphic.

The curve is written to data/motion_energy.json and is used by
sound_design.py to shape the riser, so the build in the audio tracks the
acceleration of the camera move frame for frame instead of being guessed.

Usage:  python3 tools/analyze_motion.py public/verdi_motion.mp4
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np

W, H = 96, 171  # small proxy; enough for an energy curve, fast to decode
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ffmpeg_bin() -> str:
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        return "ffmpeg"


def probe_fps(path: str) -> float:
    out = subprocess.run(
        [ffmpeg_bin(), "-i", path], capture_output=True, text=True
    ).stderr
    for token in out.split():
        pass
    # parse "30 fps" out of the stream line
    for line in out.splitlines():
        if " fps" in line and "Video:" in line:
            parts = line.split(",")
            for p in parts:
                p = p.strip()
                if p.endswith("fps"):
                    return float(p[:-3].strip())
    return 30.0


def load_gray(path: str) -> np.ndarray:
    with tempfile.TemporaryDirectory() as tmp:
        raw = os.path.join(tmp, "gray.raw")
        subprocess.run(
            [
                ffmpeg_bin(), "-y", "-v", "error", "-i", path,
                "-vf", f"scale={W}:{H}", "-pix_fmt", "gray",
                "-f", "rawvideo", raw,
            ],
            check=True,
        )
        a = np.fromfile(raw, dtype=np.uint8)
    n = a.size // (W * H)
    return a[: n * W * H].reshape(n, H, W).astype(np.float32)


def main() -> None:
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "public", "verdi_motion.mp4")
    frames = load_gray(src)
    n = len(frames)
    fps = probe_fps(src)

    # Mean absolute inter-frame difference = how much is moving right now.
    diff = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2))
    energy = np.concatenate([[0.0], diff])

    # Ink coverage = how much of the frame is not background. Tracks the
    # logo growing in and the hard reset at the reveal.
    bg = float(np.median(frames[0]))
    ink = (np.abs(frames - bg) > 12).mean(axis=(1, 2))

    payload = {
        "fps": fps,
        "frames": n,
        "durationInSeconds": round(n / fps, 4),
        "energy": [round(float(v), 4) for v in energy],
        "energyMax": round(float(energy.max()), 4),
        "ink": [round(float(v), 5) for v in ink],
    }
    dst = os.path.join(ROOT, "data", "motion_energy.json")
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, "w") as fh:
        json.dump(payload, fh, indent=1)

    peak = int(np.argmax(energy))
    # The reveal is the hard emptiest point *after* the camera peaks.
    reveal = int(np.argmin(ink[peak:]) + peak)
    print(f"{n} frames @ {fps} fps ({n / fps:.2f}s)")
    print(f"peak motion  f{peak} ({peak / fps:.2f}s) energy={energy[peak]:.2f}")
    print(f"reveal reset f{reveal} ({reveal / fps:.2f}s) ink={ink[reveal] * 100:.2f}%")
    print(f"wrote {dst}")


if __name__ == "__main__":
    main()
