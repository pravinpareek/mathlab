from decimal import Decimal
from unittest import TestCase

from assets.python.powers_magnitude import pairwise_seconds, weight_bytes


class PowersMagnitudeTests(TestCase):
    def test_weight_storage_scales_linearly(self):
        self.assertEqual(weight_bytes(3 * 10**8, 2), 600_000_000)
        self.assertEqual(weight_bytes(12 * 10**8, 2), 2_400_000_000)

    def test_pairwise_time_scales_quadratically(self):
        rate = Decimal("1e-5")
        self.assertEqual(pairwise_seconds(1000, rate), Decimal(10))
        self.assertEqual(pairwise_seconds(4000, rate), Decimal(160))
        self.assertEqual(pairwise_seconds(10_000, rate), Decimal(1000))
        self.assertEqual(pairwise_seconds(1500, rate), Decimal("22.5"))
