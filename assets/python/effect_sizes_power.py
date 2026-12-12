"""Plan a one-sided normal mean test and verify the selected sample size."""

from math import ceil, sqrt
from statistics import NormalDist


def power_at(effect: float, sigma: float, n: int, alpha: float) -> float:
    if effect < 0 or sigma <= 0 or n < 1 or not 0 < alpha < 0.5:
        raise ValueError("Use a nonnegative effect and a valid spread, sample size, and significance level.")
    normal = NormalDist()
    return normal.cdf(effect * sqrt(n) / sigma - normal.inv_cdf(1 - alpha))


def required_sample(effect: float, sigma: float, alpha: float, target_power: float) -> int:
    if effect <= 0 or sigma <= 0 or not 0 < alpha < 0.5 or not 0.5 <= target_power < 1:
        raise ValueError("Use a positive effect and spread and valid significance and power levels.")
    normal = NormalDist()
    quantiles = normal.inv_cdf(1 - alpha) + normal.inv_cdf(target_power)
    return max(1, ceil((sigma * quantiles / effect) ** 2))


def main() -> None:
    effect, sigma, alpha = 1, 4, 0.05
    n = required_sample(effect, sigma, alpha, target_power=0.80)
    print(f"Required observations = {n}")
    print(f"Power at n = {n}: {power_at(effect, sigma, n, alpha):.4f}")
    print(f"Power at n = {n - 1}: {power_at(effect, sigma, n - 1, alpha):.4f}")


if __name__ == "__main__":
    main()
