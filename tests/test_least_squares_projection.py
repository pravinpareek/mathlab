import unittest

from assets.python.least_squares_projection import fit_line


class LeastSquaresTests(unittest.TestCase):
    def test_normal_equations(self):
        self.assertEqual(fit_line((0, 1, 2), (1, 3, 2)), ((1.5, 0.5), (-0.5, 1, -0.5), (0, 0), 1.5))

    def test_exact_and_degenerate_data(self):
        self.assertEqual(fit_line((0, 1, 2), (1, 2, 3))[3], 0)
        with self.assertRaises(ValueError):
            fit_line((2, 2), (1, 2))
