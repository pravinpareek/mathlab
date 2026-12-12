import unittest

from assets.python.routing_decision import replay


class RoutingDecisionTest(unittest.TestCase):
    def test_complete_case_costs(self):
        self.assertEqual(replay(.70, 14), (12, (6, 18), (4, 16)))
        self.assertEqual(replay(.45, 14)[2], (7, 13))

    def test_outcome_maturity(self):
        self.assertEqual(replay(.70, 7), (8, (6, 9), (4, 4)))
        self.assertEqual(replay(.70, 1), (0, (6, 0), (4, 0)))
