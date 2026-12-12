from fractions import Fraction
from pathlib import Path
from subprocess import check_output
from sys import executable
from unittest import TestCase

from assets.python.numbers_ratios import apply_changes, percentage_point_change, relative_change, share


class NumbersAndRatiosTests(TestCase):
    def test_rates_use_exact_rational_arithmetic(self):
        old = share(8, 100)
        new = share(10, 100)
        self.assertEqual(percentage_point_change(old, new), 2)
        self.assertEqual(relative_change(old, new), Fraction(1, 4))
        old = share(5, 100)
        self.assertEqual(percentage_point_change(old, new), 5)
        self.assertEqual(relative_change(old, new), 1)

    def test_compound_rates_update_the_baseline(self):
        self.assertEqual(apply_changes(Fraction(100), Fraction(1, 5), Fraction(-1, 5)), 96)
        self.assertEqual(apply_changes(Fraction(100), Fraction(1, 5), Fraction(-1, 6)), 100)

    def test_invalid_denominators(self):
        for pair in [(1, 0), (-1, 2), (3, 2), (0, -2)]:
            with self.assertRaises(ValueError):
                share(*pair)
        for value in [0, -5]:
            with self.assertRaises(ValueError):
                relative_change(Fraction(value), Fraction(10))

    def test_downloaded_script_produces_the_documented_output(self):
        script = Path(__file__).resolve().parents[1] / "assets/python/numbers_ratios.py"
        self.assertEqual(
            check_output([executable, str(script)], encoding="utf-8").splitlines(),
            [
                "Conversion change: 2 pp",
                "Relative change: 25%",
                "100 after +20% and −20%: 96",
                "Overall change: -4%",
            ],
        )
