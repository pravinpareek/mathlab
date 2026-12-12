import unittest
from fractions import Fraction

from assets.python.randomization_ab_tests import exact_p_value, rate_difference


class RandomizationTests(unittest.TestCase):
    def setUp(self):
        self.outcomes = [0, 1, 0, 1, 1, 0, 1, 0]

    def test_extreme_allocation(self):
        treatment = (1, 3, 4, 6)
        self.assertEqual(rate_difference(self.outcomes, treatment), 1)
        self.assertEqual(exact_p_value(self.outcomes, treatment, False), (70, Fraction(1, 70)))
        self.assertEqual(exact_p_value(self.outcomes, treatment, True), (70, Fraction(1, 35)))

    def test_zero_contrast_includes_every_allocation(self):
        treatment = (0, 1, 2, 3)
        self.assertEqual(rate_difference(self.outcomes, treatment), 0)
        self.assertEqual(exact_p_value(self.outcomes, treatment, True), (70, Fraction(1)))
        with self.assertRaises(ValueError):
            exact_p_value(self.outcomes, (1, 1, 2, 3), True)
