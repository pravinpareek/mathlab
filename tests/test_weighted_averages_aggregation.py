from fractions import Fraction
from unittest import TestCase

from assets.python.weighted_averages_aggregation import pool_counts, weighted_mean


class WeightedAggregationTests(TestCase):
    def test_pool_and_weighted_group_means_agree_exactly(self):
        counts = [(80, 100), (180, 300)]
        self.assertEqual(pool_counts(counts), (260, 400, Fraction(13, 20)))
        self.assertEqual(weighted_mean([(Fraction(s, n), n) for s, n in counts]), Fraction(13, 20))
        self.assertEqual(weighted_mean([(Fraction(s, n), 1) for s, n in counts]), Fraction(7, 10))

    def test_empty_exposures_and_weights_have_no_rate(self):
        self.assertEqual(pool_counts([(0, 0), (0, 0)]), (0, 0, None))
        self.assertEqual(pool_counts([(0, 0), (0, 10)]), (0, 10, Fraction(0)))
        self.assertEqual(pool_counts([(0, 0), (8, 10)]), (8, 10, Fraction(4, 5)))
        self.assertIsNone(weighted_mean([(Fraction(2), 0)]))

    def test_observed_and_common_mixes_reverse_the_ranking(self):
        self.assertEqual(pool_counts([(18, 20), (32, 80)])[2], Fraction(1, 2))
        self.assertEqual(pool_counts([(64, 80), (6, 20)])[2], Fraction(7, 10))
        method_a = weighted_mean([(Fraction(9, 10), 50), (Fraction(2, 5), 50)])
        method_b = weighted_mean([(Fraction(4, 5), 50), (Fraction(3, 10), 50)])
        self.assertEqual(method_a, Fraction(13, 20))
        self.assertEqual(method_b, Fraction(11, 20))

    def test_invalid_weights_and_counts_are_rejected(self):
        with self.assertRaises(ValueError):
            weighted_mean([(Fraction(1), -1)])
        with self.assertRaises(ValueError):
            pool_counts([(2, 1)])
