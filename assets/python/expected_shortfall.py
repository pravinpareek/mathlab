"""Average the worst specified probability mass, slicing the boundary if needed."""


def loss_tail(outcomes, fraction):
    rows = sorted((loss, weight) for loss, weight in outcomes if weight > 0)
    total = sum(weight for _, weight in rows)
    threshold = total * (1 - fraction)
    cumulative = 0
    for loss, weight in rows:
        cumulative += weight
        if cumulative >= threshold:
            var = loss
            break
    tail_mass = total * fraction
    remaining = tail_mass
    loss_sum = 0
    for loss, weight in reversed(rows):
        included = min(weight, remaining)
        loss_sum += included * loss
        remaining -= included
    return var, loss_sum / tail_mass


if __name__ == "__main__":
    losses = [(loss, 1) for loss in (0, 1, 2, 3, 4, 4, 5, 9, 12, 20)]
    var, es = loss_tail(losses, 0.15)
    print(f"Worst 15%: VaR {var:g}, ES {es:.4f}")
    for rare in (20, 40, 80):
        var, es = loss_tail([(0, 90), (4, 5), (8, 4), (rare, 1)], 0.05)
        print(f"Rare loss {rare:g}: 95% VaR {var:g}, ES {es:g}")
