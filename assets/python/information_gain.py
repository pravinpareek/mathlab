"""Compute binary entropy and weight the children of an example decision tree."""

from math import log2


def entropy(probabilities):
    return -sum(p * log2(p) for p in probabilities if p > 0)


def binary_entropy(positive, total):
    p = positive / total
    return entropy([p, 1 - p])


def split_gain(positive, total, left_positive, left_total):
    right_total = total - left_total
    right_positive = positive - left_positive
    remaining = (left_total * binary_entropy(left_positive, left_total)
                 + right_total * binary_entropy(right_positive, right_total)) / total
    return remaining, binary_entropy(positive, total) - remaining


if __name__ == "__main__":
    print(f"Entropy at p=0.25: {binary_entropy(1, 4):.6f} bits")
    remaining, gain = split_gain(8, 16, 4, 4)
    print(f"Small pure child: remaining {remaining:.6f}, gain {gain:.6f} bits")
    print(f"Equal rates: gain {split_gain(8, 16, 4, 8)[1]:.6f} bits")
    print(f"Perfect separation: gain {split_gain(8, 16, 8, 8)[1]:.6f} bits")
