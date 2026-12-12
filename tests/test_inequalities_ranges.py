from fractions import Fraction
from unittest import TestCase

from assets.python.inequalities_ranges import cent_prices, minimum_price


class InequalityRangeTests(TestCase):
    def test_strict_cap_and_inclusive_cap_keep_different_endpoints(self):
        minimum = minimum_price(Fraction(18), Fraction(1, 4))
        self.assertEqual(minimum, 24)
        self.assertEqual(cent_prices(minimum, Fraction(30), False), (2400, 2999))
        self.assertEqual(cent_prices(minimum, Fraction(24), True), (2400, 2400))
        self.assertIsNone(cent_prices(minimum, Fraction(24), False))

    def test_non_cent_boundaries_round_inward(self):
        minimum = minimum_price(Fraction(17), Fraction(3, 10))
        self.assertEqual(minimum, Fraction(170, 7))
        self.assertEqual(cent_prices(minimum, Fraction("30.001"), False), (2429, 3000))
        self.assertEqual(cent_prices(minimum, Fraction(30), False), (2429, 2999))
        self.assertIsNone(cent_prices(Fraction("24.001"), Fraction("24.009"), True))

    def test_reject_out_of_model_margin(self):
        with self.assertRaises(ValueError):
            minimum_price(Fraction(18), Fraction(1))
