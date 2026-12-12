import unittest
from fractions import Fraction

from assets.python.linear_systems import solve


class LinearSystemTests(unittest.TestCase):
    def test_pivot_swap_and_exact_solution(self):
        self.assertEqual(solve(((0, 1), (2, 1)), (2, 8)), ("unique", (3, 2)))
        self.assertEqual(solve(((2, 1), (1, -1)), (4, 1)), ("unique", (Fraction(5, 3), Fraction(2, 3))))

    def test_free_variables_and_inconsistency(self):
        self.assertEqual(solve(((0, 1, 1),), (2,)), ("infinite", None))
        self.assertEqual(solve(((1, 1), (2, 2)), (4, 8)), ("infinite", None))
        self.assertEqual(solve(((1, 1), (2, 2)), (4, 6)), ("none", None))
        self.assertEqual(solve(((1,), (2,)), (3, 6)), ("unique", (3,)))
        with self.assertRaises(ValueError):
            solve(((1,), (1, 2)), (1, 2))
