import unittest
from statistics import mean

from assets.python.quantile_forecast import optimum, pinball


class QuantileForecastTests(unittest.TestCase):
    def test_asymmetric_weights(self):
        self.assertEqual(pinball(10, 5, 0.8), 4)
        self.assertEqual(pinball(5, 9, 0.75), 1)
        self.assertEqual(pinball(9, 9, 0.8), 0)

    def test_discrete_tied_optima(self):
        demand = [2, 4, 4, 6, 9]
        self.assertEqual(optimum(demand, 0.5), (4, 4))
        self.assertEqual(optimum(demand, 0.6), (4, 6))
        self.assertEqual(optimum(demand, 0.8), (6, 9))
        for order in (4, 5, 6):
            self.assertAlmostEqual(mean(pinball(value, order, 0.6) for value in demand), 1)
