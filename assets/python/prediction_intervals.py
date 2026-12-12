"""Choose a symmetric band on calibration errors and score later intervals."""

from math import ceil
from statistics import mean


def radius(errors, target):
    ordered = sorted(abs(error) for error in errors)
    return ordered[ceil(target * len(ordered)) - 1]


def score(intervals):
    rows = list(intervals)
    covered = sum(lower <= actual <= upper for lower, upper, actual in rows)
    width = mean(upper - lower for lower, upper, _ in rows)
    return covered, len(rows), width


if __name__ == "__main__":
    fitted = radius([1, -4, 2, -3, 2, -1, 5, 4, -6, 2], 0.8)
    print(f"Calibrated half-width: {fitted}")
    similar = [-2, -1, 3, -4, 2, 0, 4, -5, 1, 2]
    larger = [-3, -2, 6, -8, 5, 0, 8, -10, 2, 4]
    for label, errors in (("Similar errors", similar), ("Larger misses", larger)):
        hit, size, width = score((-fitted, fitted, error) for error in errors)
        print(f"{label}: {hit}/{size} covered, mean width {width:g}")
