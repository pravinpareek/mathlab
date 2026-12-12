"""Fit a single autoregressive lag and calculate conditional forecasts."""

from statistics import mean


def forecast(latest, level, coefficient, horizon):
    return level + coefficient**horizon * (latest - level)


def fit_lag_one(values):
    previous, current = values[:-1], values[1:]
    if len(previous) < 2:
        return None
    x_mean, y_mean = mean(previous), mean(current)
    denominator = sum((value - x_mean)**2 for value in previous)
    if denominator == 0:
        return None
    coefficient = sum((x - x_mean) * (y - y_mean) for x, y in zip(previous, current)) / denominator
    return y_mean - coefficient * x_mean, coefficient


if __name__ == "__main__":
    c, phi = fit_lag_one([18, 14, 12, 11, 10.5])
    print(f"Intercept {c:g}, coefficient {phi:g}, implied mean {c / (1 - phi):g}")
    for coefficient in (0.5, -0.5, 1):
        values = [forecast(14, 10, coefficient, h) for h in (1, 2, 3)]
        print(f"Coefficient {coefficient:g}: " + ", ".join(f"{value:g}" for value in values))
    print("Constant fit:", fit_lag_one([5, 5, 5, 5]))
