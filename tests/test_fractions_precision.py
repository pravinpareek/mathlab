from decimal import Decimal
from fractions import Fraction
from unittest import TestCase

from assets.python.fractions_precision import compare_rounding, round_decimal


class FractionsPrecisionTests(TestCase):
    def test_decimal_strings_preserve_exact_values(self):
        self.assertEqual(Fraction("0.375"), Fraction(3, 8))
        self.assertEqual(Decimal("0.1") + Decimal("0.2"), Decimal("0.3"))

    def test_midpoints_round_away_from_zero(self):
        self.assertEqual(round_decimal(Decimal("2.675"), 2), Decimal("2.68"))
        self.assertEqual(round_decimal(Decimal("-2.675"), 2), Decimal("-2.68"))
        self.assertEqual(round_decimal(Decimal("1.235"), 2), Decimal("1.24"))

    def test_rounding_order_can_move_the_displayed_total_either_way(self):
        for amount, count, early, late in [
            ("1.004", 3, "3.00", "3.01"),
            ("1.005", 3, "3.03", "3.02"),
            ("0.335", 5, "1.70", "1.68"),
        ]:
            with self.subTest(amount=amount):
                totals = compare_rounding(Decimal(amount), count, 2)
                self.assertEqual(tuple(map(str, totals)), (early, late))
