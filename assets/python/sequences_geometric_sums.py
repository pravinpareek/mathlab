"""Compare direct accumulation with the geometric sum formula using exact fractions."""

from fractions import Fraction


def geometric_terms(first: Fraction, ratio: Fraction, count: int) -> list[Fraction]:
    """Generate a list of terms by multiplying by the common ratio."""
    if count < 0:
        raise ValueError("Use a nonnegative term count.")
    terms = []
    term = first
    for _ in range(count):
        terms.append(term)
        term *= ratio
    return terms


def geometric_sum(first: Fraction, ratio: Fraction, count: int) -> Fraction:
    """Add the first count terms using the finite sum formula."""
    if count < 0:
        raise ValueError("Use a nonnegative term count.")
    if ratio == 1:
        return first * count
    return first * (1 - ratio ** count) / (1 - ratio)


def geometric_limit(first: Fraction, ratio: Fraction) -> Fraction | None:
    """Return the limit of the partial sums, or None if they diverge."""
    if first == 0:
        return Fraction(0)
    return first / (1 - ratio) if abs(ratio) < 1 else None


def main() -> None:
    first = Fraction(1)
    half = Fraction(1, 2)
    terms = geometric_terms(first, half, 4)
    total = geometric_sum(first, half, 4)
    assert total == sum(terms)
    limit = geometric_limit(first, half)
    print("Halving terms:", ", ".join(map(str, terms)))
    print("Four-term sum:", total)
    print("Infinite limit:", limit)
    print("Remaining gap:", limit - total)

    alternating = [geometric_sum(first, -half, count) for count in range(1, 5)]
    print("Alternating partial sums:", ", ".join(map(str, alternating)))
    print("Ratio 1, four-term sum:", geometric_sum(first, Fraction(1), 4))


if __name__ == "__main__":
    main()
