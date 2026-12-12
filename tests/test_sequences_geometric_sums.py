from fractions import Fraction
from unittest import TestCase

from assets.python.sequences_geometric_sums import geometric_limit, geometric_sum, geometric_terms


class GeometricSumsTests(TestCase):
    def test_formula_matches_a_loop_for_finite_cases(self):
        first = Fraction(4)
        for ratio in (Fraction("-1.25"), Fraction(-1), Fraction("-0.5"), Fraction(0),
                      Fraction("0.5"), Fraction(1), Fraction("1.25"), Fraction(3)):
            for count in (0, 1, 4, 5, 6, 12):
                with self.subTest(ratio=ratio, count=count):
                    self.assertEqual(geometric_sum(first, ratio, count),
                                     sum(geometric_terms(first, ratio, count)))

    def test_alternating_partial_sums_approach_from_both_sides(self):
        first, ratio = Fraction(1), Fraction(-1, 2)
        limit = geometric_limit(first, ratio)
        self.assertEqual(limit, Fraction(2, 3))
        self.assertEqual(limit - geometric_sum(first, ratio, 3), Fraction(-1, 12))
        self.assertEqual(limit - geometric_sum(first, ratio, 4), Fraction(1, 24))

    def test_divergence_and_the_zero_sequence(self):
        for ratio in (Fraction(-1), Fraction(1), Fraction("1.25")):
            with self.subTest(ratio=ratio):
                self.assertIsNone(geometric_limit(Fraction(1), ratio))
                self.assertEqual(geometric_limit(Fraction(0), ratio), 0)

    def test_negative_term_counts_are_invalid(self):
        for calculate in (geometric_terms, geometric_sum):
            with self.assertRaises(ValueError):
                calculate(Fraction(1), Fraction(1, 2), -1)
