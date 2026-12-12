"""Calculate probabilities from four cells of a two-way table."""

from fractions import Fraction


def event_probabilities(both: int, only_a: int, only_b: int, neither: int) -> dict:
    counts = (both, only_a, only_b, neither)
    if any(not isinstance(count, int) or count < 0 for count in counts):
        raise ValueError("Cell counts must be nonnegative integers.")
    total = sum(counts)
    if total == 0:
        raise ValueError("At least one outcome is needed for a uniform draw.")
    a = both + only_a
    b = both + only_b
    probability_a = Fraction(a, total)
    probability_b = Fraction(b, total)
    joint = Fraction(both, total)
    return {
        "a": probability_a,
        "b": probability_b,
        "joint": joint,
        "a_given_b": Fraction(both, b) if b else None,
        "b_given_a": Fraction(both, a) if a else None,
        "independent": joint == probability_a * probability_b,
    }


def main() -> None:
    audit = event_probabilities(30, 5, 10, 15)
    print(f"P(supported) = {audit['a']}")
    print(f"P(supported and retrieved) = {audit['joint']}")
    print(f"P(supported | retrieved) = {audit['a_given_b']}")
    print(f"P(retrieved | supported) = {audit['b_given_a']}")
    print(f"Independent: {audit['independent']}")


if __name__ == "__main__":
    main()
