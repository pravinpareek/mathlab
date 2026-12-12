"""Fit a seasonal promotion adjustment and review forecasts on later targets."""

from math import ceil
from statistics import mean


def make_data():
    calendar_a = [0, 2, 4, 4, 8, 12, 6]
    calendar_b = [0, 1, 3, 3, 5, 8, 4]
    noise_a = [-2, 1, 0, 2, -1]
    noise_b = [1, -1, 0, 2, -2, 1]
    promotions = {10, 14, 18, 24, 28, 31, 37, 42, 46, 49}
    rows = {}
    for i in range(49):
        active = int(i + 1 in promotions)
        rows[i + 1] = (
            active,
            (48 + calendar_a[i % 7] + 8 * active + noise_a[i % 5],
             32 + calendar_b[i % 7] + 12 * active + noise_b[i % 6]),
        )
    return rows


def fit_promotion(data):
    products = [0, 0]
    squares = 0
    for day in range(8, 21):
        promo, levels = data[day]
        reference_promo, reference = data[day - 7]
        change = promo - reference_promo
        squares += change**2
        for i in range(2):
            products[i] += change * (levels[i] - reference[i])
    return [term / squares for term in products]


def forecast(data, day, method, effects):
    promo, _ = data[day]
    reference_promo, reference = data[day - 7]
    if method == "last":
        return data[day - 3][1]
    if method == "seasonal":
        return reference
    return tuple(value + effect * (promo - reference_promo) for value, effect in zip(reference, effects))


def review(data, method, effects):
    def errors(days):
        return [sum(data[day][1]) - sum(forecast(data, day, method, effects)) for day in days]

    calibration = sorted(map(abs, errors(range(24, 33))))
    radius = calibration[ceil(0.8 * len(calibration)) - 1]
    test = errors(range(36, 50))
    return mean(map(abs, test)), radius, sum(abs(error) <= radius for error in test)


if __name__ == "__main__":
    data = make_data()
    effects = fit_promotion(data)
    print(f"Fitted promotion lifts: A {effects[0]:g}, B {effects[1]:g}")
    for method in ("last", "seasonal", "promotion"):
        mae, radius, hits = review(data, method, effects)
        print(f"{method}: total MAE {mae:.4f}, interval width {2 * radius:g}, coverage {hits}/14")
    planned = 120
    point = sum(forecast(data, 37, "promotion", effects))
    radius = review(data, "promotion", effects)[1]
    headroom = (planned - 8) - (point + radius + 12)
    print(f"Day 37 compound stress at capacity {planned}: headroom {headroom:g}")
