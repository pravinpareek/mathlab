"""Fit a small least-squares problem using modified Gram–Schmidt."""

from math import fsum, hypot, ulp


def dot(a, b):
    return fsum(x * y for x, y in zip(a, b))


def thin_qr(matrix):
    if not matrix or not matrix[0] or any(len(row) != len(matrix[0]) for row in matrix):
        raise ValueError("Use a nonempty rectangular matrix.")
    columns = list(zip(*matrix))
    n = len(columns)
    q = []
    r = [[0.0] * n for _ in columns]
    for j, column in enumerate(columns):
        remaining = column
        for i, direction in enumerate(q):
            r[i][j] = dot(direction, remaining)
            remaining = [value - r[i][j] * unit for value, unit in zip(remaining, direction)]
        length = hypot(*remaining)
        if length <= ulp(1.0) * len(matrix) * hypot(*column):
            raise ValueError("Full column rank is required at working precision.")
        r[j][j] = length
        q.append(tuple(value / length for value in remaining))
    return q, r


def fit(matrix, observations):
    if len(matrix) != len(observations):
        raise ValueError("Match observations to the design rows.")
    q_columns, r = thin_qr(matrix)
    coordinates = [dot(column, observations) for column in q_columns]
    weights = [0.0] * len(coordinates)
    for i in reversed(range(len(weights))):
        weights[i] = (coordinates[i] - dot(r[i][i + 1:], weights[i + 1:])) / r[i][i]
    fitted = tuple(dot(row, weights) for row in matrix)
    residual = tuple(y - y_hat for y, y_hat in zip(observations, fitted))
    return tuple(weights), fitted, residual


if __name__ == "__main__":
    design = ((1, 0), (1, 1), (1, 2))
    coefficients, fitted, residual = fit(design, (1, 1, 4))
    print("Intercept and slope =", tuple(round(value, 4) for value in coefficients))
    print("Fitted values =", tuple(round(value, 4) for value in fitted))
    print("Residual =", tuple(round(value, 4) for value in residual))
    print(f"Squared error = {dot(residual, residual):g}")
