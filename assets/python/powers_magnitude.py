"""Estimate scale using powers of ten and explicit units."""

from decimal import Decimal


def weight_bytes(parameter_count: int, bytes_per_weight: int) -> int:
    """Return storage for the weights in bytes."""
    return parameter_count * bytes_per_weight


def pairwise_seconds(records: int, seconds_per_pair: Decimal) -> Decimal:
    """Count ordered pairs, including self-pairs, at a constant rate."""
    return records**2 * seconds_per_pair


def main() -> None:
    before, after = 10**3, 10**4
    per_pair = Decimal("1e-5")
    print(f"Weight storage: {weight_bytes(3 * 10**8, 2)} bytes")
    print(f"Pairwise time at {before}: {pairwise_seconds(before, per_pair).normalize():f} s")
    print(f"Pairwise time at {after}: {pairwise_seconds(after, per_pair).normalize():f} s")
    print(f"Time multiplier: {(Decimal(after) / before) ** 2}x")


if __name__ == "__main__":
    main()
