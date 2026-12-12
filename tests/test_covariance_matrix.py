import unittest

from assets.python.covariance_matrix import combination_variance, covariance


class CovarianceTests(unittest.TestCase):
    def test_centering_and_normalization(self):
        self.assertEqual(covariance(((-1, -2), (0, 0), (1, 2))), ((1, 2), (2, 4)))
        self.assertEqual(covariance(((-1, 5), (1, 3)), sample=False), ((1, -1), (-1, 1)))
        with self.assertRaises(ValueError):
            covariance(((4, 5),))

    def test_weighted_variance(self):
        self.assertEqual(combination_variance(((4, 3), (3, 9)), (0.5, 0.5)), 4.75)
        self.assertEqual(combination_variance(((1, -1), (-1, 1)), (0.5, 0.5)), 0)
