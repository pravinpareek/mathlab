"""Compute sample autocorrelations with a common mean and denominator."""

from statistics import mean


def autocorrelation(values, lag):
    center = mean(values)
    deviations = [value - center for value in values]
    numerator = sum(a * b for a, b in zip(deviations, deviations[lag:]))
    denominator = sum(value**2 for value in deviations)
    if denominator == 0 or lag >= len(values):
        return None
    return numerator / denominator


if __name__ == "__main__":
    for name, values in (("Rising", [1, 2, 3, 4]), ("Alternating", [2, 0] * 4)):
        scores = [autocorrelation(values, lag) for lag in range(4)]
        print(f"{name}, lags 0–3:", ", ".join(f"{value:g}" for value in scores))
    print(f"Constant, lag 1: {autocorrelation([5] * 4, 1)}")
