import unittest
from math import sqrt

from assets.python.lagrange_multipliers import budget_extrema, circle_extrema


class LagrangeMultiplierTests(unittest.TestCase):
    def test_budget_candidate_values(self):
        self.assertEqual(budget_extrema(6), [(0, 6, 0), (3, 3, 9), (6, 0, 0)])
        self.assertEqual(max(row[2] for row in budget_extrema(10)), 25)

    def test_circle_constraints_and_objective(self):
        for point, sign in zip(circle_extrema(3), (-1, 1)):
            x, y, score = point
            self.assertAlmostEqual(x*x + y*y, 9)
            self.assertAlmostEqual(score, sign * 3 * sqrt(5))
        self.assertEqual(circle_extrema(0), [(0, 0, 0)])
