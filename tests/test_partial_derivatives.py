import unittest

from assets.python.partial_derivatives import moves, partials, secants


class PartialDerivativeTests(unittest.TestCase):
    def test_rates_and_secants(self):
        self.assertEqual(partials(1, 2), (4, 9))
        x_rate, y_rate = secants(1, 2, 0.1)
        self.assertAlmostEqual(x_rate, 4.1)
        self.assertAlmostEqual(y_rate, 9.2)
        with self.assertRaises(ValueError):
            secants(1, 2, 0)

    def test_joint_move(self):
        self.assertEqual(moves(1, 1, 0.5, 0.5), (1.75, 3, 5, 0.25))
        self.assertEqual(moves(1, 1, 0.5, -0.5)[3], -0.25)
