import unittest

from assets.python.naive_forecasts import scores, source


class NaiveForecastTests(unittest.TestCase):
    def test_latest_released_matching_phase(self):
        history = [(1, 13), (2, 20), (4, 19), (6, 27), (7, 16)]
        self.assertEqual(source(history, 10), (7, 16))
        self.assertEqual(source(history, 14, 4), (6, 27))
        self.assertEqual(source(history, 12, 4), (4, 19))
        self.assertIsNone(source(history[:2], 7, 4))

    def test_score_direction_and_sizes(self):
        self.assertEqual(scores([2, 2, 2, 2], 3, 1), (2, 2, 6))
        self.assertEqual(scores([0, 0, 0, 6], 3, 1), (1.5, 3, 4.5))
        self.assertEqual(scores([0, 0, 0, -6], 3, 1), (1.5, 3, 1.5))
