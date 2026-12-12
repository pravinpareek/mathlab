"""Model repeated percentage changes and exponential changes over fixed intervals."""

from decimal import Decimal


def from_rate(initial: Decimal, rate: Decimal, periods: int) -> Decimal:
    """Use a signed decimal rate, with one update per whole period."""
    factor = 1 + rate
    if initial < 0 or factor <= 0 or periods < 0:
        raise ValueError("Use a nonnegative quantity and periods and a rate above -100%.")
    return initial * factor ** periods


def from_interval(initial: Decimal, factor: Decimal, elapsed: Decimal, duration: Decimal) -> Decimal:
    """Allow fractional intervals when the exponential model applies between checkpoints."""
    if initial < 0 or factor <= 0 or elapsed < 0 or duration <= 0:
        raise ValueError("Use nonnegative quantity and elapsed time, and positive factor and duration.")
    return initial * factor ** (elapsed / duration)


def main() -> None:
    initial = Decimal(100)
    rate = Decimal("0.20")
    for periods in (1, 5):
        linear = initial + initial * rate * periods
        compounded = from_rate(initial, rate, periods)
        print(f"Period {periods}: fixed amount {linear:.2f} | compounded {compounded:.2f}")

    half = Decimal("0.5")
    for hours in (6, 12):
        remaining = from_interval(initial, half, Decimal(hours), Decimal(4))
        print(f"After {hours} hours with a 4-hour half-life: {remaining:.2f} units")


if __name__ == "__main__":
    main()
