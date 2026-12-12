from decimal import Decimal
from unittest import TestCase

from assets.python.linear_piecewise import flat_price, graduated_price, volume_price


class LinearPiecewiseTests(TestCase):
    def test_graduated_price_keeps_first_tier_charges(self):
        threshold = Decimal("10")
        for usage, price in [("9", "70"), ("10", "75"), ("10.01", "75.02"), ("11", "77")]:
            with self.subTest(usage=usage):
                self.assertEqual(graduated_price(Decimal(usage), threshold), Decimal(price))

    def test_all_units_price_reprices_all_usage_only_above_threshold(self):
        threshold = Decimal("10")
        for usage, price in [("9.99", "74.95"), ("10", "75"), ("10.01", "45.02"), ("11", "47")]:
            with self.subTest(usage=usage):
                self.assertEqual(volume_price(Decimal(usage), threshold), Decimal(price))

    def test_moving_threshold_moves_crossover(self):
        for threshold, usage, total in [(10, 20, 95), (12, 23, 107)]:
            with self.subTest(threshold=threshold):
                self.assertEqual(flat_price(Decimal(usage)), total)
                self.assertEqual(graduated_price(Decimal(usage), Decimal(threshold)), total)

    def test_negative_usage_and_threshold_are_outside_the_tier_rules(self):
        for price in (graduated_price, volume_price):
            with self.assertRaises(ValueError):
                price(Decimal("-1"), Decimal("10"))
            with self.assertRaises(ValueError):
                price(Decimal("10"), Decimal("-1"))
