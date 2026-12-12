"""Find exact whole-cent prices that satisfy a margin target and a cap."""

from fractions import Fraction
from math import ceil, floor


def minimum_price(cost: Fraction, margin: Fraction) -> Fraction:
    """Return the lowest positive price that meets a gross-margin rate."""
    if cost <= 0 or not 0 <= margin < 1:
        raise ValueError("Use a positive cost and a margin in [0, 1).")
    return cost / (1 - margin)


def cent_prices(
    minimum: Fraction, cap: Fraction, include_cap: bool
) -> tuple[int, int] | None:
    """Return the smallest and largest allowed whole-cent prices."""
    low = ceil(100 * minimum)
    high = floor(100 * cap) if include_cap else ceil(100 * cap) - 1
    return (low, high) if low <= high else None


def describe_prices(bounds: tuple[int, int] | None) -> str:
    if bounds is None:
        return "no cent prices"

    def dollars(cents: int) -> str:
        whole, remainder = divmod(cents, 100)
        return f"${whole}.{remainder:02d}"

    low, high = bounds
    if low == high:
        return f"{dollars(low)} only"
    return f"{dollars(low)} to {dollars(high)}"


def main() -> None:
    minimum = minimum_price(Fraction(18), Fraction(1, 4))
    print(f"Prices below $30.00: {describe_prices(cent_prices(minimum, Fraction(30), False))}")
    print(f"At most $24.00: {describe_prices(cent_prices(minimum, Fraction(24), True))}")
    print(f"Strictly below $24.00: {describe_prices(cent_prices(minimum, Fraction(24), False))}")


if __name__ == "__main__":
    main()
