import unittest

from assets.python.directional_rates import rates


class DirectionalRateTests(unittest.TestCase):
    def test_unit_and_parameter_rates(self):
        self.assertEqual(rates((3, 5), (3, 4)), (29, 5.8))
        self.assertEqual(rates((3, 5), (6, 8)), (58, 5.8))
        self.assertEqual(rates((3, 5), (-3, -4)), (-29, -5.8))

    def test_orthogonality_and_zero(self):
        self.assertEqual(rates((3, 4), (-4, 3)), (0, 0))
        self.assertEqual(rates((3, 4), (0, 0)), (0, None))
        with self.assertRaises(ValueError):
            rates((3, 4), (1,))
