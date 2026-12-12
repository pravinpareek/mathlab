import unittest
from statistics import mean, stdev

from assets.python.central_limit_standard_error import standard_error, two_point_means


class SamplingMeanTests(unittest.TestCase):
    def test_exact_standard_errors(self):
        self.assertEqual(standard_error(3, 64), 0.375)
        self.assertEqual(standard_error(3, 256), 0.1875)
        with self.assertRaises(ValueError):
            standard_error(3, 0)

    def test_simulated_means_approach_the_expected_spread(self):
        results = two_point_means(64, 2000, 17)
        self.assertAlmostEqual(mean(results), 2.0, delta=0.03)
        self.assertAlmostEqual(stdev(results), 0.375, delta=0.02)
        self.assertEqual(two_point_means(64, 2, 17), results[:2])
