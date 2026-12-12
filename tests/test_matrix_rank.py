import unittest

from assets.python.matrix_rank import pivot_columns


class MatrixRankTests(unittest.TestCase):
    def test_rectangular_and_dependent_columns(self):
        self.assertEqual(pivot_columns(((1, 0, 1), (0, 1, 1), (1, 1, 2))), (0, 1))
        self.assertEqual(pivot_columns(((1, 0), (0, 1), (1, 1))), (0, 1))
        self.assertEqual(pivot_columns(((1, 2, 0), (0, 0, 1))), (0, 2))

    def test_zero_and_row_swaps(self):
        self.assertEqual(pivot_columns(((0, 0), (0, 0))), ())
        self.assertEqual(pivot_columns(((0, 1), (1, 0))), (0, 1))
        self.assertEqual(pivot_columns(((1, 0, 0), (0, 1, 0), (1, 1, 1))), (0, 1, 2))
