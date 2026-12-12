"""Enumerate every assignment for a small randomized experiment."""

from fractions import Fraction
from itertools import combinations


def rate_difference(outcomes: list[int], treatment: tuple[int, ...]) -> Fraction:
    assigned_b = set(treatment)
    b_count = sum(outcomes[i] for i in assigned_b)
    a_count = sum(outcomes) - b_count
    return Fraction(b_count, len(assigned_b)) - Fraction(a_count, len(outcomes) - len(assigned_b))


def exact_p_value(outcomes: list[int], treatment: tuple[int, ...], two_sided: bool) -> tuple[int, Fraction]:
    if not 0 < len(treatment) < len(outcomes) or len(set(treatment)) != len(treatment):
        raise ValueError("Use two nonempty arms and distinct treatment indices.")
    observed = rate_difference(outcomes, treatment)
    total = extreme = 0
    for allocation in combinations(range(len(outcomes)), len(treatment)):
        difference = rate_difference(outcomes, allocation)
        total += 1
        extreme += abs(difference) >= abs(observed) if two_sided else difference >= observed
    return total, Fraction(extreme, total)


def main() -> None:
    outcomes = [0, 1, 0, 1, 1, 0, 1, 0]
    treatment = (1, 3, 4, 6)
    total, upper = exact_p_value(outcomes, treatment, two_sided=False)
    _, two_sided = exact_p_value(outcomes, treatment, two_sided=True)
    b_rate = Fraction(sum(outcomes[i] for i in treatment), len(treatment))
    a_rate = b_rate - rate_difference(outcomes, treatment)
    print(f"Observed A rate = {a_rate}")
    print(f"Observed B rate = {b_rate}")
    print(f"Balanced allocations = {total}")
    print(f"Upper-tail p = {upper}")
    print(f"Two-sided p = {two_sided}")


if __name__ == "__main__":
    main()
