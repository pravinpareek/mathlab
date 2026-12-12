import unittest

from assets.python.stochastic_gradients import TARGETS, gradient, gradient_moments, trace


class StochasticGradientTests(unittest.TestCase):
    def test_exact_gradient_moments(self):
        self.assertEqual(gradient(1, TARGETS), 1)
        for size in (1, 2, 4):
            self.assertEqual(gradient_moments(-2, size), (-2, 5 / size))

    def test_update_traces(self):
        self.assertEqual(trace(2, 0.25, 4), [2, 1.5, 1.125, 0.84375, 0.6328125])
        self.assertEqual(trace(2, 0.25, 4, 4)[-1], 0.013671875)
        self.assertEqual(trace(0, 0.25, 1, 1, 1)[-1], -0.75)
