"""Compare independent family risk and exact first crossings in a coin experiment."""

from collections import defaultdict
from fractions import Fraction
from math import comb


def independent_family_risk(tests: int, alpha: Fraction) -> Fraction:
    return 1 - (1 - alpha) ** tests


def coin_look_risk(looks: tuple[int, ...], alpha: Fraction, method: str) -> Fraction:
    if not looks or any(n <= previous for previous, n in zip((0,) + looks, looks)):
        raise ValueError("Use increasing positive checkpoint sizes.")
    if not 0 < alpha < 1 or method not in {"final", "unadjusted", "bonferroni"}:
        raise ValueError("Use a valid error rate and stopping method.")
    threshold = alpha / len(looks) if method == "bonferroni" else alpha
    survivors = {0: 1}
    previous_size = 0
    risk = Fraction(0)
    for size in looks:
        block = size - previous_size
        next_counts = defaultdict(int)
        for heads, ways in survivors.items():
            for extra in range(block + 1):
                next_counts[heads + extra] += ways * comb(block, extra)
        if method != "final" or size == looks[-1]:
            upper_count = 0
            for heads in range(size, -1, -1):
                upper_count += comb(size, heads)
                if Fraction(upper_count, 2**size) > threshold:
                    break
                risk += Fraction(next_counts.pop(heads, 0), 2**size)
        survivors = next_counts
        previous_size = size
    return risk


def main() -> None:
    alpha = Fraction(1, 20)
    print(f"Ten unadjusted independent tests: {float(independent_family_risk(10, alpha)):.6f}")
    print(f"Ten Bonferroni-adjusted tests: {float(independent_family_risk(10, alpha / 10)):.6f}")
    looks = (10, 20, 30, 40)
    for name, method in [
        ("Final look only", "final"), ("All four looks unadjusted", "unadjusted"),
        ("Four looks with split budget", "bonferroni"),
    ]:
        print(f"{name}: {float(coin_look_risk(looks, alpha, method)):.6f}")


if __name__ == "__main__":
    main()
