import unittest

from assets.python.sparse_matrices import encode_csr, multiply_csr, storage


class SparseMatrixTests(unittest.TestCase):
    def test_rows_and_products(self):
        encoded = encode_csr(((0, 5, 0), (0, 0, 0), (-2, 0, 4)))
        self.assertEqual(encoded, ((5, -2, 4), (1, 0, 2), (0, 1, 1, 3)))
        self.assertEqual(multiply_csr(*encoded, (2, 3, 5)), (15, 0, 16))
        self.assertEqual(encode_csr(((0, 0),))[2], (0, 0))

    def test_storage_overhead(self):
        self.assertEqual(storage(4, 5, 7), (80, 76))
        self.assertEqual(storage(4, 5, 8), (80, 84))
