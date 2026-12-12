"""Compute pooled rates and compare methods at observed and common mixes."""

from fractions import Fraction


def weighted_mean(groups: list[tuple[Fraction, int]]) -> Fraction | None:
    """Average (value, weight) pairs using exact fractions."""
    if any(weight < 0 for _, weight in groups):
        raise ValueError("Use nonnegative weights.")
    weight_total = sum(weight for _, weight in groups)
    if weight_total == 0:
        return None
    return sum((value * weight for value, weight in groups), Fraction(0)) / weight_total


def pool_counts(groups: list[tuple[int, int]]) -> tuple[int, int, Fraction | None]:
    """Combine (successes, exposures) pairs before dividing."""
    if any(not 0 <= successes <= exposures for successes, exposures in groups):
        raise ValueError("Successes must be between zero and the number of exposures.")
    successes = sum(successes for successes, _ in groups)
    exposures = sum(exposures for _, exposures in groups)
    return successes, exposures, Fraction(successes, exposures) if exposures else None


def percent(rate: Fraction | None) -> str:
    return "undefined" if rate is None else f"{float(rate):.2%}"


def main() -> None:
    successes, visits, rate = pool_counts([(80, 100), (180, 300)])
    equal_groups = weighted_mean([(Fraction(4, 5), 1), (Fraction(3, 5), 1)])
    print(f"Dashboard: {successes}/{visits} = {percent(rate)}")
    print(f"Equal-group average: {percent(equal_groups)}")

    _, _, method_a = pool_counts([(18, 20), (32, 80)])
    _, _, method_b = pool_counts([(64, 80), (6, 20)])
    common_a = weighted_mean([(Fraction(9, 10), 50), (Fraction(2, 5), 50)])
    common_b = weighted_mean([(Fraction(4, 5), 50), (Fraction(3, 10), 50)])
    print(f"Observed mix: A {percent(method_a)} | B {percent(method_b)}")
    print(f"Common 50/50 mix: A {percent(common_a)} | B {percent(common_b)}")
    print(f"No exposures: {percent(pool_counts([(0, 0)])[2])}")


if __name__ == "__main__":
    main()
