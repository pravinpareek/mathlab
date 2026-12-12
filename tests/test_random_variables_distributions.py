import unittest
from fractions import Fraction

from assets.python.random_variables_distributions import heads_distribution, probability_of


class RandomVariableTests(unittest.TestCase):
    def test_fair_and_biased_tosses(self):
        self.assertEqual(heads_distribution(Fraction(1, 2)), {0: Fraction(1, 4), 1: Fraction(1, 2), 2: Fraction(1, 4)})
        biased = heads_distribution(Fraction(3, 4))
        self.assertEqual(biased[1], Fraction(3, 8))
        self.assertEqual(probability_of(biased, lambda x: x > 0), Fraction(15, 16))
        self.assertEqual(sum(biased.values()), 1)

    def test_boundary_cases(self):
        self.assertEqual(heads_distribution(Fraction(0))[0], 1)
        self.assertEqual(heads_distribution(Fraction(1))[2], 1)
        with self.assertRaises(ValueError):
            heads_distribution(Fraction(3, 2))

    def test_strict_tail_and_cdf_sum_to_one(self):
        tickets = {value: Fraction(weight, 100) for value, weight in enumerate([44, 26, 14, 10, 6])}
        strict = probability_of(tickets, lambda x: x > 2)
        inclusive = probability_of(tickets, lambda x: x >= 2)
        cumulative = probability_of(tickets, lambda x: x <= 2)
        self.assertEqual(inclusive - strict, tickets[2])
        self.assertEqual(strict + cumulative, 1)
