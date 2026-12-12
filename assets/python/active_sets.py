"""Project a target onto a budget triangle and inspect its multipliers."""


def project(a, b, budget):
    """Use a positive budget with constraints -x <= 0, -y <= 0, x+y-budget <= 0."""
    cap_multiplier = 0
    if max(0, a) + max(0, b) > budget:
        cap_multiplier = max(a - budget, b - budget, (a + b - budget) / 2)
    x, y = max(0, a - cap_multiplier), max(0, b - cap_multiplier)
    multipliers = (cap_multiplier, max(0, cap_multiplier - a), max(0, cap_multiplier - b))
    return (x, y), multipliers


def active_constraints(point, budget):
    x, y = point
    names = ("budget", "x floor", "y floor")
    slacks = (budget - x - y, x, y)
    return [name for name, slack in zip(names, slacks) if abs(slack) < 1e-9]


if __name__ == "__main__":
    for budget in (2, 5, 7, 8):
        point, multipliers = project(4, 3, budget)
        active = ", ".join(active_constraints(point, budget)) or "none"
        x, y = point
        print(f"Budget {budget}: ({x:g}, {y:g}), active {active}, budget multiplier {multipliers[0]:g}")
    point, multipliers = project(6, 1, 3)
    print(f"Corner: {point}, multipliers {multipliers}")
