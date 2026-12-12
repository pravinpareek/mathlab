"""Roll back a two-branch decision tree for a diagnostic signal."""


def roll_back(prior, sensitivity, specificity, fee=0):
    without_signal = min(2 * (1 - prior), 8 * prior)
    joint = [
        (prior * sensitivity, (1 - prior) * (1 - specificity)),
        (prior * (1 - sensitivity), (1 - prior) * specificity),
    ]
    branches = []
    with_signal = 0
    for positive, negative in joint:
        chance = positive + negative
        if chance == 0:
            branches.append((0, None, None))
            continue
        review, clear = 2 * negative, 8 * positive
        action = "either" if review == clear else "review" if review < clear else "clear"
        branches.append((chance, positive / chance, action))
        with_signal += min(review, clear)
    value = max(0, without_signal - with_signal)
    return branches, without_signal, with_signal, value, value - fee


if __name__ == "__main__":
    branches, baseline, conditional, value, net = roll_back(0.30, 0.80, 0.80, 0.60)
    for name, (chance, probability, action) in zip(["Plus", "Minus"], branches):
        print(f"{name}: chance {chance:.2f}, posterior {probability:.4f}, {action}")
    print(f"Without signal {baseline:.2f}, with free signal {conditional:.2f}")
    print(f"EVSI {value:.2f}, EVPI {baseline:.2f}, net at fee 0.60: {net:.2f}")
