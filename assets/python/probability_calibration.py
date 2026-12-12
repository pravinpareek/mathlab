"""Build an equal-width reliability table and score binary probabilities."""

from math import inf, log, log1p
from statistics import mean


def binary_losses(probability, label):
    if not 0 <= probability <= 1 or label not in (0, 1):
        raise ValueError("Expected a probability and a binary label")
    brier = (probability - label) ** 2
    if probability == label:
        return brier, 0
    if probability == 1 - label:
        return brier, inf
    penalty = -log(probability) if label else -log1p(-probability)
    return brier, penalty


def toy_examples(multiplier):
    return [(0.5 + multiplier * (p - 0.5), int(index < events))
            for p, count, events in [(0.2, 5, 1), (0.5, 10, 5), (0.8, 5, 4)]
            for index in range(count)]


def reliability(examples, bin_count=5):
    bins = [[] for _ in range(bin_count)]
    for probability, label in examples:
        index = min(bin_count - 1, int(probability * bin_count))
        bins[index].append((probability, label))
    return [(mean(p for p, _ in group), sum(y for _, y in group), len(group))
            for group in bins if group]


def mean_losses(examples):
    return tuple(mean(losses) for losses in zip(*(binary_losses(p, y) for p, y in examples)))


if __name__ == "__main__":
    original = toy_examples(1)
    for name, examples in [("Original", original), ("Higher confidence", toy_examples(1.5))]:
        brier, log_loss = mean_losses(examples)
        print(f"{name}: Brier {brier:.5f}, log loss {log_loss:.5f}")
    print("Original occupied bins: " + ", ".join(f"{p:.0%} -> {events}/{count}"
                                               for p, events, count in reliability(original)))
    brier, log_loss = binary_losses(0.90, 0)
    print(f"p=0.90, outcome 0: Brier {brier:.2f}, log loss {log_loss:.5f}")
