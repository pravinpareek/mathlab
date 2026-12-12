import unittest

from assets.python.probability_calibration import binary_losses, mean_losses, reliability, toy_examples


class ProbabilityCalibrationTest(unittest.TestCase):
    def test_reliability_and_score_changes(self):
        self.assertEqual([(n, c) for _, n, c in reliability(toy_examples(1))], [(1, 5), (5, 10), (4, 5)])
        self.assertEqual(len(reliability(toy_examples(0.4), 3)), 1)
        self.assertEqual(len(reliability(toy_examples(0.4), 10)), 3)
        self.assertAlmostEqual(mean_losses(toy_examples(1))[0], 0.205)
        self.assertAlmostEqual(mean_losses(toy_examples(1.5))[0], 0.21625)
        self.assertLess(mean_losses(toy_examples(0.5))[1], mean_losses(toy_examples(1.5))[1])

    def test_endpoints_and_observed_class(self):
        self.assertEqual(binary_losses(1, 1), (0, 0))
        self.assertEqual(binary_losses(1, 0), (1, float("inf")))
        self.assertAlmostEqual(binary_losses(0.9, 0)[1], 2.302585092994046)
