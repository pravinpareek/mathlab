"""Find an event probability by summing its scenario paths."""

from fractions import Fraction


def total_probability(scenarios: list[tuple[Fraction, Fraction]]) -> Fraction:
    """Each pair holds a scenario share and an event rate within that scenario."""
    if any(not 0 <= value <= 1 for scenario in scenarios for value in scenario):
        raise ValueError("Use shares and rates between zero and one.")
    if sum(share for share, _ in scenarios) != 1:
        raise ValueError("A scenario partition must have shares that add to one.")
    return sum((share * rate for share, rate in scenarios), Fraction(0))


def delivered_by_end(first_success: Fraction, retry_success: Fraction) -> Fraction:
    return total_probability([
        (first_success, Fraction(1)),
        (1 - first_success, retry_success),
    ])


def main() -> None:
    delayed = total_probability([
        (Fraction(3, 4), Fraction(1, 10)),
        (Fraction(1, 4), Fraction(2, 5)),
    ])
    delivered = delivered_by_end(Fraction(7, 10), Fraction(1, 2))
    print(f"Total delay probability = {delayed}")
    print(f"Total delivery probability = {delivered}")
    print(f"Delivery failure probability = {1 - delivered}")


if __name__ == "__main__":
    main()
