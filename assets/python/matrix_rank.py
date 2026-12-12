"""Identify pivot columns using exact reduction."""

from fractions import Fraction


def pivot_columns(matrix):
    if not matrix or not matrix[0] or any(len(row) != len(matrix[0]) for row in matrix):
        raise ValueError("Use a nonempty rectangular matrix.")
    rows = [list(map(Fraction, row)) for row in matrix]
    pivots = []
    for j in range(len(rows[0])):
        r = len(pivots)
        found = next((i for i in range(r, len(rows)) if rows[i][j]), None)
        if found is None:
            continue
        rows[r], rows[found] = rows[found], rows[r]
        for i in range(r + 1, len(rows)):
            multiplier = rows[i][j] / rows[r][j]
            rows[i] = [value - multiplier * above for value, above in zip(rows[i], rows[r])]
        pivots.append(j)
    return tuple(pivots)


if __name__ == "__main__":
    for label, matrix in [
        ("Plane in 3D", ((1, 0, 1), (0, 1, 1), (1, 1, 2))),
        ("Plane in 2D", ((1, 0, 1), (0, 1, 1))),
        ("Two columns in 3D", ((1, 0), (0, 1), (1, 1))),
    ]:
        pivots = tuple(column + 1 for column in pivot_columns(matrix))
        rank = len(pivots)
        print(f"{label}: rank {rank}, pivots {pivots}, independent {rank == len(matrix[0])}, spans {rank == len(matrix)}")
