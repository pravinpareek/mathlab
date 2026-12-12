"""Compute PCA for a two-feature sample without external dependencies."""

from math import atan2, cos, fsum, sin, sqrt


def pca(rows, keep):
    if len(rows) < 2 or any(len(row) != 2 for row in rows) or keep not in (0, 1, 2):
        raise ValueError("Use a two-feature sample and keep zero, one, or two components.")
    n = len(rows)
    means = tuple(fsum(col) / n for col in zip(*rows))
    centered = [tuple(x - mean for x, mean in zip(row, means)) for row in rows]
    a = fsum(x * x for x, y in centered)
    b = fsum(x * y for x, y in centered)
    d = fsum(y * y for x, y in centered)
    angle = atan2(2 * b, a - d) / 2
    axes = ((cos(angle), sin(angle)), (-sin(angle), cos(angle)))
    scores = [tuple(fsum(x * axis for x, axis in zip(row, v)) for v in axes) for row in centered]
    squares = tuple(fsum(score**2 for score in col) for col in zip(*scores))
    reconstructed = [
        tuple(means[j] + fsum(row[i] * axes[i][j] for i in range(keep)) for j in range(2))
        for row in scores
    ]
    total = fsum(squares)
    explained = fsum(squares[:keep]) / total if total else None
    error = fsum((x - fit)**2 for row, fitted in zip(rows, reconstructed) for x, fit in zip(row, fitted))
    return means, tuple(sqrt(value) for value in squares), explained, error


if __name__ == "__main__":
    cloud = ((-2, -2), (2, 2), (-1, 1), (1, -1))
    means, singulars, _, _ = pca(cloud, 1)
    print(f"Mean = {means}")
    print(f"Centered singular values = {tuple(round(value, 6) for value in singulars)}")
    for keep in range(3):
        _, _, explained, error = pca(cloud, keep)
        print(f"Keep {keep}: explained {explained:.0%}, squared error {round(error, 9):g}")
