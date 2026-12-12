"""Compare rates for the same horizon. Enter rates as decimal fractions."""

from decimal import Decimal
from math import prod


def factor(rate: Decimal) -> Decimal:
    if not rate.is_finite() or rate <= -1:
        raise ValueError("Use a finite rate greater than -100%.")
    return 1 + rate


def check_periods(periods: int) -> None:
    if not isinstance(periods, int) or periods <= 0:
        raise ValueError("Use a positive whole number of periods.")


def effective_annual_rate(nominal_rate: Decimal, postings_per_year: int) -> Decimal:
    check_periods(postings_per_year)
    return factor(nominal_rate / postings_per_year) ** postings_per_year - 1


def equivalent_period_rate(effective_rate: Decimal, periods: int) -> Decimal:
    check_periods(periods)
    return factor(effective_rate) ** (Decimal(1) / periods) - 1


def combined_rate(rates: list[Decimal]) -> Decimal:
    return prod((factor(rate) for rate in rates), start=Decimal(1)) - 1


def main() -> None:
    nominal = Decimal("0.12")
    initial = Decimal(1000)
    for postings in (1, 12):
        effective = effective_annual_rate(nominal, postings)
        ending = initial * (1 + effective)
        print(f"Postings per year = {postings} | effective {effective:.4%} | ending {ending:.2f}")

    semiannual = equivalent_period_rate(Decimal("0.21"), 2)
    print(f"21% effective annually: {semiannual:.2%} per half-year")

    total = combined_rate([Decimal("0.50"), Decimal("-0.50")])
    constant = equivalent_period_rate(total, 2)
    print(f"+50% then -50%: total {total:.2%} | equivalent {constant:.4%} per period")


if __name__ == "__main__":
    main()
