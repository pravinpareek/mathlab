import unittest

from assets.python.difference_quotients import difference_quotient


class DifferenceQuotientTests(unittest.TestCase):
    def test_square_rates(self):
        self.assertAlmostEqual(difference_quotient(lambda x: x**2, 2, 0.1), 4.1)
        self.assertAlmostEqual(difference_quotient(lambda x: x**2, 2, -0.1), 3.9)
        self.assertIsNone(difference_quotient(lambda x: x**2, 2, 0))

    def test_corner_rates(self):
        self.assertEqual(difference_quotient(abs, 0, -0.1), -1)
        self.assertEqual(difference_quotient(abs, 0, 0.1), 1)
