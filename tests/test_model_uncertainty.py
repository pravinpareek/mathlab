import unittest

from assets.python.model_uncertainty import mixture, stress_headroom


class ModelUncertaintyTests(unittest.TestCase):
    def test_variance_terms_and_model_weights(self):
        self.assertEqual(mixture([50, 80], [100, 100], [1, 1]), (65, 100, 225))
        self.assertEqual(mixture([50, 80], [100, 100], [3, 1]), (57.5, 100, 168.75))
        self.assertEqual(mixture([50, 80], [100, 100], [1, 0]), (50, 100, 0))
        self.assertEqual(mixture([50, 50], [100, 300], [1, 1]), (50, 200, 0))

    def test_conditional_stress_margins(self):
        self.assertEqual(stress_headroom(120, 20, 120), -20)
        self.assertEqual(stress_headroom(120, 20, 138), -38)
        self.assertEqual(stress_headroom(160, 20, 138), 2)
        self.assertEqual(stress_headroom(120, 0, 120), 0)
