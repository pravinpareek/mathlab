"""Replay a released-only monitor and test a frozen location correction."""

from statistics import mean


def records(horizon, delay, later_shift=12):
    calendar = [-4, 0, 3, 1]
    noise = [-2, 1, -1, 2, 0, 1] if horizon == 1 else [-4, 2, -3, 4, -2, 3]
    rows = []
    for day in range(horizon + 1, 25):
        base = 100 + calendar[(day - 1) % 4]
        shift = 0 if day < 13 else 12 if day < 21 else later_shift
        point = base - noise[(day - 1) % 6]
        rows.append((day - horizon, day, day + delay, point, base + shift))
    return rows


def released_errors(rows, cutoff, from_day=0):
    return [(day, actual - point) for origin, day, release, point, actual in rows
            if day >= from_day and origin <= cutoff and release <= cutoff]


if __name__ == "__main__":
    history = records(1, 2)
    sample = released_errors(history, 17)[-6:]
    print(f"Day 17: target days {[day for day, _ in sample]}, MAE {mean(abs(error) for _, error in sample):.4f}")
    offset = mean(error for _, error in released_errors(history, 20, 13))
    print(f"Frozen offset: {offset:.4f}")
    for shift in (12, 0):
        held_out = [actual - point for _, day, _, point, actual in records(1, 2, shift) if day >= 21]
        print(f"Later shift {shift}: raw MAE {mean(map(abs, held_out)):.4f}, adjusted {mean(abs(error - offset) for error in held_out):.4f}")
