"""Compute the mean and centered variance of weighted discrete payoffs."""

from fractions import Fraction
from math import sqrt


def moments(outcomes: list[tuple[int, int]]) -> tuple[Fraction, Fraction]:
    if any(not isinstance(weight, int) or weight < 0 for _, weight in outcomes):
        raise ValueError("Use nonnegative integer weights.")
    total_weight = sum(weight for _, weight in outcomes)
    if total_weight == 0:
        raise ValueError("The distribution needs positive total weight.")
    mean = Fraction(sum(value * weight for value, weight in outcomes), total_weight)
    variance = sum(weight * (value - mean) ** 2 for value, weight in outcomes) / total_weight
    return mean, variance


def main() -> None:
    payoffs = [(-20, 3), (40, 1)]
    mean, variance = moments(payoffs)
    shifted_mean, shifted_variance = moments([(value + 10, weight) for value, weight in payoffs])
    print(f"Mean = {mean} dollars")
    print(f"Variance = {variance} dollars squared")
    print(f"Standard deviation = {sqrt(variance):.2f} dollars")
    print(f"After adding 10: mean = {shifted_mean}, variance = {shifted_variance}")


if __name__ == "__main__":
    main()
