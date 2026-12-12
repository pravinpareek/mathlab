import unittest

from assets.python.scaled_attention import KEYS, VALUES, attend


class ScaledAttentionTest(unittest.TestCase):
    def test_scores_and_value_mixture(self):
        scores, weights, output = attend((2, 1), KEYS, VALUES)
        self.assertAlmostEqual(scores[2], 2.1213203435596424)
        self.assertAlmostEqual(sum(weights), 1)
        self.assertAlmostEqual(output[0], 3.431898494093646)
        self.assertAlmostEqual(output[1], 2.568101505906354)

    def test_mask_normalizes_only_the_visible_entries(self):
        _, weights, output = attend((2, 1), KEYS, VALUES, [True, True, False])
        self.assertAlmostEqual(weights[0], 0.6697615493266569)
        self.assertEqual(weights[2], 0)
        self.assertAlmostEqual(output[0], 4.018569295959941)
        self.assertEqual(attend((0, 0), KEYS, VALUES, [True, True, False])[2], [3, 3])
        with self.assertRaises(ValueError):
            attend((2, 1), KEYS, VALUES, [False, False, False])
