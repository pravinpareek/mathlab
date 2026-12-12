import unittest
from math import exp

from assets.python.stable_softmax import log_softmax, softmax


class StableSoftmaxTest(unittest.TestCase):
    def test_shift_and_unit_sum(self):
        base = softmax([2, 1, 0])
        self.assertEqual(base, softmax([1002, 1001, 1000]))
        self.assertEqual(base, softmax([-998, -999, -1000]))
        self.assertAlmostEqual(sum(base), 1)
        self.assertAlmostEqual(base[0] / base[1], exp(1))

    def test_probability_underflow_and_finite_loss(self):
        self.assertEqual(softmax([400, 0, -400])[-1], 0)
        self.assertEqual(log_softmax([400, 0, -400])[-1], -800)
        self.assertEqual(log_softmax([200, 0, -200])[-1], -400)
