"""Count successes and calculate first-success probabilities exactly."""

from fractions import Fraction
from math import comb


def binomial_mass(trials: int, successes: int, p: Fraction) -> Fraction:
    if not 0 <= successes <= trials or not 0 <= p <= 1:
        raise ValueError("Use valid counts and a probability between zero and one.")
    return comb(trials, successes) * p**successes * (1 - p)**(trials - successes)


def first_success_mass(trial: int, p: Fraction) -> Fraction:
    if trial < 1 or not 0 <= p <= 1:
        raise ValueError("Count trials from one and use a probability between zero and one.")
    return (1 - p)**(trial - 1) * p


def success_by(trials: int, p: Fraction) -> Fraction:
    if trials < 0 or not 0 <= p <= 1:
        raise ValueError("Use a nonnegative trial count and a probability between zero and one.")
    return 1 - (1 - p)**trials


def main() -> None:
    p = Fraction(3, 10)
    trials = 4
    print(f"P(exactly 2 successes in {trials} trials) = {binomial_mass(trials, 2, p)}")
    print(f"P(first success on trial {trials}) = {first_success_mass(trials, p)}")
    print(f"P(first success by trial {trials}) = {success_by(trials, p)}")
    print(f"P(at least one success in {trials} trials) = {1 - binomial_mass(trials, 0, p)}")


if __name__ == "__main__":
    main()
