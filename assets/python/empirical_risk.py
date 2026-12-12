"""Compare loss under training observations and a toy population."""

from statistics import mean


def median_interval(values):
    ordered = sorted(values)
    if not ordered:
        raise ValueError("Expected at least one outcome")
    size = len(ordered)
    return ordered[(size - 1) // 2], ordered[size // 2]


def risk(prediction, outcomes, loss, weights=None):
    weights = [1] * len(outcomes) if weights is None else weights
    if len(weights) != len(outcomes) or any(weight < 0 for weight in weights) or sum(weights) <= 0:
        raise ValueError("Expected one nonnegative weight per outcome and positive total weight")
    return sum(weight * loss(prediction - value) for value, weight in zip(outcomes, weights)) / sum(weights)


def squared(error):
    return error**2


if __name__ == "__main__":
    sample = [0, 4, 4, 10]
    outcomes, weights = [0, 4, 10], [6, 3, 1]
    fitted = mean(sample)
    best = sum(value * weight for value, weight in zip(outcomes, weights)) / sum(weights)
    print(f"Squared loss: training optimum {fitted:g}, population optimum {best:g}")
    print(f"At the training optimum: training risk {risk(fitted, sample, squared):g}, "
          f"population risk {risk(fitted, outcomes, squared, weights):g}")
    population = [value for value, weight in zip(outcomes, weights) for _ in range(weight)]
    print(f"Absolute loss: training optimum {median_interval(sample)[0]:g}, "
          f"population optimum {median_interval(population)[0]:g}")
    print(f"Population absolute risks at 4 and 0: "
          f"{risk(4, outcomes, abs, weights):g} and {risk(0, outcomes, abs, weights):g}")
