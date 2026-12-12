"""Measure the excess ideal code length from a mismatched model."""

from math import fsum, inf, log2


def cross_entropy(source, model):
    if len(source) != len(model):
        raise ValueError("Distributions must describe the same outcomes")
    if any(p > 0 and q == 0 for p, q in zip(source, model)):
        return inf
    return fsum(-p * log2(q) for p, q in zip(source, model) if p > 0)


def divergence(source, model):
    return cross_entropy(source, model) - cross_entropy(source, source)


if __name__ == "__main__":
    p, q = [0.75, 0.25], [0.5, 0.5]
    print(f"Source entropy: {cross_entropy(p, p):.6f} bits")
    print(f"Cross-entropy: {cross_entropy(p, q):.6f} bits")
    print(f"KL P to Q: {divergence(p, q):.6f} bits")
    print(f"KL Q to P: {divergence(q, p):.6f} bits")
    print(f"Missing support in reverse direction: {divergence(q, [1, 0])}")
