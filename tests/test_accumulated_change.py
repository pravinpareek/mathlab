import unittest

from assets.python.accumulated_change import flow, rectangle_sum


class AccumulationTests(unittest.TestCase):
    def test_sampling(self):
        target = lambda x: x**2
        self.assertEqual(rectangle_sum(target, 0, 2, 4, "left"), 1.75)
        self.assertEqual(rectangle_sum(target, 0, 2, 8, "right"), 3.1875)
        self.assertEqual(rectangle_sum(lambda x: 1 + x, 0, 2, 3, "midpoint"), 4)

    def test_signed_flow(self):
        self.assertEqual(flow(4, 1), (2, 6))
        self.assertEqual(flow(4, 2), (0, 8))
        self.assertEqual(flow(4, 3), (-2, 10))
