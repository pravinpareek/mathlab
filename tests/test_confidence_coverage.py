import unittest

from assets.python.confidence_coverage import expected_coverage, mean_interval, simulated_coverage


class ConfidenceCoverageTests(unittest.TestCase):
    def test_endpoints_and_precision(self):
        lower, upper = mean_interval(104, 12, 36, 0.95)
        self.assertEqual(round(lower, 2), 100.08)
        self.assertEqual(round(upper, 2), 107.92)
        better = mean_interval(104, 12, 144, 0.95)
        self.assertAlmostEqual(better[1] - better[0], (upper - lower) / 2)
        with self.assertRaises(ValueError):
            mean_interval(104, 12, 36, 1.0)

    def test_coverage_depends_on_bias(self):
        self.assertAlmostEqual(expected_coverage(0, 2, 0.95), 0.95)
        self.assertAlmostEqual(expected_coverage(4, 2, 0.95), 0.484, places=3)
        self.assertAlmostEqual(simulated_coverage(1000, 19), 0.95, delta=0.02)
        self.assertLess(simulated_coverage(1000, 19, bias=4), 0.55)
