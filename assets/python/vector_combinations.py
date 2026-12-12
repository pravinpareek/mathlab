"""Add vectors, scale their components, and blend endpoints."""

from fractions import Fraction


def add(u: tuple, v: tuple) -> tuple:
    if not u or len(u) != len(v):
        raise ValueError("Use nonempty vectors of the same dimension.")
    return tuple(a + b for a, b in zip(u, v))


def scale(vector: tuple, weight: float | Fraction) -> tuple:
    return tuple(value * weight for value in vector)


def combine(u: tuple, a: float | Fraction, v: tuple, b: float | Fraction) -> tuple:
    return add(scale(u, a), scale(v, b))


def main() -> None:
    u, v = (2, 1), (-1, 2)
    print(f"u + v = {add(u, v)}")
    print(f"v + u = {add(v, u)}")
    print(f"Opposite moves = {add(u, scale(u, -1))}")
    blend = combine((2, 0), Fraction(1, 4), (0, 3), Fraction(3, 4))
    print(f"Blend = {tuple(float(value) for value in blend)}")
    print(f"Signed combination = {combine((2, 0), -1, (0, 3), 0.5)}")


if __name__ == "__main__":
    main()
