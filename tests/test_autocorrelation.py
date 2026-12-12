import unittest

from assets.python.autocorrelation import autocorrelation


class AutocorrelationTests(unittest.TestCase):
    def test_common_mean_and_denominator(self):
        values = [1, 2, 3, 4]
        self.assertEqual(autocorrelation(values, 0), 1)
        self.assertEqual(autocorrelation(values, 1), 0.25)
        self.assertEqual(autocorrelation(values, 2), -0.3)
        self.assertEqual(autocorrelation(values, 3), -0.45)
        self.assertIsNone(autocorrelation(values, 4))

    def test_alternation_and_constant(self):
        self.assertEqual(autocorrelation([2, 0] * 4, 1), -0.875)
        self.assertEqual(autocorrelation([2, 0] * 4, 2), 0.75)
        self.assertIsNone(autocorrelation([5] * 4, 1))
