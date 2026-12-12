import unittest

from assets.python.ar_one import fit_lag_one, forecast


class AR1Tests(unittest.TestCase):
    def test_forecasts_by_coefficient(self):
        self.assertEqual([forecast(14, 10, 0.5, h) for h in (1, 2, 3)], [12, 11, 10.5])
        self.assertEqual([forecast(14, 10, -0.5, h) for h in (1, 2, 3)], [8, 11, 9.5])
        self.assertEqual(forecast(14, 10, 1, 20), 14)
        self.assertAlmostEqual(forecast(14, 10, 1.2, 2), 15.76)

    def test_lag_fitting(self):
        self.assertEqual(fit_lag_one([18, 14, 12, 11, 10.5]), (5, 0.5))
        self.assertIsNone(fit_lag_one([5, 5, 5, 5]))
        self.assertIsNone(fit_lag_one([1, 2]))
