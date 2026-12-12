"""Compute A/B contrasts and interpret them against planned thresholds."""

from math import sqrt
from statistics import NormalDist


def rate_interval(a_successes: int, a_size: int, b_successes: int, b_size: int) -> tuple[float, float, float]:
    if not (0 <= a_successes <= a_size and 0 <= b_successes <= b_size and a_size > 0 and b_size > 0):
        raise ValueError("Use valid counts and two positive arm sizes.")
    a = a_successes / a_size
    b = b_successes / b_size
    effect = b - a
    se = sqrt(a * (1 - a) / a_size + b * (1 - b) / b_size)
    if se == 0:
        raise ValueError("A standard error of zero is outside this approximation.")
    margin = NormalDist().inv_cdf(0.975) * se
    return effect, effect - margin, effect + margin


def decide(primary: tuple[float, float, float], guard: tuple[float, float, float]) -> str:
    _, gain_lower, gain_upper = primary
    _, error_lower, error_upper = guard
    if gain_upper < 0.01 or error_lower > 0.004:
        return "stop"
    if gain_lower >= 0.01 and error_upper <= 0.004:
        return "rollout"
    return "hold"


def print_metric(name: str, result: tuple[float, float, float]) -> None:
    effect, lower, upper = (value * 100 for value in result)
    print(f"{name}: {effect:+.2f} pp, 95% interval [{lower:+.2f}, {upper:+.2f}]")


def main() -> None:
    primary = rate_interval(1000, 10000, 1200, 10000)
    guard = rate_interval(100, 10000, 125, 10000)
    print_metric("Conversion", primary)
    print_metric("Errors", guard)
    print(f"Decision: {decide(primary, guard)}")


if __name__ == "__main__":
    main()
