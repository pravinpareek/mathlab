"""Compute ridge shrinkage for a supplied spectrum and a centered line."""


def ridge_mode(sigma, target, penalty):
    if sigma < 0 or penalty < 0:
        raise ValueError("Use a nonnegative singular value and penalty.")
    denominator = sigma**2 + penalty
    return sigma * target / denominator if denominator else 0.0


def centered_demo(penalty, observed_slope):
    if penalty < 0:
        raise ValueError("Use a nonnegative penalty.")
    slope = 2 * observed_slope / (2 + penalty)
    return slope, 2 * (observed_slope - slope)**2, (4 - 2 * slope)**2


if __name__ == "__main__":
    for penalty in (0, 1):
        strong, weak = ridge_mode(2, 4, penalty), ridge_mode(0.5, 1, penalty)
        print(f"Coefficients at lambda {penalty} = ({strong:g}, {weak:g})")
    for penalty in (0, 2):
        slope, train, held_out = centered_demo(penalty, 4)
        print(f"Line at lambda {penalty}: slope {slope:g}, train {train:g}, held-out {held_out:g}")
