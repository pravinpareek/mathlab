import unittest
from fractions import Fraction

from assets.python.fundamental_calculus import integrate, local_average


class FundamentalCalculusTests(unittest.TestCase):
    def test_endpoint_arithmetic(self):
        primitive = lambda t: Fraction(t**3, 3) - t + 7
        self.assertEqual(integrate(primitive, 0, 2), Fraction(2, 3))
        self.assertEqual(integrate(primitive, 2, 0), Fraction(-2, 3))
        self.assertEqual(integrate(primitive, 2, 2), 0)
        self.assertEqual(integrate(primitive, 1, 2), Fraction(4, 3))

    def test_local_average_from_both_sides(self):
        self.assertAlmostEqual(local_average(2, 0.1), 1.05)
        self.assertAlmostEqual(local_average(2, -0.1), 0.95)
        self.assertIsNone(local_average(2, 0))
