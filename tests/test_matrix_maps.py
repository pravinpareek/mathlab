import unittest

from assets.python.matrix_maps import apply_matrix


class MatrixMapTests(unittest.TestCase):
    def test_basis_inputs_and_shapes(self):
        matrix = ((2, -1), (3, 4), (0, 1))
        self.assertEqual(apply_matrix(matrix, (1, 0)), (2, 3, 0))
        self.assertEqual(apply_matrix(matrix, (0, 1)), (-1, 4, 1))
        self.assertEqual(apply_matrix(matrix, (2, -1)), (5, 2, -1))
        self.assertEqual(apply_matrix(matrix, (0, 0)), (0, 0, 0))

    def test_bad_dimensions_and_coordinates(self):
        for matrix, vector in [(((1, 2),), (1,)), (((1,), (2, 3)), (1,)), (((float("inf"),),), (1,))]:
            with self.subTest(matrix=matrix, vector=vector), self.assertRaises(ValueError):
                apply_matrix(matrix, vector)
