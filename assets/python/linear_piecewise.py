"""Compare an affine plan with graduated and all-units tiers."""

from decimal import Decimal


def flat_price(usage: Decimal) -> Decimal:
    """Charge a fixed fee plus a constant amount per unit."""
    return Decimal(15) + Decimal(4) * usage


def graduated_price(usage: Decimal, threshold: Decimal) -> Decimal:
    """Charge the new rate only for usage above the threshold."""
    if usage < 0 or threshold < 0:
        raise ValueError("Usage and threshold must be nonnegative.")
    first_units = min(usage, threshold)
    return Decimal(25) + 5 * first_units + 2 * (usage - first_units)


def volume_price(usage: Decimal, threshold: Decimal) -> Decimal:
    """Choose the per-unit rate from total usage and apply it to every unit."""
    if usage < 0 or threshold < 0:
        raise ValueError("Usage and threshold must be nonnegative.")
    rate = 5 if usage <= threshold else 2
    return Decimal(25) + rate * usage


def main() -> None:
    threshold = Decimal(10)
    for usage in (Decimal(10), Decimal(20)):
        flat = flat_price(usage)
        tiered = graduated_price(usage, threshold)
        print(f"{usage} units: flat ${flat:.2f} | graduated ${tiered:.2f}")

    usage = Decimal(11)
    tiered = graduated_price(usage, threshold)
    volume = volume_price(usage, threshold)
    print(f"{usage} units: graduated ${tiered:.2f} | all-units ${volume:.2f}")


if __name__ == "__main__":
    main()
