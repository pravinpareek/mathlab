import unittest
from decimal import Decimal

from assets.python.local_limits import probes, square_window


class LimitTests(unittest.TestCase):
    def test_probes(self):
        self.assertEqual(probes("hole", "0.001"), (Decimal("3.999"), Decimal("4.001")))
        self.assertEqual(probes("jump", "0.01"), (Decimal("2.99"), Decimal("5.01")))
        with self.assertRaises(ValueError):
            probes("hole", "0")

    def test_window(self):
        self.assertFalse(square_window("0.25", "0.5"))
        self.assertTrue(square_window("0.1", "0.5"))
        self.assertTrue(square_window("0.25", "1.0625"))
