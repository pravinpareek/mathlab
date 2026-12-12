"""Search for a counterexample and check a direct proof on sample inputs."""

from collections.abc import Callable, Iterable
from math import isqrt


def is_prime(n: int) -> bool:
    return n >= 2 and all(n % divisor != 0 for divisor in range(2, isqrt(n) + 1))


def first_counterexample(
    sample: Iterable[int],
    hypothesis: Callable[[int], bool],
    conclusion: Callable[[int], bool],
) -> int | None:
    return next((n for n in sample if hypothesis(n) and not conclusion(n)), None)


def even_sum_factor(k: int, m: int) -> int:
    """The sum of 2k and 2m has the factorization 2(k + m)."""
    return k + m


def main() -> None:
    odd = lambda n: n % 2 != 0
    early_sample = first_counterexample(range(3, 9), odd, is_prime)
    extended_sample = first_counterexample(range(3, 10), odd, is_prime)
    print("Odd implies prime | checked 3 to 8:", early_sample)
    print("Odd implies prime | checked 3 to 9:", extended_sample)

    for k, m in ((1, 3), (-3, 5)):
        a, b = 2 * k, 2 * m
        factor = even_sum_factor(k, m)
        assert a + b == 2 * factor
        print(f"{a} + {b} = 2 × {factor} = {a + b}")


if __name__ == "__main__":
    main()
