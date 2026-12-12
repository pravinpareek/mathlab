"""Reproduce the lesson examples with exact fractions."""

from fractions import Fraction


def share(part: int, whole: int) -> Fraction:
    """Return the share of a positive whole."""
    if not 0 <= part <= whole or whole == 0:
        raise ValueError("Use 0 <= part <= whole and a positive whole.")
    return Fraction(part, whole)


def relative_change(before: Fraction, after: Fraction) -> Fraction:
    """Express the signed difference in units of a positive baseline."""
    if before <= 0:
        raise ValueError("Use a positive baseline.")
    return (Fraction(after) - before) / before


def percentage_point_change(before: Fraction, after: Fraction) -> Fraction:
    """Convert the difference between two proportion rates into points."""
    return 100 * (after - before)


def apply_changes(start: Fraction, *rates: Fraction) -> Fraction:
    """Apply every relative change to the latest value."""
    value = start
    for rate in rates:
        value *= 1 + rate
    return value


def main() -> None:
    old_rate = share(8, 100)
    new_rate = share(10, 100)
    print(f"Conversion change: {percentage_point_change(old_rate, new_rate)} pp")
    print(f"Relative change: {100 * relative_change(old_rate, new_rate)}%")

    fifth = Fraction(1, 5)
    end = apply_changes(Fraction(100), fifth, -fifth)
    print(f"100 after +20% and −20%: {end}")
    print(f"Overall change: {100 * relative_change(Fraction(100), end)}%")


if __name__ == "__main__":
    main()
