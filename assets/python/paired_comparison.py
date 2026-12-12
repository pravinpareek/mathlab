"""Use paired case differences or whole customer clusters as resampling units."""

from math import ceil, floor
from statistics import mean

DIFFERENCES = [5, -1, 0, 0, 0, 0, 0, 0, 1, -5, 1, 1]
CUSTOMERS = [[value] * 3 for value in [-1, 0, 1, 3]]


def interval(units, statistic=mean, seed=17, draws=500, level=.90):
    estimates = []
    state = seed
    for _ in range(draws):
        sample = []
        for _ in units:
            state = (1664525 * state + 1013904223) % (2**32)
            sample.append(units[state * len(units) // (2**32)])
        estimates.append(statistic(sample))
    estimates.sort()

    def quantile(probability):
        position = (len(estimates) - 1) * probability
        low, high = floor(position), ceil(position)
        return estimates[low] + (position - low) * (estimates[high] - estimates[low])

    tail = (1 - level) / 2
    return quantile(tail), quantile(1 - tail)


def customer_mean(sample):
    return mean(value for customer in sample for value in customer)


if __name__ == "__main__":
    tickets = [value for customer in CUSTOMERS for value in customer]
    for name, units, statistic in [("Paired", DIFFERENCES, mean), ("Customer", CUSTOMERS, customer_mean),
                                   ("Ticket", tickets, mean)]:
        lower, upper = interval(units, statistic)
        print(f"{name} mean {statistic(units):.3f}, 90% interval [{lower:.3f}, {upper:.3f}]")
