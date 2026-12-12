from decimal import Decimal
from unittest import TestCase

from assets.python.exponential_growth_decay import from_interval, from_rate


class ExponentialGrowthDecayTests(TestCase):
    def test_the_signed_rate_uses_the_latest_total(self):
        initial = Decimal(100)
        for rate, periods, expected in [("0.20", 0, "100"), ("0.20", 5, "248.832"),
                                        ("-0.10", 5, "59.049"), ("0", 10, "100")]:
            with self.subTest(rate=rate, periods=periods):
                self.assertEqual(from_rate(initial, Decimal(rate), periods), Decimal(expected))

    def test_whole_intervals_use_the_factor_once_per_interval(self):
        for factor, expected in [("0.5", "12.5"), ("2", "800")]:
            with self.subTest(factor=factor):
                self.assertEqual(from_interval(Decimal(100), Decimal(factor), Decimal(12), Decimal(4)),
                                 Decimal(expected))

    def test_fractional_intervals_use_powers_and_units_cancel(self):
        for factor, expected in [("0.5", "35.36"), ("2", "282.84")]:
            with self.subTest(factor=factor):
                by_hours = from_interval(Decimal(100), Decimal(factor), Decimal(6), Decimal(4))
                by_minutes = from_interval(Decimal(100), Decimal(factor), Decimal(360), Decimal(240))
                self.assertEqual(by_hours, by_minutes)
                self.assertEqual(by_hours.quantize(Decimal("0.01")), Decimal(expected))

    def test_invalid_interval_duration_and_invalid_rate(self):
        with self.assertRaises(ValueError):
            from_interval(Decimal(100), Decimal("0.5"), Decimal(6), Decimal(0))
        with self.assertRaises(ValueError):
            from_rate(Decimal(100), Decimal("-1"), 1)
