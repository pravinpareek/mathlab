"""Solve and check linear cost equations with exact fractions."""

from fractions import Fraction


def cost(rate: Fraction, fixed: Fraction, quantity: Fraction) -> Fraction:
    """Return the fixed and variable cost for one candidate quantity."""
    return fixed + rate * quantity


def solve_linear(
    rate: Fraction, fixed: Fraction, target: Fraction
) -> tuple[str, Fraction | None]:
    """Describe the solution set of rate * x + fixed = target."""
    if rate == 0:
        return ("all", None) if fixed == target else ("none", None)
    return "one", (Fraction(target) - fixed) / rate


def main() -> None:
    fixed, rate, target = Fraction(48), Fraction(12), Fraction(144)
    _, hours = solve_linear(rate, fixed, target)
    print(f"CI runner hours: {hours}")
    print(f"Substitution cost: ${cost(rate, fixed, hours)}")

    rate_a, fixed_a = Fraction(8), Fraction(20)
    rate_b, fixed_b = Fraction(4), Fraction(44)
    _, units = solve_linear(rate_a - rate_b, fixed_a, fixed_b)
    print(f"Plans match at {units} units")
    print(f"Cost of each plan: ${cost(rate_a, fixed_a, units)}")


if __name__ == "__main__":
    main()
