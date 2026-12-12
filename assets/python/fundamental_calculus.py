"""Subtract antiderivative values and examine short-window averages."""

from fractions import Fraction


def integrate(primitive, a, b):
    return primitive(b) - primitive(a)


def accumulation(t):
    return t*t/2 - t


def local_average(x, h):
    if h == 0:
        return None
    return integrate(accumulation, x, x + h) / h


if __name__ == "__main__":
    def primitive(t):
        t = Fraction(t)
        return t**3/3 - t

    print(f"Forward integral = {integrate(primitive, 0, 2)}")
    print(f"Reversed integral = {integrate(primitive, 2, 0)}")
    print(f"With added constant 10 = {integrate(lambda t: primitive(t) + 10, 0, 2)}")
    for h in (0.1, -0.1):
        print(f"Average from x = 2 with h = {h:g}: {local_average(2, h):g}")
