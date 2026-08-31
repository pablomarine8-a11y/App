"""ITU-R BS.1770-4 gated loudness, so mix decisions are made against real numbers."""
from __future__ import annotations

import numpy as np
from scipy import signal

SR = 48_000

# 48 kHz K-weighting: stage 1 high-shelf, stage 2 RLB high-pass.
_SHELF_B = np.array([1.53512485958697, -2.69169618940638, 1.19839281085285])
_SHELF_A = np.array([1.0, -1.69065929318241, 0.73248077421585])
_RLB_B = np.array([1.0, -2.0, 1.0])
_RLB_A = np.array([1.0, -1.99004745483398, 0.99007225036621])


def k_weight(x: np.ndarray) -> np.ndarray:
    y = signal.lfilter(_SHELF_B, _SHELF_A, x)
    return signal.lfilter(_RLB_B, _RLB_A, y)


def _block_loudness(chans: np.ndarray, block: int, hop: int) -> np.ndarray:
    n = chans.shape[1]
    out = []
    for i in range(0, max(n - block + 1, 1), hop):
        ms = np.mean(chans[:, i:i + block] ** 2, axis=1)
        out.append(-0.691 + 10 * np.log10(np.sum(ms) + 1e-12))
    return np.asarray(out)


def integrated_lufs(stereo: np.ndarray) -> float:
    """Gated integrated loudness of a (2, n) float array."""
    k = np.stack([k_weight(c) for c in stereo])
    block, hop = int(0.4 * SR), int(0.1 * SR)
    lb = _block_loudness(k, block, hop)
    lb = lb[lb > -70.0]                       # absolute gate
    if lb.size == 0:
        return -np.inf
    # relative gate at -10 LU below the ungated mean
    powers = 10 ** ((lb + 0.691) / 10)
    rel = -0.691 + 10 * np.log10(powers.mean() + 1e-12) - 10.0
    keep = lb > rel
    if not keep.any():
        return float(lb.mean())
    return float(-0.691 + 10 * np.log10(10 ** ((lb[keep] + 0.691) / 10).mean() + 1e-12))


def short_term_lufs(stereo: np.ndarray, window: float = 0.4) -> np.ndarray:
    k = np.stack([k_weight(c) for c in stereo])
    block = int(window * SR)
    hop = int(0.05 * SR)
    return _block_loudness(k, block, hop)


def true_peak_db(stereo: np.ndarray, oversample: int = 4) -> float:
    up = np.stack([signal.resample_poly(c, oversample, 1) for c in stereo])
    return float(20 * np.log10(np.max(np.abs(up)) + 1e-12))


def limiter(stereo: np.ndarray, ceiling_db: float = -1.0,
            attack: float = 0.002, release: float = 0.12) -> np.ndarray:
    """Smooth peak limiter -- catches sums that would clip without pumping."""
    ceiling = 10 ** (ceiling_db / 20)
    peak = np.max(np.abs(stereo), axis=0)
    over = np.maximum(peak / ceiling, 1.0)
    a = int(max(attack * SR, 1))
    win = np.ones(a * 2 + 1)
    over = np.maximum.reduce([np.roll(over, s) for s in range(-a, a + 1)])
    r = int(max(release * SR, 1))
    kernel = np.exp(-np.arange(r) / (r / 4))
    kernel /= kernel.sum()
    gain = 1.0 / np.convolve(over, kernel, mode="same")
    gain = np.minimum(gain, 1.0)
    return stereo * gain
