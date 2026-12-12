"""Replay example availability and evaluate overlapping baseline predictions."""

from statistics import mean

VALUES = (18, 24, 27, 21, 22, 26, 31, 27, 27, 31, 34, 30, 30, 36, 37, 35)


def training_issue_days(origin, horizon, delay, window=None):
    # Complete daily data start on day one. The first feature is released after delay.
    first = 1 + delay
    last = origin - horizon - delay
    eligible = list(range(first, last + 1))
    return eligible if window is None else eligible[-window:]


def matched_errors(values, origins, horizon, period, delay=1):
    errors = []
    for origin in origins:
        target = origin + horizon
        if target > len(values):
            continue
        latest = origin - delay
        in_phase = next((day for day in range(latest, 0, -1) if (target - day) % period == 0), None)
        if in_phase is not None:
            actual = values[target - 1]
            errors.append((origin, actual - values[latest - 1], actual - values[in_phase - 1]))
    return errors


if __name__ == "__main__":
    for window in (None, 2):
        days = training_issue_days(8, horizon=2, delay=1, window=window)
        print(f"Window {window}: issue days {days}")
    for horizon in (1, 2):
        rows = matched_errors(VALUES, range(3, 13), horizon, period=4)
        print(f"Horizon {horizon}: matched {len(rows)}/10, last MAE {mean(abs(row[1]) for row in rows):.4f}, seasonal MAE {mean(abs(row[2]) for row in rows):.4f}")
