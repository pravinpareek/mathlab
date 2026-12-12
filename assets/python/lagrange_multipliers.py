"""Check a budget maximum and both extrema of a linear objective on a circle."""

from math import sqrt


def budget_extrema(budget):
    half = budget / 2
    return [(0, budget, 0), (half, half, half**2), (budget, 0, 0)]


def circle_extrema(radius):
    if radius == 0:
        return [(0, 0, 0)]
    points = [(sign * radius / sqrt(5), sign * 2 * radius / sqrt(5)) for sign in (-1, 1)]
    return [(x, y, x + 2 * y) for x, y in points]


if __name__ == "__main__":
    candidates = budget_extrema(8)
    x, y, value = max(candidates, key=lambda row: row[2])
    print(f"Budget 8: x={x:g}, y={y:g}, product={value:g}, multiplier={y:g}")
    for x, y, value in circle_extrema(2):
        print(f"Circle: ({x:.4f}, {y:.4f}), objective {value:.4f}")
    print(f"Radius zero: {circle_extrema(0)}")
