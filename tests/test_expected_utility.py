import unittest
from math import sqrt

from assets.python.expected_utility import expected_utility, review_costs


class UtilityTest(unittest.TestCase):
    def test_asymmetric_decision(self):
        self.assertEqual(review_costs(0.2, 2, 8), (1.6, 1.6))
        review, clear = review_costs(0.3, 2, 8)
        self.assertAlmostEqual(review, 1.4)
        self.assertAlmostEqual(clear, 2.4)
        self.assertLess(review, clear)

    def test_utility_and_certainty_equivalent(self):
        self.assertEqual(expected_utility([0.5, 0.5], [16, 100], float), 58)
        self.assertEqual(expected_utility([0.5, 0.5], [16, 100], sqrt)**2, 49)
