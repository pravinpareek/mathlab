"""Build percentile intervals by resampling independent units."""

from random import Random
from statistics import mean


def resampled_estimates(units, statistic, repetitions: int, seed: int) -> list[float]:
    if not units or repetitions < 1:
        raise ValueError("Use a nonempty sample and a positive number of resamples.")
    random = Random(seed)
    return [
        statistic([units[int(random.random() * len(units))] for _ in units])
        for _ in range(repetitions)
    ]


def percentile_interval(estimates: list[float], level: float) -> tuple[float, float]:
    if not estimates or not 0 < level < 1:
        raise ValueError("Use observations and a confidence level strictly between zero and one.")
    ordered = sorted(estimates)

    def quantile(p: float) -> float:
        index = (len(ordered) - 1) * p
        lower = int(index)
        fraction = index - lower
        upper = min(lower + 1, len(ordered) - 1)
        return (1 - fraction) * ordered[lower] + fraction * ordered[upper]

    tail = (1 - level) / 2
    return quantile(tail), quantile(1 - tail)


def main() -> None:
    groups = [[40, 42, 38, 40], [58, 60, 62, 60], [78, 80, 82, 80], [98, 100, 102, 100]]
    requests = [time for user in groups for time in user]
    user_means = [mean(times) for times in groups]
    request_interval = percentile_interval(resampled_estimates(requests, mean, 2000, seed=315), 0.95)
    user_interval = percentile_interval(resampled_estimates(user_means, mean, 2000, seed=315), 0.95)
    print(f"Observed mean = {mean(user_means):.2f} ms")
    print(f"Request bootstrap interval = [{request_interval[0]:.2f}, {request_interval[1]:.2f}] ms")
    print(f"User bootstrap interval = [{user_interval[0]:.2f}, {user_interval[1]:.2f}] ms")


if __name__ == "__main__":
    main()
