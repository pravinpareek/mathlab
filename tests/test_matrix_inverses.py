import unittest

from assets.python.matrix_inverses import apply, determinant, diagonal_condition, inverse


class MatrixInverseTests(unittest.TestCase):
    def test_area_and_recovery(self):
        self.assertEqual(determinant(((2, 3), (1, 1))), -1)
        self.assertIsNone(inverse(((1, 2), (2, 4))))
        recovered = apply(inverse(((2, 1), (1, 2))), (7, 8))
        self.assertAlmostEqual(recovered[0], 2)
        self.assertAlmostEqual(recovered[1], 3)

    def test_determinant_and_condition_number_are_distinct(self):
        self.assertAlmostEqual(determinant(((1, 0), (0, 0.01))), determinant(((0.1, 0), (0, 0.1))))
        self.assertEqual(diagonal_condition(1, 0.01), 100)
        self.assertEqual(diagonal_condition(0.1, 0.1), 1)
        self.assertEqual(diagonal_condition(0, 0), float("inf"))
