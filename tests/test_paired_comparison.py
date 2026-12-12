import unittest

from assets.python.paired_comparison import CUSTOMERS, DIFFERENCES, customer_mean, interval


class PairedComparisonTest(unittest.TestCase):
    def test_percentile_endpoints(self):
        lower, upper = interval(DIFFERENCES)
        self.assertAlmostEqual(lower, -11 / 12)
        self.assertAlmostEqual(upper, 13 / 12)
        self.assertEqual(interval([.5, .5, .5]), (.5, .5))

    def test_whole_cluster_and_row_intervals(self):
        tickets = [value for group in CUSTOMERS for value in group]
        lower, upper = interval(CUSTOMERS, customer_mean)
        self.assertAlmostEqual(lower, -.5)
        self.assertAlmostEqual(upper, 2)
        self.assertGreater(upper - lower, interval(tickets)[1] - interval(tickets)[0])
