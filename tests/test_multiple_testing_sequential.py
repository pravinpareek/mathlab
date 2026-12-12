import unittest
from fractions import Fraction

from assets.python.multiple_testing_sequential import coin_look_risk, independent_family_risk


class MultipleTestingTests(unittest.TestCase):
    def test_independent_family_and_split(self):
        alpha = Fraction(1, 20)
        self.assertAlmostEqual(independent_family_risk(10, alpha), 0.4012630607616211)
        self.assertLess(independent_family_risk(10, alpha / 10), alpha)

    def test_repeated_path_counts(self):
        alpha = Fraction(1, 20)
        looks = (10, 20, 30, 40)
        self.assertAlmostEqual(coin_look_risk(looks, alpha, "final"), 0.0403452338759962)
        self.assertAlmostEqual(coin_look_risk(looks, alpha, "unadjusted"), 0.07427919887595635)
        self.assertAlmostEqual(coin_look_risk(looks, alpha, "bonferroni"), 0.023423888224897382)
        self.assertLess(coin_look_risk(looks, alpha, "bonferroni"), alpha)
        self.assertEqual(coin_look_risk((1,), alpha, "final"), 0)
