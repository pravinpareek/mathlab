"""Compare moving averages and simple exponential smoothing."""

from statistics import mean


def moving_levels(values, window):
    return [
        mean(values[i - window:i]) if i >= window else None
        for i in range(1, len(values) + 1)
    ]


def exponential_levels(values, alpha):
    if not values:
        return []
    levels = [values[0]]
    for value in values[1:]:
        levels.append(levels[-1] + alpha * (value - levels[-1]))
    return levels


def exponential_weights(length, alpha):
    return [
        (1 if i == 0 else alpha) * (1 - alpha)**(length - i - 1)
        for i in range(length)
    ]


if __name__ == "__main__":
    observations = [12, 8, 9, 13, 14, 11]
    moving = moving_levels(observations, 3)[-1]
    exp = exponential_levels(observations, 0.5)[-1]
    weights = exponential_weights(len(observations), 0.5)
    print(f"At day 6: moving average {moving:g}, exponential level {exp:g}")
    print("Exponential weights:", ", ".join(f"{weight:g}" for weight in weights))
    step = [10] * 5 + [18] * 3
    print(f"After the third new day: moving average {moving_levels(step, 3)[-1]:g}, exponential level {exponential_levels(step, 0.2)[-1]:g}")
