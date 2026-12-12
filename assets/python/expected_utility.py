"""Compare actions by probability-weighted cost and expected utility."""

from math import sqrt


def review_costs(probability, false_positive, false_negative):
    return (1 - probability) * false_positive, probability * false_negative


def expected_utility(probabilities, outcomes, utility):
    return sum(p * utility(outcome) for p, outcome in zip(probabilities, outcomes, strict=True))


if __name__ == "__main__":
    false_positive, false_negative = 2, 8
    threshold = false_positive / (false_positive + false_negative)
    review, clear = review_costs(0.2, false_positive, false_negative)
    print(f"At risk 20%: review {review:.2f}, clear {clear:.2f}, threshold {threshold:.0%}")
    review, clear = review_costs(0.3, false_positive, false_negative)
    print(f"At risk 30%: review {review:.2f}, clear {clear:.2f}")
    probabilities, outcomes = [0.5, 0.5], [16, 100]
    print(f"Lottery mean payoff: {expected_utility(probabilities, outcomes, float):.2f}")
    lottery = expected_utility(probabilities, outcomes, sqrt)
    print(f"Square-root utility: {lottery:.3f} versus guaranteed {sqrt(50):.3f}")
    print(f"Lottery certainty equivalent: {lottery**2:.2f}")
