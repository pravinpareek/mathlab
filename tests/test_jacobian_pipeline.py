import unittest

from assets.python.jacobian_pipeline import apply, jacobian, pipeline


class JacobianPipelineTests(unittest.TestCase):
    def test_matrix(self):
        self.assertEqual(jacobian(2), ((1, 5), (1, -5)))
        self.assertEqual(jacobian(0), ((1, 1), (1, -1)))
        self.assertEqual(apply(jacobian(2), (0, 0.1)), (0.5, -0.5))

    def test_small_step(self):
        a, b = pipeline(1, 2), pipeline(1, 2.1)
        self.assertAlmostEqual(b[0] - a[0], 0.51)
        self.assertAlmostEqual(b[1] - a[1], -0.51)
