import unittest

from assets.python.matrix_composition import apply_matrix, multiply


class MatrixCompositionTests(unittest.TestCase):
    def test_two_orders(self):
        a, b, v = ((1, 1), (0, 1)), ((0, -1), (1, 0)), (2, 1)
        self.assertEqual(apply_matrix(multiply(b, a), v), apply_matrix(b, apply_matrix(a, v)))
        self.assertEqual(apply_matrix(multiply(b, a), v), (-1, 3))
        self.assertEqual(apply_matrix(multiply(a, b), v), (1, 2))

    def test_shapes_and_grouping(self):
        a, b, c = ((1, 0), (0, 1), (1, 1)), ((1, 2, -1),), ((2,), (-3,))
        self.assertEqual(multiply(b, a), ((0, 1),))
        self.assertEqual(multiply(multiply(c, b), a), multiply(c, multiply(b, a)))
        with self.assertRaises(ValueError):
            multiply(a, b)
