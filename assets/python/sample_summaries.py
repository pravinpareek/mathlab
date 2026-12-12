"""Summarize values, interpolate quantiles, and report observations beyond the fences."""

from fractions import Fraction
from statistics import mean


def quantile(values: list[int], p: Fraction) -> Fraction:
    if not values or not 0 <= p <= 1:
        raise ValueError("Use a nonempty sample and a quantile level from zero to one.")
    ordered = sorted(values)
    index = (len(ordered) - 1) * p
    lower = int(index)
    fraction = index - lower
    upper = min(lower + 1, len(ordered) - 1)
    return (1 - fraction) * ordered[lower] + fraction * ordered[upper]


def outlier_fences(values: list[int]) -> tuple[Fraction, Fraction]:
    q1, q3 = quantile(values, Fraction(1, 4)), quantile(values, Fraction(3, 4))
    gap = Fraction(3, 2) * (q3 - q1)
    return q1 - gap, q3 + gap


def main() -> None:
    latency = list(range(80, 125, 5)) + [300]
    print(f"Mean = {mean(latency):g} ms")
    print(f"Median = {float(quantile(latency, Fraction(1, 2))):g} ms")
    print(f"P90 = {float(quantile(latency, Fraction(9, 10))):g} ms")
    sample = [60, 65, 68, 70, 74, 80, 84, 125]
    lower, upper = outlier_fences(sample)
    flagged = [value for value in sample if value < lower or value > upper]
    print(f"Fences = {float(lower):g} to {float(upper):g} ms")
    print(f"Flagged in the second sample: {flagged}")


if __name__ == "__main__":
    main()
