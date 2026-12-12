import unittest
from math import exp, log

from assets.python.stationarity import differences, log_changes


class StationarityTransformTests(unittest.TestCase):
    def test_differences(self):
        self.assertEqual(differences([20, 22, 24, 26]), [2, 2, 2])
        self.assertEqual(differences([1, 2, 3] * 3, 3), [0] * 6)
        self.assertEqual(differences([40, 40, 60, 60]), [0, 20, 0])

    def test_log_change_domain_and_reconstruction(self):
        self.assertEqual(log_changes([20, 0, 25]), [None, None])
        for rate in log_changes([100, 125, 156.25]):
            self.assertAlmostEqual(rate, log(1.25))
        self.assertAlmostEqual(100 * exp(sum(log_changes([100, 110, 132]))), 132)
