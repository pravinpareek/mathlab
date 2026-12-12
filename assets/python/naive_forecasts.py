"""Find released baseline sources and compare losses on matched targets."""

from math import sqrt
from statistics import mean


def source(history, target, period=1):
    return next((row for row in reversed(history) if row[0] < target and (target - row[0]) % period == 0), None)


def scores(errors, under_cost=1, over_cost=1):
    return (
        mean(abs(error) for error in errors),
        sqrt(mean(error**2 for error in errors)),
        mean(under_cost * max(error, 0) + over_cost * max(-error, 0) for error in errors),
    )


if __name__ == "__main__":
    history = list(enumerate([18, 24, 27, 21, 22, 26, 31], start=1))
    for period in (1, 4):
        day, forecast = source(history, target=10, period=period)
        print(f"Period {period}: target day 10, copied day {day}, forecast {forecast}")
    for name, errors in (("A", [2, 2, 2, 2]), ("B", [0, 0, 0, 6]), ("B over", [0, 0, 0, -6])):
        mae, rmse, cost = scores(errors, under_cost=3, over_cost=1)
        print(f"{name}: MAE {mae:g}, RMSE {rmse:g}, mean cost {cost:g}")
