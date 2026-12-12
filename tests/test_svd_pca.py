import unittest

from assets.python.svd_pca import pca


class PCATests(unittest.TestCase):
    def test_variance_and_reconstruction(self):
        rows = ((-2, -2), (2, 2), (-1, 1), (1, -1))
        mean, singular, explained, error = pca(rows, 1)
        self.assertEqual(mean, (0, 0))
        self.assertAlmostEqual(singular[0], 4)
        self.assertAlmostEqual(singular[1], 2)
        self.assertAlmostEqual(explained, 0.8)
        self.assertAlmostEqual(error, 4)
        self.assertAlmostEqual(pca(rows, 0)[3], 20)
        self.assertAlmostEqual(pca(rows, 2)[3], 0)

    def test_mean_shift_and_degenerate_cases(self):
        mean, _, explained, error = pca(((1, -2), (5, 2), (2, 1), (4, -1)), 1)
        self.assertEqual(mean, (3, 0))
        self.assertAlmostEqual(explained, 0.8)
        self.assertAlmostEqual(error, 4)
        self.assertIsNone(pca(((1, 1), (1, 1)), 1)[2])
        self.assertAlmostEqual(pca(((0, 1), (0, -1), (1, 0), (-1, 0)), 1)[2], 0.5)
