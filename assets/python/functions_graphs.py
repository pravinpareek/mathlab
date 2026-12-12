"""Evaluate one pricing formula under different input rules."""

from fractions import Fraction


def quote(quantity: Fraction, *, whole_units: bool) -> Fraction:
    """Return the price for an allowed quantity from zero through ten."""
    if not 0 <= quantity <= 10 or (whole_units and quantity.denominator != 1):
        raise ValueError("Outside the quoted domain.")
    return 20 + 5 * quantity


def slope(first: tuple[Fraction, Fraction], second: tuple[Fraction, Fraction]) -> Fraction:
    """Return change in price per unit using two points with distinct inputs."""
    x1, y1 = first
    x2, y2 = second
    if x1 == x2:
        raise ValueError("Use two distinct inputs.")
    return (y2 - y1) / (x2 - x1)


def main() -> None:
    six, six_and_half, eight = Fraction(6), Fraction("6.5"), Fraction(8)
    print(f"6 seats: ${float(quote(six, whole_units=True)):.2f}")
    try:
        quote(six_and_half, whole_units=True)
    except ValueError:
        print("6.5 seats: outside the domain")
    print(f"6.5 hours: ${float(quote(six_and_half, whole_units=False)):.2f}")
    first = (six, quote(six, whole_units=True))
    second = (eight, quote(eight, whole_units=True))
    print(f"Slope between 6 and 8 seats: ${float(slope(first, second)):.2f} per seat")


if __name__ == "__main__":
    main()
