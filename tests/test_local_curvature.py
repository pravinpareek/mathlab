import unittest
from math import sqrt

from assets.python.local_curvature import quadratic_form


class LocalCurvatureTests(unittest.TestCase):
    def test_curvatures(self):
        h = ((0, 2), (2, 0))
        c = 1 / sqrt(2)
        self.assertEqual(quadratic_form(h, (1, 0)), 0)
        self.assertAlmostEqual(quadratic_form(h, (c, c)), 2)
        self.assertAlmostEqual(quadratic_form(h, (c, -c)), -2)

    def test_flat_direction(self):
        self.assertEqual(quadratic_form(((2, 0), (0, 0)), (0, 1)), 0)
        with self.assertRaises(ValueError):
            quadratic_form(((2, 0), (0, 0)), (1,))
