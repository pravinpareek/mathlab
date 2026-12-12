import unittest
from fractions import Fraction

from assets.python.vector_combinations import add, combine, scale


class VectorCombinationTests(unittest.TestCase):
    def test_addition_and_opposite(self):
        u, v = (2, 1), (-1, 2)
        self.assertEqual(add(u, v), (1, 3))
        self.assertEqual(add(v, u), add(u, v))
        self.assertEqual(add(u, scale(u, -1)), (0, 0))
        with self.assertRaises(ValueError):
            add((1, 2), (3,))

    def test_signed_weights_and_exact_blend(self):
        self.assertEqual(combine((2, 0), -1, (0, 3), 0.5), (-2, 1.5))
        self.assertEqual(combine((2, 0), Fraction(1, 4), (0, 3), Fraction(3, 4)), (Fraction(1, 2), Fraction(9, 4)))
