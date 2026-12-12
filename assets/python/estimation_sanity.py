"""Compare a bottom-up time range with a pilot throughput check."""

from fractions import Fraction


def batch_time_bounds(
    items: int, workers: int, milliseconds: tuple[int, int], setup: int
) -> tuple[Fraction, Fraction]:
    """Bound elapsed time for a balanced split and bounded time per item."""
    low_ms, high_ms = milliseconds
    if items < 0 or workers < 1 or setup < 0 or not 0 <= low_ms <= high_ms:
        raise ValueError("Use ordered bounds and at least one worker.")
    most_items = (items + workers - 1) // workers
    low = setup + Fraction(most_items * low_ms, 1000)
    high = setup + Fraction(most_items * high_ms, 1000)
    return low, high


def check_capacity(
    items: int, throughput: int, deadline: int, setup: int
) -> tuple[int, Fraction, Fraction]:
    """Return capacity, finish time, and the rate required by the deadline."""
    if items < 0 or throughput <= 0 or not 0 <= setup < deadline:
        raise ValueError("Use a positive rate and leave time after setup.")
    window = deadline - setup
    return throughput * window, setup + Fraction(items, throughput), Fraction(items, window)


def main() -> None:
    items = 120_000
    setup, deadline = 30, 360
    low, high = batch_time_bounds(items, 4, (8, 12), setup)
    capacity, finish, required = check_capacity(items, 400, deadline, setup)
    print(f"Bottom-up interval: {low}–{high} s")
    print(f"Pilot capacity: {capacity:,} items")
    print(f"Estimated finish time: {finish} s")
    print(f"Required throughput: about {float(required):.2f} items/s")


if __name__ == "__main__":
    main()
