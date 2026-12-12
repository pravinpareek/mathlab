"""Evaluate pinball loss and choose an order for unequal unit costs."""

from statistics import mean


def pinball(actual, forecast, level):
    error = actual - forecast
    return max(level * error, (level - 1) * error)


def optimum(values, level):
    ordered = sorted(values)
    for index, value in enumerate(ordered):
        share = (index + 1) / len(ordered)
        if share >= level:
            return value, ordered[index + 1] if share == level else value


if __name__ == "__main__":
    demand = [2, 4, 4, 6, 9]
    for level in (0.5, 0.6, 0.8):
        lower, upper = optimum(demand, level)
        loss = mean(pinball(value, lower, level) for value in demand)
        print(f"Level {level:g}: minimizing range [{lower}, {upper}], mean loss {loss:g}")
    shortage, surplus = 4, 1
    level = shortage / (shortage + surplus)
    print(f"Shortage {shortage}, surplus {surplus}: quantile {level:g}")
