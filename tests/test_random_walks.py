import unittest

from assets.python.random_walks import ar_forecast_variance, impulse_response, moments


class RandomWalkTests(unittest.TestCase):
    def test_accumulating_variances(self):
        self.assertEqual(moments(10, 1, 2, 9), (19, 36))
        self.assertEqual(moments(10, -1, 2, 9), (1, 36))
        self.assertEqual(ar_forecast_variance(1, 2, 9), 36)
        self.assertEqual(ar_forecast_variance(0.5, 2, 3), 5.25)

    def test_single_impulse(self):
        self.assertEqual(impulse_response(6, 1, 12), 6)
        self.assertEqual(impulse_response(6, 0.5, 2), 1.5)
        self.assertEqual(impulse_response(6, -0.5, 1), -3)
