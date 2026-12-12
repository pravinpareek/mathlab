import unittest

from assets.python.effect_sizes_power import power_at, required_sample


class PowerPlanningTests(unittest.TestCase):
    def test_smallest_sample_that_reaches_target(self):
        n = required_sample(1, 4, 0.05, 0.80)
        self.assertEqual(n, 99)
        self.assertGreaterEqual(power_at(1, 4, n, 0.05), 0.80)
        self.assertLess(power_at(1, 4, n - 1, 0.05), 0.80)
        self.assertEqual(required_sample(0.5, 4, 0.05, 0.80), 396)

    def test_zero_effect_and_invalid_plan(self):
        self.assertAlmostEqual(power_at(0, 2, 25, 0.05), 0.05)
        with self.assertRaises(ValueError):
            required_sample(0, 4, 0.05, 0.8)
