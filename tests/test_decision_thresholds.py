import unittest

from assets.python.decision_thresholds import EXAMPLES, average_precision, choose_threshold, pairwise_auc, sweep


class DecisionThresholdTest(unittest.TestCase):
    def test_ties_and_ranking_summaries(self):
        points = list(sweep(EXAMPLES))
        self.assertEqual(points[2], (0.85, 2, 1, 2, 6))
        self.assertEqual(pairwise_auc(EXAMPLES), 0.75)
        self.assertAlmostEqual(average_precision(points), 61 / 90)
        self.assertIsNone(pairwise_auc([(0.8, 1)]))

    def test_cost_selection(self):
        points = list(sweep(EXAMPLES))
        self.assertEqual(choose_threshold(points, 5, 4), (6, 5, 0.65))
        self.assertEqual(choose_threshold(points, 4, 4), (9, 3, 0.85))
        self.assertEqual(choose_threshold(points, 5, 1), (3, 1, 0.95))
