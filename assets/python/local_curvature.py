"""Measure curvature in unit directions through a stationary point."""

from math import sqrt


def quadratic_form(matrix, vector):
    if len(matrix) != len(vector) or any(len(row) != len(vector) for row in matrix):
        raise ValueError("Match both matrix dimensions to the vector.")
    return sum(vector[i] * value * vector[j]
               for i, row in enumerate(matrix) for j, value in enumerate(row))


if __name__ == "__main__":
    saddle = ((0, 2), (2, 0))
    c = 1 / sqrt(2)
    axis, along, across = (quadratic_form(saddle, u) for u in ((1, 0), (c, c), (c, -c)))
    print(f"Mixed saddle curvatures: axis {axis:g}, (1, 1) diagonal {along:g}, (1, -1) diagonal {across:g}")
    print(f"Flat Hessian y curvature: {quadratic_form(((2, 0), (0, 0)), (0, 1)):g}")
    print(f"At y = 0.5: plus model {0.5**4:g}, minus model {-0.5**4:g}")
