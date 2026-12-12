import unittest

from assets.python.expected_shortfall import loss_tail


class ExpectedShortfallTests(unittest.TestCase):
    def test_inclusive_quantile_and_fractional_mass(self):
        values = [(loss, 1) for loss in (0, 1, 2, 3, 4, 4, 5, 9, 12, 20)]
        self.assertEqual(loss_tail(values, 0.2), (9, 16))
        self.assertEqual(loss_tail(values, 0.15), (12, 26 / 1.5))
        self.assertEqual(loss_tail([(0, 75), (5, 20), (25, 5)], 0.1), (5, 15))

    def test_same_var_changes_tail_mean(self):
        self.assertEqual(loss_tail([(0, 90), (4, 5), (8, 4), (20, 1)], 0.05), (4, 10.4))
        self.assertEqual(loss_tail([(0, 90), (4, 5), (8, 4), (80, 1)], 0.05), (4, 22.4))
