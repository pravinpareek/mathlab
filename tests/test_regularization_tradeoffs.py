import unittest

from assets.python.regularization_tradeoffs import scaled_ridge, soft_threshold


class RegularizationTradeOffTests(unittest.TestCase):
    def test_threshold_and_sign(self):
        self.assertEqual(soft_threshold(-5, 2), -3)
        self.assertEqual(soft_threshold(-2, 2), 0)
        self.assertEqual(soft_threshold(4, 0), 4)

    def test_scale_adjustment(self):
        self.assertEqual(scaled_ridge(4, 2, 1), (1.6, 3.2))
        for scale in (0.25, 0.5, 1, 2, 4):
            self.assertEqual(scaled_ridge(4, scale, 1, True), (2 / scale, 2))
