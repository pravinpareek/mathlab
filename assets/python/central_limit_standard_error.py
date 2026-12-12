"""Compare the spread of simulated averages to their standard error."""

from math import sqrt
from random import Random
from statistics import stdev


def standard_error(population_sd: float, n: int) -> float:
    if population_sd < 0 or n < 1:
        raise ValueError("Use a nonnegative population standard deviation and a positive sample size.")
    return population_sd / sqrt(n)


def two_point_means(n: int, repetitions: int, seed: int) -> list[float]:
    if n < 1 or repetitions < 1:
        raise ValueError("Use positive sample and repetition counts.")
    random = Random(seed)
    means = []
    for _ in range(repetitions):
        high = sum(random.random() < 0.1 for _ in range(n))
        means.append(1 + 10 * high / n)
    return means


def main() -> None:
    n = 64
    sample_means = two_point_means(n, repetitions=2000, seed=17)
    print("Population mean = 2.000")
    print("Population SD = 3.000")
    print(f"n = {n}: theoretical SE = {standard_error(3, n):.3f}")
    print(f"Simulated SD of the averages = {stdev(sample_means):.3f}")


if __name__ == "__main__":
    main()
