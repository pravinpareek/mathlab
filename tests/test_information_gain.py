import unittest

from assets.python.information_gain import binary_entropy, entropy, split_gain


class InformationGainTest(unittest.TestCase):
    def test_balanced_and_pure_distributions(self):
        self.assertEqual(binary_entropy(4, 8), 1)
        self.assertEqual(binary_entropy(8, 8), 0)
        self.assertEqual(entropy([0.25] * 4), 2)

    def test_weighted_split(self):
        self.assertAlmostEqual(split_gain(8, 16, 4, 4)[1], 0.3112781244591328)
        self.assertAlmostEqual(split_gain(8, 16, 2, 2)[1], 0.13792538097002993)
        self.assertEqual(split_gain(8, 16, 4, 8), (1, 0))
        self.assertEqual(split_gain(8, 16, 8, 8), (0, 1))
