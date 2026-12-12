"""Recalculate an illustrative dashboard from its source counts."""

from fractions import Fraction


def compare_views(desktop: tuple[int, int], mobile: tuple[int, int]) -> tuple[Fraction, Fraction]:
    desktop_successes, desktop_visits = desktop
    mobile_successes, mobile_visits = mobile
    pooled = Fraction(desktop_successes + mobile_successes, desktop_visits + mobile_visits)
    common = (Fraction(*desktop) + Fraction(*mobile)) / 2
    return pooled, common


def main() -> None:
    before, before_common = compare_views((90, 900), (20, 100))
    after, after_common = compare_views((9, 100), (171, 900))
    print(f"Observed | Week A {float(before):.0%} | Week B {float(after):.0%}")
    print(f"Common mix | Week A {float(before_common):.0%} | Week B {float(after_common):.0%}")
    print(f"Observed difference = {float(100 * (after - before)):.0f} percentage points")
    print(f"Observed relative change = {float((after - before) / before):.2%}")
    print(f"Throughput = {Fraction(40, 8)} MB/s")
    print(f"Distinct users = {70 + 50 - 20}")


if __name__ == "__main__":
    main()
