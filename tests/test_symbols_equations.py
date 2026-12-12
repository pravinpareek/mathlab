from fractions import Fraction
from unittest import TestCase

from assets.python.symbols_equations import cost, solve_linear


class SymbolsEquationsTests(TestCase):
    def test_solve_and_substitute(self):
        for target, expected in [(144, Fraction(8)), (150, Fraction(17, 2))]:
            with self.subTest(target=target):
                status, hours = solve_linear(Fraction(12), Fraction(48), Fraction(target))
                self.assertEqual((status, hours), ("one", expected))
                self.assertEqual(cost(Fraction(12), Fraction(48), hours), target)

    def test_equal_cost_and_zero_coefficient(self):
        self.assertEqual(solve_linear(Fraction(4), Fraction(20), Fraction(44)), ("one", Fraction(6)))
        self.assertEqual(solve_linear(Fraction(0), Fraction(10), Fraction(14)), ("none", None))
        self.assertEqual(solve_linear(Fraction(0), Fraction(10), Fraction(10)), ("all", None))

    def test_exact_decimal_prices(self):
        _, quantity = solve_linear(Fraction("0.05"), Fraction(15), Fraction(40))
        self.assertEqual(quantity, 500)
        self.assertEqual(cost(Fraction("0.05"), Fraction(15), quantity), 40)
