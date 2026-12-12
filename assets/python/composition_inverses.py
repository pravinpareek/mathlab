"""Compose affine transformations and undo them in reverse order."""

from fractions import Fraction

Stage = tuple[Fraction, Fraction]


def apply_steps(value: Fraction, stages: tuple[Stage, ...]) -> Fraction:
    """Apply each (multiplier, fixed addition) pair in listed order."""
    for multiplier, fixed in stages:
        value = value * multiplier + fixed
    return value


def undo_steps(value: Fraction, stages: tuple[Stage, ...]) -> Fraction:
    """Recover the original value when every stage can be inverted."""
    for multiplier, fixed in reversed(stages):
        if multiplier == 0:
            raise ValueError("A zero multiplier erases the input.")
        value = (value - fixed) / multiplier
    return value


def main() -> None:
    start = Fraction(100)
    discount = Fraction(3, 4), Fraction(0)
    fee = Fraction(1), Fraction(20)
    final = apply_steps(start, (discount, fee))
    print(f"Discount then fee: ${float(final):.2f}")
    print(f"Fee then discount: ${float(apply_steps(start, (fee, discount))):.2f}")
    print(f"Recovered starting price: ${float(undo_steps(final, (discount, fee))):.2f}")


if __name__ == "__main__":
    main()
