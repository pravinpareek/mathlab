import unittest

from assets.python.optimizer_updates import fit, momentum_step, rmsprop_step


class OptimizerUpdateTests(unittest.TestCase):
    def test_momentum_recurrence(self):
        def update(x, gradient, velocity):
            return momentum_step(x, gradient, velocity, 0.08, 0.7)

        point = fit(2, update)
        self.assertAlmostEqual(point[0], 2 * 0.92**2 - 0.08 * 0.7 * 2)
        self.assertAlmostEqual(point[1], -0.8176)

    def test_adaptive_scale(self):
        shallow = rmsprop_step(2, 2, 0, 0.08, 0.75, 0)
        steep = rmsprop_step(1, 16, 0, 0.08, 0.75, 0)
        self.assertEqual(shallow, (1.84, 1))
        self.assertEqual(steep, (0.84, 64))
        self.assertEqual(rmsprop_step(1, 0, 0, 0.08, 0.75, 1e-6), (1, 0))
