"""Demonstrate nonidentification and average effects at a common target mix."""

from statistics import mean

OBSERVED = [(1, 8), (1, 6), (0, 5), (0, 3)]


def complete_potential_outcomes(effect):
    return [(value - assigned * effect, value + (1 - assigned) * effect)
            for assigned, value in OBSERVED]


def standardize(target_hard, hard_control_mean=7):
    if not 0 <= target_hard <= 1:
        raise ValueError("Expected a target weight in [0, 1]")
    if target_hard == 0:
        return 4
    if hard_control_mean is None:
        return None
    return (1 - target_hard) * (14 - 10) + target_hard * (8 - hard_control_mean)


if __name__ == "__main__":
    observed_gap = mean(y for t, y in OBSERVED if t) - mean(y for t, y in OBSERVED if not t)
    print(f"Same observed difference: {observed_gap:.2f}")
    effects = [mean(y1 - y0 for y0, y1 in complete_potential_outcomes(effect)) for effect in (2, 0, -1)]
    print("Compatible average effects: " + ", ".join(f"{effect:.2f}" for effect in effects))
    crude = (6 * 14 + 18 * 8) / 24 - (18 * 10 + 6 * 7) / 24
    print(f"Half-hard target: crude {crude:.2f}, standardized {standardize(0.5):.2f}")
    missing = standardize(0.5, None)
    label = "missing" if missing is None else f"{missing:.2f}"
    print(f"No hard controls: {label} for half-hard, {standardize(0, None):.2f} for all-easy")
