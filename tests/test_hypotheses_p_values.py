import unittest

from assets.python.hypotheses_p_values import missed_effect, normal_p_value


class HypothesisTests(unittest.TestCase):
    def test_prespecified_tails_and_symmetry(self):
        self.assertAlmostEqual(normal_p_value(2, "greater"), 0.0227501319481792)
        self.assertAlmostEqual(normal_p_value(-2, "less"), normal_p_value(2, "greater"))
        self.assertAlmostEqual(normal_p_value(-2, "two-sided"), normal_p_value(2, "two-sided"))
        with self.assertRaises(ValueError):
            normal_p_value(2, "unknown")

    def test_missed_effect_depends_on_the_true_effect_and_cutoff(self):
        self.assertAlmostEqual(missed_effect(1, 0.4, 0.05), 0.19624, places=5)
        self.assertAlmostEqual(missed_effect(0, 0.4, 0.05), 0.95)
        self.assertGreater(missed_effect(1, 0.4, 0.01), missed_effect(1, 0.4, 0.05))
