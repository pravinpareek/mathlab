import unittest

from assets.python.normal_standardization import normal_cdf, normal_interval, normal_survival, z_score


class NormalModelTests(unittest.TestCase):
    def test_standardization_and_tails(self):
        self.assertEqual(z_score(130, 100, 15), 2)
        self.assertAlmostEqual(normal_survival(2), 0.02275013194817922)
        self.assertAlmostEqual(normal_cdf(-2), normal_survival(2))
        self.assertAlmostEqual(normal_cdf(2) + normal_survival(2), 1)
        self.assertAlmostEqual(normal_interval(-1, 1), 0.6826894921370859)

    def test_python_challenge_and_edge_cases(self):
        right = z_score(150, 120, 20)
        left = z_score(90, 120, 20)
        self.assertEqual(right, 1.5)
        self.assertEqual(normal_survival(right), normal_cdf(left))
        self.assertGreater(normal_interval(9, 10), 0)
        self.assertEqual(normal_interval(2, 2), 0)
        with self.assertRaises(ValueError):
            z_score(100, 100, 0)
        with self.assertRaises(ValueError):
            normal_interval(2, -2)
