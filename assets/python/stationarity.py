"""Compare additive differences with simple and logarithmic growth."""

from math import log


def differences(values, lag=1):
    return [later - earlier for earlier, later in zip(values, values[lag:])]


def log_changes(values):
    return [
        log(later) - log(earlier) if earlier > 0 and later > 0 else None
        for earlier, later in zip(values, values[1:])
    ]


if __name__ == "__main__":
    stepped = [20, 22, 24, 26]
    repeated = [16, 21, 24, 19] * 2
    growing = [100, 125, 156.25]
    print(f"Differences of a linear level: {differences(stepped)}")
    print(f"Four-day differences of a cycle: {differences(repeated, 4)}")
    print("Log changes:", [round(change, 6) for change in log_changes(growing)])
    print("Log changes with a zero:", log_changes([20, 0, 25]))
