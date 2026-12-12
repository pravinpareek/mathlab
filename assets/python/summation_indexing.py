"""Translate inclusive sums into Python loops and shift their indices."""

from collections.abc import Callable


def sum_indexed(lower: int, upper: int, term: Callable[[int], int]) -> int:
    total = 0
    for i in range(lower, upper + 1):
        total += term(i)
    return total


def sum_reindexed(lower: int, upper: int, shift: int, term: Callable[[int], int]) -> int:
    # With j = i - shift, the original term uses i = j + shift.
    return sum_indexed(lower - shift, upper - shift, lambda j: term(j + shift))


def main() -> None:
    counts = [4, 7, 3, 8, 2, 6, 5, 9]

    def daily_count(day):
        return counts[day - 1]

    terms = [daily_count(i) for i in range(2, 6)]
    total = sum_indexed(2, 5, daily_count)
    print(f"Days 2 to 5 | terms {terms} | total {total}")
    skipped_last = range(2, 5)
    print(f"Python range(2, 5) | visits {list(skipped_last)} | total {sum(map(daily_count, skipped_last))}")

    def odd_term(i):
        return 2 * i + 1

    print("Original index 3 to 6 | total", sum_indexed(3, 6, odd_term))
    print("Shifted index 0 to 3 | total", sum_reindexed(3, 6, 3, odd_term))
    print("Empty sum =", sum_indexed(5, 4, odd_term))


if __name__ == "__main__":
    main()
