"""Update a base rate from a binary detector observation."""

from fractions import Fraction


def alert_update(
    prior: Fraction, detection: Fraction, false_alert: Fraction, alert: bool = True
) -> tuple[Fraction, Fraction | None]:
    """Return the evidence probability and the posterior, if it exists."""
    if any(not 0 <= rate <= 1 for rate in (prior, detection, false_alert)):
        raise ValueError("Use probabilities between zero and one.")
    issue_weight = prior * (detection if alert else 1 - detection)
    other_weight = (1 - prior) * (false_alert if alert else 1 - false_alert)
    evidence = issue_weight + other_weight
    return evidence, issue_weight / evidence if evidence else None


def main() -> None:
    prior = Fraction(1, 100)
    detection = Fraction(9, 10)
    false_alert = Fraction(1, 20)
    evidence, posterior = alert_update(prior, detection, false_alert)
    _, quiet_posterior = alert_update(prior, detection, false_alert, alert=False)
    print(f"Prior = {prior}")
    print(f"P(alert) = {evidence}")
    print(f"P(issue | alert) = {posterior}")
    print(f"P(issue | no alert) = {quiet_posterior}")


if __name__ == "__main__":
    main()
