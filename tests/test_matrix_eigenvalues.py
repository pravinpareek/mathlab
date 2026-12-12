import unittest

from assets.python.matrix_eigenvalues import real_eigenvalues, repeat


class EigenvalueTests(unittest.TestCase):
    def test_real_eigenvalues(self):
        self.assertEqual(real_eigenvalues(((2, 1), (1, 2))), (3, 1))
        self.assertEqual(real_eigenvalues(((2, 0), (0, 0))), (2, 0))
        self.assertEqual(real_eigenvalues(((0, -1), (1, 0))), ())

    def test_repeated_steps(self):
        matrix = ((0.75, 0.25), (0.25, 0.75))
        self.assertEqual(repeat(matrix, (4, 2), 3), (3.125, 2.875))
        self.assertEqual(repeat(matrix, (1, -1), 3), (0.125, -0.125))
