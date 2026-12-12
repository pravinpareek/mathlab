"""Transform original cutoffs and calculate normal probabilities."""

from math import erfc, isfinite, sqrt


def z_score(value: float, mean: float, standard_deviation: float) -> float:
    if not all(isfinite(amount) for amount in (value, mean, standard_deviation)) or standard_deviation <= 0:
        raise ValueError("Use finite values and a positive standard deviation.")
    return (value - mean) / standard_deviation


def normal_survival(z: float) -> float:
    return erfc(z / sqrt(2)) / 2


def normal_cdf(z: float) -> float:
    return normal_survival(-z)


def normal_interval(lower: float, upper: float) -> float:
    if lower > upper:
        raise ValueError("Supply the lower cutoff first.")
    if lower >= 0:
        return normal_survival(lower) - normal_survival(upper)
    return normal_cdf(upper) - normal_cdf(lower)


def main() -> None:
    mean, standard_deviation = 100, 15
    cutoff = z_score(130, mean, standard_deviation)
    lower = z_score(85, mean, standard_deviation)
    upper = z_score(115, mean, standard_deviation)
    print(f"z(130) = {cutoff:.2f}")
    print(f"P(X > 130) = {normal_survival(cutoff):.6f}")
    print(f"P(85 <= X <= 115) = {normal_interval(lower, upper):.6f}")


if __name__ == "__main__":
    main()
