from math import inf, nan
from unittest import TestCase

from assets.python.logarithms_log_scales import log_distance, logarithm


class LogarithmTests(TestCase):
    def test_inverse_recovers_the_exponent_for_increasing_and_decreasing_bases(self):
        for base in (0.5, 2, 3, 10):
            for exponent in (-3, -0.5, 0, 1.5, 4):
                with self.subTest(base=base, exponent=exponent):
                    self.assertAlmostEqual(logarithm(base ** exponent, base), exponent)

    def test_invalid_values_and_bases_raise_value_error(self):
        for value in (0, -1, inf, nan):
            with self.assertRaises(ValueError):
                logarithm(value, 2)
        for base in (0, 1, -2, inf, nan):
            with self.assertRaises(ValueError):
                logarithm(1, base)

    def test_log_distance_depends_on_the_ratio(self):
        self.assertEqual(log_distance(10, 100, 10), 1)
        self.assertEqual(log_distance(100, 1000, 10), 1)
        self.assertEqual(log_distance(1000, 100, 10), -1)
        self.assertAlmostEqual(log_distance(0.2, 20, 10), log_distance(0.0002, 0.02, 10))

    def test_dividing_the_target_by_the_start_gives_the_crossing_time(self):
        for start, target, factor, expected in ((100, 500, 2, 2.32), (100, 250, 2, 1.32),
                                                 (1000, 1500, 1.08, 5.27), (1000, 250, 0.5, 2)):
            with self.subTest(target=target, factor=factor):
                periods = log_distance(start, target, factor)
                self.assertAlmostEqual(start * factor ** periods, target)
                self.assertEqual(round(periods, 2), expected)
