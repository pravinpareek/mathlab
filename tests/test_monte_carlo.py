import unittest
from math import sqrt
from statistics import mean

from assets.python.monte_carlo import cost, failure_count, mean_and_error


class MonteCarloTests(unittest.TestCase):
    def test_trial_indicator_counts_each_workflow_once(self):
        draws = iter([0.04, 0.01, 0.4, 0.6, 0.3, 0.09])
        self.assertEqual(failure_count(2, 3, 0.05, lambda: next(draws)), 1)
        self.assertEqual(list(draws), [])

    def test_cost_average_and_sample_standard_error(self):
        self.assertEqual(mean(cost(demand, 100) for demand in (80, 100, 100, 160)), 50)
        self.assertEqual(cost(110, 100), 30)
        estimate, error = mean_and_error([2, 4, 6, 8])
        self.assertEqual(estimate, 5)
        self.assertAlmostEqual(error, sqrt(20 / 3) / 2)
