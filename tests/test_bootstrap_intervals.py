import unittest
from statistics import mean

from assets.python.bootstrap_intervals import percentile_interval, resampled_estimates


class BootstrapIntervalTests(unittest.TestCase):
    def test_percentile_interpolation_and_constant_statistic(self):
        lower, upper = percentile_interval([4, 5, 6, 7, 8], 0.8)
        self.assertAlmostEqual(lower, 4.4)
        self.assertAlmostEqual(upper, 7.6)
        self.assertEqual(percentile_interval(resampled_estimates([12, 12], mean, 10, 1), 0.95), (12, 12))

    def test_larger_repetition_count_does_not_redraw_prefix(self):
        sample = [40, 60, 80, 100]
        self.assertEqual(resampled_estimates(sample, mean, 5, 315), resampled_estimates(sample, mean, 100, 315)[:5])
        with self.assertRaises(ValueError):
            resampled_estimates([], mean, 10, 1)

    def test_whole_user_interval_is_wider_for_the_cluster_example(self):
        groups = [[40, 42, 38, 40], [58, 60, 62, 60], [78, 80, 82, 80], [98, 100, 102, 100]]
        requests = [value for group in groups for value in group]
        lower, upper = percentile_interval(resampled_estimates(requests, mean, 2000, 315), 0.95)
        self.assertEqual(round(lower, 2), 59.25)
        self.assertEqual(round(upper, 2), 80.88)
        self.assertEqual(percentile_interval(resampled_estimates([mean(group) for group in groups], mean, 2000, 315), 0.95), (50, 90))
