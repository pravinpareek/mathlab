"""Decompose mixture variance and inspect unweighted capacity stress cases."""

from math import sqrt


def mixture(means, variances, weights):
    total = sum(weights)
    center = sum(w * m for w, m in zip(weights, means)) / total
    within = sum(w * v for w, v in zip(weights, variances)) / total
    between = sum(w * (m - center)**2 for w, m in zip(weights, means)) / total
    return center, within, between


def stress_headroom(planned, capacity_loss, demand):
    return planned - capacity_loss - demand


if __name__ == "__main__":
    center, within, between = mixture([50, 80], [100, 100], [0.5, 0.5])
    print(f"Mixture mean {center:g}, within variance {within:g}, between variance {between:g}")
    print(f"Total variance {within + between:g}, SD {sqrt(within + between):.4f}")
    for planned in (120, 160):
        a = stress_headroom(planned, 20, 120)
        b = stress_headroom(planned, 20, 138)
        print(f"Compound stress at capacity {planned}: model A {a:g}, model B {b:g}")
