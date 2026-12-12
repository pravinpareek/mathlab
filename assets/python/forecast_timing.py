"""Construct forecast rows using only values released by the origin."""

from statistics import mean

VALUES = [10, 12, 11, 15, 13, 14, 18, 16, 20, 17, 21, 19]


def daily_records(values, delay):
    return [(day, day + delay, value) for day, value in enumerate(values, start=1)]


def visible(records, cutoff):
    return [row for row in records if row[0] <= cutoff and row[1] <= cutoff]


def forecast_row(records, origin, horizon):
    target = origin + horizon
    known = visible(records, origin)[-3:]
    if len(known) != 3:
        raise ValueError("Three released values are needed.")
    return target, [row[0] for row in known], mean(row[2] for row in known)


if __name__ == "__main__":
    records = daily_records(VALUES, delay=1)
    for origin in (4, 5, 6):
        target, days, forecast = forecast_row(records, origin, horizon=2)
        print(f"Origin {origin}, target {target}: days {days}, forecast {forecast:.4f}")
    print(f"Day 6 report released on day {records[5][1]}")
