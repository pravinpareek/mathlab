import unittest

from assets.python.ridge import centered_demo, ridge_mode


class RidgeTests(unittest.TestCase):
    def test_singular_shrinkage(self):
        self.assertEqual(ridge_mode(2, 4, 1), 1.6)
        self.assertEqual(ridge_mode(0.5, 1, 1), 0.4)
        self.assertEqual(ridge_mode(0, 1, 1), 0)
        with self.assertRaises(ValueError):
            ridge_mode(1, 1, -2)

    def test_line_fit_tradeoff(self):
        self.assertEqual(centered_demo(0, 4), (4, 0, 16))
        self.assertEqual(centered_demo(2, 4), (2, 8, 0))
        self.assertEqual(centered_demo(2, 2), (1, 2, 4))
