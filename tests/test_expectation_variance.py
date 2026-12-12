import unittest
from fractions import Fraction

from assets.python.expectation_variance import moments


class MomentTests(unittest.TestCase):
    def test_payoff_and_affine_transformation(self):
        payoffs = [(-20, 3), (40, 1)]
        self.assertEqual(moments(payoffs), (Fraction(-5), Fraction(675)))
        self.assertEqual(moments([(value + 10, weight) for value, weight in payoffs]), (Fraction(5), Fraction(675)))
        self.assertEqual(moments([(-2 * value + 10, weight) for value, weight in payoffs]), (Fraction(20), Fraction(2700)))

    def test_exact_small_spreads_and_constant_values(self):
        self.assertEqual(moments([(10**18 - 1, 1), (10**18 + 1, 1)]), (Fraction(10**18), Fraction(1)))
        self.assertEqual(moments([(20, 1), (35, 0)]), (Fraction(20), Fraction(0)))
        self.assertEqual(moments([(0, 6), (2, 3), (8, 1)]), (Fraction(7, 5), Fraction(141, 25)))

    def test_invalid_weights(self):
        for outcomes in [[], [(1, 0)], [(1, -1)], [(1, 0.5)]]:
            with self.assertRaises(ValueError):
                moments(outcomes)
