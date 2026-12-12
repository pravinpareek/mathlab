import unittest

from assets.python.logistic_model_fitting import (
    TEST, TRAIN, VALIDATION, confusion_counts, fit, gradient, mean_log_loss,
)


class LogisticModelFittingTests(unittest.TestCase):
    def test_first_step_and_validation_independence(self):
        self.assertEqual(gradient(TRAIN, 0, 0), (-1 / 18, -7 / 12))
        history = fit(TRAIN, VALIDATION, 0.75, 24)
        self.assertEqual(history[1][1:3], (1 / 24, 7 / 16))
        changed = fit(TRAIN, [(0.2, 1)], 0.75, 24)
        self.assertEqual([row[1:4] for row in history], [row[1:4] for row in changed])
        self.assertEqual(min(history, key=lambda row: row[4])[0], 5)

    def test_held_out_metrics(self):
        checkpoint, b, w, *_ = min(fit(TRAIN, VALIDATION, 0.75, 24), key=lambda row: row[4])
        self.assertEqual(checkpoint, 5)
        self.assertAlmostEqual(mean_log_loss(TEST, b, w), 0.648391, places=6)
        self.assertEqual(confusion_counts(TEST, b, w, 0.5), (3, 2, 2, 1))
        self.assertEqual(confusion_counts(TEST, b, w, 1), (0, 0, 4, 4))
