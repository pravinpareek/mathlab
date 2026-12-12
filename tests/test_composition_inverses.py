from fractions import Fraction
from unittest import TestCase

from assets.python.composition_inverses import apply_steps, undo_steps


class CompositionInverseTests(TestCase):
    def test_order_changes_price_and_inverse_restores_start(self):
        discount = (Fraction(3, 4), Fraction(0))
        fee = (Fraction(1), Fraction(20))
        for stages, expected in [((discount, fee), 95), ((fee, discount), 90)]:
            with self.subTest(stages=stages):
                self.assertEqual(apply_steps(Fraction(100), stages), expected)
                self.assertEqual(undo_steps(Fraction(expected), stages), 100)

    def test_modified_fee_preserves_exact_fractional_output(self):
        discount = (Fraction(3, 4), Fraction(0))
        fee = (Fraction(1), Fraction(30))
        self.assertEqual(apply_steps(Fraction(100), (fee, discount)), Fraction("97.50"))
        self.assertEqual(undo_steps(Fraction(105), (discount, fee)), 100)

    def test_zero_multiplier_cannot_be_inverted(self):
        discount = (Fraction(0), Fraction(0))
        fee = (Fraction(1), Fraction(20))
        self.assertEqual(apply_steps(Fraction(5), (discount, fee)), 20)
        with self.assertRaises(ValueError):
            undo_steps(Fraction(20), (discount, fee))
