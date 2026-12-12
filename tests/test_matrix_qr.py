import unittest

from assets.python.matrix_qr import dot, fit, thin_qr


class QRTests(unittest.TestCase):
    def test_factor_and_orthogonality(self):
        q, r = thin_qr(((1, 0), (1, 1), (1, 2)))
        self.assertAlmostEqual(dot(q[0], q[1]), 0)
        self.assertAlmostEqual(dot(q[0], q[0]), 1)
        self.assertAlmostEqual(r[1][1] ** 2, 2)
        with self.assertRaises(ValueError):
            thin_qr(((1, 2), (1, 2)))

    def test_fit(self):
        coeffs, _, residual = fit(((1, 0), (1, 1), (1, 2)), (1, 1, 4))
        self.assertAlmostEqual(coeffs[0], 0.5)
        self.assertAlmostEqual(coeffs[1], 1.5)
        self.assertAlmostEqual(dot(residual, residual), 1.5)
