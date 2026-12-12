import unittest

from assets.python.prediction_intervals import radius, score


class PredictionIntervalTests(unittest.TestCase):
    def test_calibration_order_statistic(self):
        self.assertEqual(radius([1, -2, 2, 3, -6], 0.8), 3)
        self.assertEqual(radius([-4, 4, 6], 0.5), 4)
        self.assertEqual(radius([-4, 4, 6], 1), 6)

    def test_closed_intervals_and_average_width(self):
        self.assertEqual(score([(2, 8, 2), (6, 10, 10), (2, 8, 1), (6, 10, 11)]), (2, 4, 5))
        self.assertEqual(score([(3, 3, 3)]), (1, 1, 0))
