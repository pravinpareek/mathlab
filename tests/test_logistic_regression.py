import unittest
from math import log

from assets.python.logistic_regression import binary_log_loss, logit_gradient, sigmoid


class LogisticRegressionTests(unittest.TestCase):
    def test_probabilities_and_loss(self):
        self.assertEqual(sigmoid(0), 0.5)
        self.assertAlmostEqual(sigmoid(log(3)), 0.75)
        self.assertAlmostEqual(binary_log_loss(log(3), 1), -log(0.75))
        self.assertEqual(binary_log_loss(-1000, 1), 1000)
        self.assertEqual(binary_log_loss(1000, 0), 1000)

    def test_score_gradient(self):
        for z in (-6, -1, 0, 2, 6):
            for label in (0, 1):
                h = 1e-5
                difference = (binary_log_loss(z + h, label) - binary_log_loss(z - h, label)) / (2 * h)
                self.assertAlmostEqual(logit_gradient(z, label), difference, places=8)
