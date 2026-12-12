"""Recover exponents, measure log-scale distances, and solve for growth time."""

from math import isfinite, log, log2, log10


def logarithm(value: float, base: float) -> float:
    """Return the exponent p for which base**p equals value."""
    if not isfinite(value) or value <= 0:
        raise ValueError("Use a positive finite input.")
    if not isfinite(base) or base <= 0 or base == 1:
        raise ValueError("Use a positive finite base other than 1.")
    if base == 2:
        return log2(value)
    if base == 10:
        return log10(value)
    return log(value) / log(base)


def log_distance(start: float, end: float, base: float) -> float:
    """Return the signed change in logarithmic position."""
    return logarithm(end, base) - logarithm(start, base)


def main() -> None:
    print(f"log base 2 of 0.125 = {logarithm(0.125, 2):g}")
    for start, end in ((10, 100), (100, 1000)):
        steps = log_distance(start, end, 10)
        print(f"{start} to {end}: {steps:+.2f} base-10 steps")

    periods = log_distance(100, 500, 2)
    print(f"100 to 500 at a factor of 2 per period: {periods:.2f} periods")


if __name__ == "__main__":
    main()
