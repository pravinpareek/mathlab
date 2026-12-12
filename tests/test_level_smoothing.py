import unittest

from assets.python.level_smoothing import exponential_levels, exponential_weights, moving_levels


class LevelSmoothingTests(unittest.TestCase):
    def test_rolling_windows_and_step(self):
        self.assertEqual(moving_levels([5, 8, 11, 14], 3), [None, None, 8, 11])
        self.assertEqual(moving_levels([10, 10, 10, 18, 18, 18], 3)[-1], 18)
        self.assertAlmostEqual(exponential_levels([10, 18, 18, 18], 0.2)[-1], 13.904)

    def test_initialized_exponential_weights(self):
        data = [12, 8, 9, 13, 14, 11]
        for alpha in (0, 0.2, 0.5, 1):
            weights = exponential_weights(len(data), alpha)
            self.assertAlmostEqual(sum(weights), 1)
            self.assertAlmostEqual(sum(value * weight for value, weight in zip(data, weights)), exponential_levels(data, alpha)[-1])
        self.assertEqual(exponential_weights(1, 1), [1])
