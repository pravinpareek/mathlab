"""Recover additive components and estimate phase offsets on training days."""

from statistics import mean

SEASONAL = (-3, 1, 4, -2)
RESIDUALS = (0, 1, 0, -1, 0, -1, 0, 1, 1, 0, -1, 0, 0, 1, -2, 1)


def make_series(slope=1):
    return [
        (20 + slope * day + SEASONAL[(day - 1) % 4] + error, 20 + slope * day)
        for day, error in enumerate(RESIDUALS, start=1)
    ]


def phase_means(values, period):
    averages = [mean(values[phase::period]) for phase in range(period)]
    center = mean(averages)
    return [average - center for average in averages]


def evaluate(records, cutoff=12, period=4, detrend=True):
    training = [value - trend if detrend else value for value, trend in records[:cutoff]]
    offsets = phase_means(training, period)
    errors = [
        abs(value - (trend + offsets[index % period]))
        for index, (value, trend) in enumerate(records) if index >= cutoff
    ]
    return offsets, mean(errors)


if __name__ == "__main__":
    records = make_series()
    for period, detrend in ((4, True), (4, False), (3, True)):
        offsets, mae = evaluate(records, period=period, detrend=detrend)
        parts = ", ".join(f"{value:.4f}" for value in offsets)
        label = "detrended" if detrend else "raw"
        print(f"Period {period}, {label}: offsets [{parts}], holdout MAE {mae:.4f}")
