from fractions import Fraction
from unittest import TestCase

from assets.python.estimation_sanity import batch_time_bounds, check_capacity


class EstimationSanityTests(TestCase):
    def test_batch_range_and_balanced_work(self):
        self.assertEqual(batch_time_bounds(120_000, 4, (8, 12), 30), (270, 390))
        self.assertEqual(
            batch_time_bounds(10, 3, (100, 200), 2),
            (Fraction(12, 5), Fraction(14, 5)),
        )

    def test_capacity_and_deadline(self):
        self.assertEqual(check_capacity(120_000, 400, 360, 30), (132_000, 330, Fraction(4000, 11)))
        self.assertEqual(check_capacity(120_000, 300, 360, 30), (99_000, 430, Fraction(4000, 11)))
        self.assertEqual(check_capacity(99_000, 300, 360, 30), (99_000, 360, 300))

    def test_invalid_assumptions(self):
        with self.assertRaises(ValueError):
            batch_time_bounds(120_000, 4, (12, 8), 30)
        with self.assertRaises(ValueError):
            check_capacity(120_000, 400, 30, 30)
