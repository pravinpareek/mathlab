"""Calculate secant slopes without substituting a zero step."""


def difference_quotient(fn, a, h):
    if a + h == a:
        return None
    return (fn(a + h) - fn(a)) / h


if __name__ == "__main__":
    for h in (0.1, -0.1, 0):
        value = difference_quotient(lambda x: x**2, 2, h)
        print(f"Square at 2, step {h:g}: " + (f"{value:g}" if value is not None else "None"))
    corner = lambda x: abs(x - 2)
    left = difference_quotient(corner, 2, -0.1)
    right = difference_quotient(corner, 2, 0.1)
    print(f"Corner slopes: {left:g}, {right:g}")
