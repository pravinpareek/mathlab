"""Build a normal mean interval and test repeated-sampling coverage."""

from math import sqrt
from random import Random
from statistics import NormalDist


def mean_interval(mean: float, population_sd: float, n: int, level: float) -> tuple[float, float]:
    if population_sd <= 0 or n < 1 or not 0 < level < 1:
        raise ValueError("Use a positive population standard deviation and sample size, with confidence between zero and one.")
    critical = NormalDist().inv_cdf((1 + level) / 2)
    margin = critical * population_sd / sqrt(n)
    return mean - margin, mean + margin


def expected_coverage(bias: float, standard_error: float, level: float) -> float:
    if standard_error <= 0 or not 0 < level < 1:
        raise ValueError("Use a positive standard error and confidence between zero and one.")
    critical = NormalDist().inv_cdf((1 + level) / 2)
    normal = NormalDist(bias, standard_error)
    margin = critical * standard_error
    return normal.cdf(margin) - normal.cdf(-margin)


def simulated_coverage(repetitions: int, seed: int, bias: float = 0) -> float:
    if repetitions < 1:
        raise ValueError("Use at least one interval.")
    random = Random(seed)
    interval = mean_interval(0, population_sd=10, n=25, level=0.95)
    centers = (random.gauss(bias, 2) for _ in range(repetitions))
    return sum(interval[0] <= center <= interval[1] for center in centers) / repetitions


def main() -> None:
    low, high = mean_interval(104, population_sd=12, n=36, level=0.95)
    print(f"95% interval = [{low:.2f}, {high:.2f}]")
    print(f"Unbiased expected coverage = {expected_coverage(0, 2, 0.95):.1%}")
    print(f"Biased expected coverage = {expected_coverage(4, 2, 0.95):.1%}")
    print(f"Unbiased simulated coverage = {simulated_coverage(1000, seed=19):.1%}")


if __name__ == "__main__":
    main()
