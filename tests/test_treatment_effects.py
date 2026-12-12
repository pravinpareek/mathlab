import unittest
from statistics import mean

from assets.python.treatment_effects import OBSERVED, complete_potential_outcomes, standardize


class TreatmentEffectTest(unittest.TestCase):
    def test_compatible_completions_preserve_observed_outcomes(self):
        for effect in [2, 0, -1]:
            outcomes = complete_potential_outcomes(effect)
            self.assertEqual([row[t] for row, (t, _) in zip(outcomes, OBSERVED)], [8, 6, 5, 3])
            self.assertEqual(mean(y1 - y0 for y0, y1 in outcomes), effect)

    def test_overlap_and_target(self):
        self.assertEqual(standardize(0.5), 2.5)
        self.assertEqual(standardize(0.75), 1.75)
        self.assertIsNone(standardize(0.5, None))
        self.assertEqual(standardize(0, None), 4)
