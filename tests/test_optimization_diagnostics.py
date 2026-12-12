import unittest

from assets.python.optimization_diagnostics import best_checkpoint, reduction, split_losses


class OptimizationDiagnosticsTests(unittest.TestCase):
    def test_split_losses_and_checkpoint(self):
        self.assertEqual(split_losses(1, 2), (2.03125, 0.53125))
        self.assertEqual(split_losses(2, 2), (1.29736328125, 0.23486328125))
        for target, expected_epoch in ((0, 12), (2, 2)):
            validation = [split_losses(epoch, target)[1] for epoch in range(13)]
            self.assertEqual(best_checkpoint(validation), expected_epoch)

    def test_tie_and_reduction(self):
        self.assertEqual(best_checkpoint([0.8, 0.4, 0.4, 0.5]), 1)
        self.assertIsNone(best_checkpoint([]))
        self.assertEqual(reduction(2, 2.5), -0.25)
        self.assertIsNone(reduction(0, 0.5))
