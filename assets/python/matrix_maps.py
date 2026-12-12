"""Apply a matrix to an input vector in standard coordinates."""

from math import isfinite


def apply_matrix(matrix, vector):
    if not matrix or not vector or any(len(row) != len(vector) for row in matrix):
        raise ValueError("Use a matrix with one column per input coordinate.")
    if not all(isfinite(value) for row in matrix for value in row) or not all(
        isfinite(value) for value in vector
    ):
        raise ValueError("Matrix entries and input coordinates must be finite.")
    return tuple(sum(entry * value for entry, value in zip(row, vector)) for row in matrix)


if __name__ == "__main__":
    shear = ((1, 1), (0, 1))
    rectangular = ((1, 0), (0, 1), (1, 1))
    print(f"First basis image = {apply_matrix(shear, (1, 0))}")
    print(f"Second basis image = {apply_matrix(shear, (0, 1))}")
    print(f"Shear of (2, -1) = {apply_matrix(shear, (2, -1))}")
    print(f"Rectangular output = {apply_matrix(rectangular, (2, -1))}")
