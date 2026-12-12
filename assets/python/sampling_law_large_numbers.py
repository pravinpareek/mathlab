"""Compare sampling variability and a recruitment expectation."""

from random import Random


def running_proportions(n: int, probability: float, seed: int) -> list[float]:
    if n < 1 or not 0 <= probability <= 1:
        raise ValueError("Use a positive sample size and a probability from zero to one.")
    random = Random(seed)
    proportions = []
    yes = 0
    for size in range(1, n + 1):
        yes += random.random() < probability
        proportions.append(yes / size)
    return proportions


def mixed_rate(share_a: float, rate_a: float, rate_b: float) -> float:
    return share_a * rate_a + (1 - share_a) * rate_b


def error_bound(variance: float, n: int, tolerance: float) -> float:
    if variance < 0 or n < 1 or tolerance <= 0:
        raise ValueError("Use a nonnegative variance, positive sample size, and positive tolerance.")
    return min(1.0, variance / (n * tolerance**2))


def main() -> None:
    population = mixed_rate(0.5, 0.8, 0.4)
    recruitment = mixed_rate(0.9, 0.8, 0.4)
    path = running_proportions(1000, population, seed=13)
    print(f"Population rate = {population:.1%}")
    print(f"Recruitment mean = {recruitment:.1%}")
    print(f"After 25 draws: {path[24]:.1%}")
    print(f"After 1000 draws: {path[-1]:.1%}")
    print(f"Error bound at n=1000: {error_bound(population * (1 - population), 1000, 0.1):.1%}")


if __name__ == "__main__":
    main()
