import unittest

from assets.python.decision_memo import alerts, follow_up


class DecisionMemoTest(unittest.TestCase):
    def test_follow_up_difference_and_interval(self):
        estimate, lower, upper = follow_up()
        self.assertEqual(estimate, 0.4)
        self.assertAlmostEqual(lower, 0.2962528998751593)
        self.assertAlmostEqual(upper, 0.5037471001248407)

    def test_release_timing_and_capacity(self):
        self.assertEqual(alerts(4, 2, 60), (4, None))
        self.assertEqual(alerts(6, 2, 65), (None, 6))
        self.assertEqual(alerts(6, 3, 65), (None, None))
