"""Compare rational arithmetic, binary floats and rounded decimal totals."""

from decimal import ROUND_HALF_UP, Decimal
from fractions import Fraction


def round_decimal(value: Decimal, places: int) -> Decimal:
    """Round to the nearest place with ties away from zero."""
    step = Decimal(1).scaleb(-places)
    return value.quantize(step, rounding=ROUND_HALF_UP)


def compare_rounding(
    value: Decimal, count: int, places: int
) -> tuple[Decimal, Decimal]:
    """Return the totals when rounding each entry and rounding the sum."""
    early = count * round_decimal(value, places)
    late = round_decimal(count * value, places)
    return early, late


def main() -> None:
    print(f"0.375 as a fraction: {Fraction('0.375')}")
    print(f"Binary float: {0.1 + 0.2}")
    print(f"Decimal sum: {Decimal('0.1') + Decimal('0.2')}")

    early, late = compare_rounding(Decimal("1.004"), 3, 2)
    print(f"Round each first: {early}")
    print(f"Round total: {late}")


if __name__ == "__main__":
    main()
