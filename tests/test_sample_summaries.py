import unittest
from fractions import Fraction

from assets.python.sample_summaries import outlier_fences, quantile


class SampleSummaryTests(unittest.TestCase):
    def test_interpolation_preserves_the_original_sample(self):
        sample = [14, 2, 6, 10]
        self.assertEqual(quantile(sample, Fraction(1, 2)), 8)
        self.assertEqual(quantile(sample, Fraction(0)), 2)
        self.assertEqual(quantile(sample, Fraction(1)), 14)
        self.assertEqual(sample, [14, 2, 6, 10])
        self.assertEqual(quantile([10, 20, 30, 70], Fraction(3, 4)), 40)

    def test_fences_and_zero_iqr(self):
        self.assertEqual(outlier_fences([60, 65, 68, 70, 74, 80, 84, 125]), (Fraction("46.625"), Fraction("101.625")))
        self.assertEqual(outlier_fences([98, 100, 100, 100, 100, 100, 100, 101]), (100, 100))
        with self.assertRaises(ValueError):
            quantile([], Fraction(1, 2))
