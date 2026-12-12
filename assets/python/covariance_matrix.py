"""Compute centered moments of paired observations."""

from math import fsum


def covariance(rows, *, sample=True):
    denominator = len(rows) - int(sample)
    if denominator < 1 or not rows[0] or any(len(row) != len(rows[0]) for row in rows):
        raise ValueError("Use a nonempty rectangular dataset and enough observations.")
    columns = list(zip(*rows))
    means = [fsum(col) / len(rows) for col in columns]
    centered = [tuple(x - mean for x in col) for col, mean in zip(columns, means)]
    return tuple(tuple(fsum(x * y for x, y in zip(a, b)) / denominator for b in centered) for a in centered)


def combination_variance(matrix, weights):
    if len(matrix) != len(weights) or any(len(row) != len(weights) for row in matrix):
        raise ValueError("Provide one weight per covariance dimension.")
    return fsum(weights[i] * entry * weights[j] for i, row in enumerate(matrix) for j, entry in enumerate(row))


if __name__ == "__main__":
    data = tuple((x, x) for x in range(-2, 3))
    print(f"Sample covariance = {covariance(data)}")
    print(f"Population covariance = {covariance(data, sample=False)}")
    print(f"Weighted variance from matrix = {combination_variance(((4, 3), (3, 9)), (0.5, 0.5)):g}")
