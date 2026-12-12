import unittest

from assets.python.sampling_law_large_numbers import error_bound, mixed_rate, running_proportions


class SamplingTests(unittest.TestCase):
    def test_running_checkpoints_use_the_same_sequence(self):
        long = running_proportions(1000, 0.6, 13)
        self.assertEqual(running_proportions(25, 0.6, 13), long[:25])
        self.assertEqual(long[24], 0.52)
        self.assertEqual(long[-1], 0.623)

    def test_recruitment_bias_and_variability(self):
        self.assertAlmostEqual(mixed_rate(0.5, 0.8, 0.4), 0.60)
        self.assertAlmostEqual(mixed_rate(0.9, 0.8, 0.4), 0.76)
        self.assertAlmostEqual(mixed_rate(0.25, 0.8, 0.4), 0.50)
        self.assertAlmostEqual(error_bound(0.24, 1000, 0.1), 0.024)
        self.assertEqual(error_bound(0.24, 1, 0.1), 1)
        with self.assertRaises(ValueError):
            error_bound(0.24, 1, 0)
