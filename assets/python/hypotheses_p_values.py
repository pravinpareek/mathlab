"""Calculate normal-test p-values and a missed-effect probability."""

from math import erfc, sqrt
from statistics import NormalDist


def upper_tail(z: float) -> float:
    return erfc(z / sqrt(2)) / 2


def normal_p_value(z: float, alternative: str) -> float:
    if alternative == "greater":
        return upper_tail(z)
    if alternative == "less":
        return upper_tail(-z)
    if alternative == "two-sided":
        return 2 * upper_tail(abs(z))
    raise ValueError("Use greater, less, or two-sided.")


def missed_effect(shift: float, standard_error: float, alpha: float) -> float:
    critical = NormalDist().inv_cdf(1 - alpha)
    return NormalDist().cdf(critical - shift / standard_error)


def main() -> None:
    z = 0.8 / 0.4
    print(f"z = {z:.2f}")
    print(f"Upper-tail p = {normal_p_value(z, 'greater'):.5f}")
    print(f"Two-sided p = {normal_p_value(z, 'two-sided'):.5f}")
    print(f"Type II probability at a shift of 1 = {missed_effect(1, 0.4, 0.05):.5f}")


if __name__ == "__main__":
    main()
