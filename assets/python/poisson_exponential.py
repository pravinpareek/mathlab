"""Relate a window's arrival count to the wait for the next arrival."""

from math import exp, expm1, isfinite, lgamma, log


def mean_arrivals(rate: float, hours: float) -> float:
    if not all(isfinite(amount) and amount >= 0 for amount in (rate, hours)):
        raise ValueError("Rate and duration must be finite and nonnegative.")
    mean = rate * hours
    if not isfinite(mean):
        raise ValueError("Choose a finite expected count.")
    return mean


def poisson_mass(count: int, mean: float) -> float:
    if not isinstance(count, int) or count < 0 or not isfinite(mean) or mean < 0:
        raise ValueError("Use a nonnegative integer count and a finite nonnegative mean.")
    if mean == 0:
        return float(count == 0)
    return exp(-mean + count * log(mean) - lgamma(count + 1))


def waiting_probabilities(rate: float, hours: float) -> tuple[float, float]:
    mean = mean_arrivals(rate, hours)
    return exp(-mean), -expm1(-mean) if mean else 0.0


def main() -> None:
    rate = 4
    hours = 30 / 60
    mean = mean_arrivals(rate, hours)
    still_waiting, arrived = waiting_probabilities(rate, hours)
    print(f"Expected arrivals = {mean:g}")
    print(f"P(zero arrivals) = {poisson_mass(0, mean):.6f}")
    print(f"P(exactly one arrival) = {poisson_mass(1, mean):.6f}")
    print(f"P(still waiting) = {still_waiting:.6f}")
    print(f"P(arrival by the deadline) = {arrived:.6f}")


if __name__ == "__main__":
    main()
