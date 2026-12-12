import unittest

from assets.python.hierarchical_forecasts import bottom_up, reconcile, top_down


class HierarchicalForecastTests(unittest.TestCase):
    def test_methods(self):
        self.assertEqual(bottom_up(50, 40), (90, 50, 40))
        self.assertEqual(top_down(120, 0.6), (120, 72, 48))
        self.assertEqual(reconcile((120, 50, 40), (1, 1, 1)), (110, 60, 50))
        self.assertEqual(reconcile((120, 50, 40), (4, 1, 1)), (100, 55, 45))

    def test_negative_gap_and_already_coherent(self):
        self.assertEqual(reconcile((100, 40, 60), (1, 4, 1)), (100, 40, 60))
        total, first, second = reconcile((90, 60, 50), (4, 1, 1))
        self.assertAlmostEqual(total, first + second)
        self.assertGreater(total, 90)
        self.assertLess(first, 60)
        self.assertLess(second, 50)
