"""Measure exact batch-gradient variance and run reproducible sampled updates."""

from itertools import product
from random import Random
from statistics import mean, pvariance

TARGETS = (-3, -1, 1, 3)


def gradient(weight, batch):
    return weight - mean(batch)


def gradient_moments(weight, size):
    gradients = [gradient(weight, batch) for batch in product(TARGETS, repeat=size)]
    return mean(gradients), pvariance(gradients)


def trace(start, step_size, steps, size=None, seed=42):
    rng = Random(seed)
    weights = [start]
    for _ in range(steps):
        batch = TARGETS if size is None else rng.choices(TARGETS, k=size)
        weights.append(weights[-1] - step_size * gradient(weights[-1], batch))
    return weights


if __name__ == "__main__":
    for size in (1, 2, 4):
        expected, variance = gradient_moments(1, size)
        print(f"Size {size}: mean gradient {expected:g}, variance {variance:g}")
    for size in (1, 4, None):
        label = "Full dataset" if size is None else f"Size {size}"
        weights = trace(2, 0.25, 4, size)
        print(f"{label} after four updates: {weights[-1]:.6f}")
