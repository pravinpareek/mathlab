import unittest

from assets.python.decision_system_review import BANDS, TEST, bootstrap_interval, choose_threshold, compound_stress, rows, score


class DecisionSystemReviewTest(unittest.TestCase):
    def test_frozen_evaluation_and_bootstrap(self):
        self.assertEqual(BANDS, [0.1, 0.35, 0.7])
        self.assertEqual(choose_threshold(45), (134, 20, 0.7))
        self.assertEqual(choose_threshold(60), (90, 60, 0.35))
        baseline = score(rows(TEST), None)[2]
        reviewed, missed, candidate = score(rows(TEST), 0.7)
        self.assertEqual((reviewed, missed, sum(baseline), sum(candidate)), (20, 12, 124, 92))
        lower, upper = bootstrap_interval([a-b for a, b in zip(baseline, candidate)])
        self.assertAlmostEqual(lower, -0.01)
        self.assertAlmostEqual(upper, 0.63)

    def test_compound_stress(self):
        reviews, savings = compound_stress()
        self.assertAlmostEqual(reviews, 53)
        self.assertAlmostEqual(savings, -110.6)
