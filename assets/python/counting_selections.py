"""Enumerate selections and compare the probability of unordered groups."""

from collections import Counter
from fractions import Fraction
from itertools import combinations, combinations_with_replacement, permutations, product


def unordered_probabilities(labels: str, replacement: bool) -> dict[str, Fraction]:
    """Compute group probabilities for two uniform draws from distinct labels."""
    if len(set(labels)) != len(labels):
        raise ValueError("Use one token per distinct label.")
    paths = product(labels, repeat=2) if replacement else permutations(labels, 2)
    groups = Counter("".join(sorted(path)) for path in paths)
    total = sum(groups.values())
    if not total:
        raise ValueError("There are no valid paths for this draw.")
    return {group: Fraction(count, total) for group, count in groups.items()}


def main() -> None:
    labels = "ABCD"
    cases = [
        ("Ordered with repeats", product(labels, repeat=2)),
        ("Ordered without repeats", permutations(labels, 2)),
        ("Unordered without repeats", combinations(labels, 2)),
        ("Unordered with repeats", combinations_with_replacement(labels, 2)),
    ]
    for name, selections in cases:
        print(f"{name}: {sum(1 for _ in selections)}")

    labels = "ABC"
    with_replacement = unordered_probabilities(labels, replacement=True)
    without_replacement = unordered_probabilities(labels, replacement=False)
    print(f"P(AA with replacement): {with_replacement['AA']}")
    print(f"P(AB with replacement): {with_replacement['AB']}")
    print(f"P(AB without replacement): {without_replacement['AB']}")


if __name__ == "__main__":
    main()
