"""Compare path-dependent drawdowns with return dispersion and tail events."""

from math import sqrt
from statistics import stdev


def path(start, returns):
    value = peak = start
    records = [(value, peak, 0)]
    for rate in returns:
        value *= 1 + rate
        peak = max(peak, value)
        records.append((value, peak, (peak - value) / peak))
    return records


def two_sided(p, sd):
    return [(-sd * sqrt((1 - p) / p), p), (sd * sqrt(p / (1 - p)), 1 - p)]


if __name__ == "__main__":
    for name, returns in (
        ("Alternating", [0.2, -0.2, 0.1, -0.1, 0.05, -0.05]),
        ("Gains first", [0.2, 0.1, 0.05, -0.2, -0.1, -0.05]),
    ):
        records = path(100, returns)
        print(f"{name}: final {records[-1][0]:.4f}, volatility {stdev(returns):.4%}, max drawdown {max(row[2] for row in records):.4%}")
    for probability in (0.5, 0.1):
        rows = two_sided(probability, 0.1)
        tail = sum(weight for value, weight in rows if value <= -0.2)
        print(f"Downside probability {probability:.0%}: loss at least 20% has probability {tail:.0%}")
