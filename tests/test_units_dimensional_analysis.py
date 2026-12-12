from fractions import Fraction
from unittest import TestCase

from assets.python.units_dimensional_analysis import convert_units, transfer_seconds


class UnitsTests(TestCase):
    def test_exact_duration_and_powered_units(self):
        self.assertEqual(convert_units(Fraction("0.35"), 1000) + 150, 500)
        self.assertEqual(convert_units(Fraction("0.04"), 1000, power=2), 40_000)
        self.assertEqual(convert_units(Fraction(900), Fraction(1, 60)), 15)

    def test_exact_transfer_time(self):
        file_gb = Fraction("2.4")
        self.assertEqual(transfer_seconds(file_gb, 800), 24)
        self.assertEqual(transfer_seconds(file_gb, 1600), 12)
        self.assertEqual(transfer_seconds(file_gb, 700), Fraction(192, 7))

    def test_transfer_requires_a_positive_rate_and_nonnegative_size(self):
        self.assertEqual(transfer_seconds(Fraction(0), 800), 0)
        for file_gb, rate in [(1, 0), (1, -1), (-1, 1)]:
            with self.assertRaises(ValueError):
                transfer_seconds(Fraction(file_gb), Fraction(rate))
