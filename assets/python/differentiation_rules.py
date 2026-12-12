"""Evaluate chain, product, and quotient rates against nearby secants."""


def product_rate(u, du, v, dv):
    return du * v + u * dv


def quotient_rate(u, du, v, dv):
    if v == 0:
        return None
    return (du * v - u * dv) / v**2


def square_chain_rate(x, m):
    return 2 * (2 + m * x) * m


if __name__ == "__main__":
    rows = [
        ("Product", lambda x: (x + 1) * (x*x + 1), product_rate(2, 1, 2, 2)),
        ("Quotient", lambda x: (x + 1) / (x*x + 1), quotient_rate(2, 1, 2, 2)),
        ("Chain", lambda x: (2 + x)**2, square_chain_rate(1, 1)),
    ]
    for label, fn, rate in rows:
        h = 0.0001
        secant = (fn(1 + h) - fn(1)) / h
        print(f"{label}: rule {rate:g}, secant {secant:.6g}")
