"""Trace a single scaled dot-product attention query with an optional mask."""

from math import exp, fsum, sqrt

KEYS = [(1, 0), (0, 1), (1, 1)]
VALUES = [(6, 0), (0, 6), (3, 3)]


def attend(query, keys, values, allowed=None):
    allowed = [True] * len(keys) if allowed is None else allowed
    if not query or len(keys) != len(values) or len(keys) != len(allowed) or not any(allowed):
        raise ValueError("Expected compatible shapes and at least one visible key")
    if any(len(key) != len(query) for key in keys) or any(len(row) != len(values[0]) for row in values):
        raise ValueError("Query and key widths must agree, and value rows must share a width")
    scale = sqrt(len(query))
    scores = [fsum(x * y for x, y in zip(query, key)) / scale if visible else None
              for key, visible in zip(keys, allowed)]
    largest = max(score for score in scores if score is not None)
    weights = [exp(score - largest) if score is not None else 0 for score in scores]
    total = fsum(weights)
    weights = [weight / total for weight in weights]
    output = [fsum(weight * value for weight, value in zip(weights, column)) for column in zip(*values)]
    return scores, weights, output


if __name__ == "__main__":
    scores, weights, output = attend((2, 1), KEYS, VALUES)
    print(f"Full scores: {[round(x, 4) for x in scores]}")
    print(f"Full weights: {[round(x, 4) for x in weights]}")
    print(f"Full output: {[round(x, 4) for x in output]}")
    _, weights, output = attend((2, 1), KEYS, VALUES, [True, True, False])
    print(f"Masked weights: {[round(x, 4) for x in weights]}")
    print(f"Masked output: {[round(x, 4) for x in output]}")
