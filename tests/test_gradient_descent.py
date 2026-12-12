import unittest

from assets.python.gradient_descent import loss_change, trace


class GradientDescentTests(unittest.TestCase):
    def test_error_recursions(self):
        self.assertEqual(trace(1, 2, 0.25, 3), [1, 0.5, 0.25, 0.125])
        self.assertEqual(trace(1, 4, 0.25, 3), [1, 0, 0, 0])
        self.assertEqual(trace(1, 2, 1, 3), [1, -1, 1, -1])
        self.assertEqual(trace(1, 2, 1.25, 3)[-1], -3.375)

    def test_loss_change(self):
        self.assertEqual(loss_change(1, 2, 0.75), -0.75)
        self.assertEqual(loss_change(1, 2, 1), 0)
        self.assertEqual(loss_change(1, 2, 1.25), 1.25)
        self.assertEqual(loss_change(-1, 4, 0.75), 6)
