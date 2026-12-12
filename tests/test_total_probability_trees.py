import unittest
from fractions import Fraction

from assets.python.total_probability_trees import delivered_by_end, total_probability


class TotalProbabilityTests(unittest.TestCase):
    def test_branch_weighted_probability(self):
        branches = [(Fraction(3, 4), Fraction(1, 10)), (Fraction(1, 4), Fraction(2, 5))]
        self.assertEqual(total_probability(branches), Fraction(7, 40))
        complements = [(share, 1 - rate) for share, rate in branches]
        self.assertEqual(total_probability(branches) + total_probability(complements), 1)
        self.assertEqual(total_probability([(Fraction(1), Fraction(2, 3)), (Fraction(0), Fraction(1))]), Fraction(2, 3))

    def test_retry_probability_and_complement(self):
        self.assertEqual(delivered_by_end(Fraction(7, 10), Fraction(1, 2)), Fraction(17, 20))
        challenged = delivered_by_end(Fraction(4, 5), Fraction(1, 2))
        self.assertEqual(challenged, Fraction(9, 10))
        self.assertEqual(1 - challenged, Fraction(1, 10))

    def test_invalid_partitions_and_edge_rates(self):
        with self.assertRaises(ValueError):
            total_probability([(Fraction(1, 2), Fraction(1))])
        with self.assertRaises(ValueError):
            total_probability([(Fraction(1), Fraction(3, 2))])
        with self.assertRaises(ValueError):
            delivered_by_end(Fraction(1, 2), Fraction(-1, 2))
