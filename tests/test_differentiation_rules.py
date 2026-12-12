import unittest

from assets.python.differentiation_rules import product_rate, quotient_rate, square_chain_rate


class DifferentiationRuleTests(unittest.TestCase):
    def test_product_and_quotient(self):
        self.assertEqual(product_rate(2, 1, 2, 2), 6)
        self.assertEqual(quotient_rate(2, 1, 2, 2), -0.5)
        self.assertIsNone(quotient_rate(1, 2, 0, 1))

    def test_chain(self):
        self.assertEqual(square_chain_rate(1, 3), 30)
        self.assertEqual(square_chain_rate(1, -1), -2)
        self.assertEqual(square_chain_rate(1, -2), 0)
