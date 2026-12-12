import unittest

from assets.python.cross_entropy import cross_entropy, divergence


class CodingCostsTest(unittest.TestCase):
    def test_comparison_and_unit(self):
        p, q = [0.75, 0.25], [0.5, 0.5]
        self.assertEqual(cross_entropy(p, q), 1)
        self.assertAlmostEqual(divergence(p, q), 0.18872187554086717)
        self.assertAlmostEqual(divergence(q, p), 0.20751874963942185)
        self.assertAlmostEqual(divergence(p, p[::-1]), 0.792481250360578)

    def test_directional_support(self):
        self.assertEqual(divergence([1, 0], [0.5, 0.5]), 1)
        self.assertEqual(divergence([0.5, 0.5], [1, 0]), float("inf"))
        self.assertEqual(divergence([1, 0], [1, 0]), 0)
