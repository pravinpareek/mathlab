"""Enumerate an ordered sample space and calculate weighted event probabilities."""

from fractions import Fraction
from itertools import product


def event_probability(weights, event):
    if any(weight < 0 for weight in weights.values()):
        raise ValueError("Use nonnegative outcome weights.")
    total = sum(weights.values())
    if not total:
        raise ValueError("At least one outcome must have positive weight.")
    return Fraction(sum(weights[outcome] for outcome in event), total)


def main() -> None:
    pairs = list(product(range(1, 7), repeat=2))
    weights = dict.fromkeys(pairs, 1)
    sum_seven = {pair for pair in pairs if sum(pair) == 7}
    even_first = {pair for pair in pairs if pair[0] % 2 == 0}
    print(f"Ordered outcomes = {len(pairs)}")
    print(f"P(sum 7) = {event_probability(weights, sum_seven)}")
    print(f"P(sum 7 and even first) = {event_probability(weights, sum_seven & even_first)}")
    print(f"P(sum 7 or even first) = {event_probability(weights, sum_seven | even_first)}")

    routes = {"standard": 6, "express": 3, "pickup": 1}
    print(f"P(express or pickup) = {event_probability(routes, {'express', 'pickup'})}")


if __name__ == "__main__":
    main()
