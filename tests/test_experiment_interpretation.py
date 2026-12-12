import unittest

from assets.python.experiment_interpretation import decide, rate_interval


class ExperimentInterpretationTests(unittest.TestCase):
    def test_reported_intervals_match_assigned_arm_counts(self):
        change, lower, upper = rate_interval(1000, 10000, 1200, 10000)
        self.assertAlmostEqual(change, 0.02)
        self.assertEqual(round(lower * 100, 2), 1.13)
        self.assertEqual(round(upper * 100, 2), 2.87)
        with self.assertRaises(ValueError):
            rate_interval(0, 100, 0, 100)

    def test_guardrail_changes_the_decision(self):
        primary = rate_interval(1000, 10000, 1200, 10000)
        for error_count, decision in [(125, "hold"), (105, "rollout"), (200, "stop")]:
            self.assertEqual(decide(primary, rate_interval(100, 10000, error_count, 10000)), decision)
