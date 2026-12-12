from fractions import Fraction
from unittest import TestCase

from assets.python.functions_graphs import quote, slope


class FunctionsGraphsTests(TestCase):
    def test_seat_quotes_respect_domain(self):
        self.assertEqual(quote(Fraction(0), whole_units=True), 20)
        self.assertEqual(quote(Fraction(6), whole_units=True), 50)
        self.assertEqual(quote(Fraction(10), whole_units=True), 70)
        for invalid in [Fraction(-1), Fraction("6.5"), Fraction(12)]:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                quote(invalid, whole_units=True)

    def test_fractional_hours_use_the_same_rule(self):
        self.assertEqual(quote(Fraction("6.5"), whole_units=False), Fraction("52.50"))
        self.assertEqual(quote(Fraction("8.25"), whole_units=False), Fraction("61.25"))
        with self.assertRaises(ValueError):
            quote(Fraction(12), whole_units=False)

    def test_slope_and_distinct_inputs(self):
        point = (Fraction(6), Fraction(50))
        self.assertEqual(slope(point, (Fraction(8), Fraction(60))), 5)
        with self.assertRaises(ValueError):
            slope(point, (Fraction(6), Fraction(60)))
