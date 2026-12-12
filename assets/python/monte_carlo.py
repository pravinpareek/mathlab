"""Estimate an event probability and an expected cost by simulation."""

from random import Random
from statistics import mean, stdev


def failure_count(trials, stages, probability, random):
    events = (
        any([random() < probability for _ in range(stages)])
        for _ in range(trials)
    )
    return sum(events)


def mean_and_error(values):
    return mean(values), stdev(values) / len(values)**0.5


def cost(demand, stock):
    return 3 * max(demand - stock, 0) + max(stock - demand, 0)


if __name__ == "__main__":
    n, stages, p = 800, 3, 0.05
    hits = failure_count(n, stages, p, Random(19).random)
    exact = 1 - (1 - p)**stages
    print(f"Failure estimate: {hits}/{n} = {hits / n:.4f}, exact {exact:.4f}")
    draws = Random(19).choices([80, 100, 160], weights=[1, 2, 1], k=n)
    estimate, error = mean_and_error([cost(value, 100) for value in draws])
    print(f"Mean cost estimate: {estimate:.4f}, estimated SE {error:.4f}, exact 50")
    print(f"Cost at mean demand: {cost(110, 100)}")
