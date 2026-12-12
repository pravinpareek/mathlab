"""Group discrete outcome probabilities and sum a threshold event."""

from collections import defaultdict
from fractions import Fraction
from itertools import product


def heads_distribution(heads: Fraction) -> dict[int, Fraction]:
    if not 0 <= heads <= 1:
        raise ValueError("The probability of heads must be between zero and one.")
    probability = {"H": heads, "T": 1 - heads}
    grouped = defaultdict(Fraction)
    for first, second in product(probability, repeat=2):
        value = (first, second).count("H")
        grouped[value] += probability[first] * probability[second]
    return dict(sorted(grouped.items()))


def probability_of(pmf: dict[int, Fraction], includes) -> Fraction:
    return sum((weight for value, weight in pmf.items() if includes(value)), Fraction(0))


def main() -> None:
    heads = heads_distribution(Fraction(1, 2))
    summary = ", ".join(f"{value}: {mass}" for value, mass in heads.items())
    print("Heads PMF: {" + summary + "}")

    tickets = {value: Fraction(count, 100) for value, count in enumerate([44, 26, 14, 10, 6])}
    print(f"P(tickets >= 2) = {probability_of(tickets, lambda x: x >= 2)}")
    print(f"P(tickets > 2) = {probability_of(tickets, lambda x: x > 2)}")
    print(f"F(2) = {probability_of(tickets, lambda x: x <= 2)}")


if __name__ == "__main__":
    main()
