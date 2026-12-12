import unittest

from assets.python.scenario_sensitivity import break_even, change_components, cost_gap


class ScenarioSensitivityTests(unittest.TestCase):
    def test_break_even_and_gap_sign(self):
        self.assertEqual(break_even(80, 8, 260, 5), 60)
        self.assertIsNone(break_even(80, 8, 260, 8))
        self.assertEqual(cost_gap(50, 80, 8, 260, 5), 30)
        self.assertEqual(cost_gap(60, 80, 8, 260, 5), 0)
        self.assertEqual(cost_gap(80, 80, 8, 260, 5), -60)

    def test_joint_scenarios(self):
        components = change_components(50, -3, 30, 1)
        self.assertEqual(components, (-90, 50, 30))
        self.assertEqual(30 + sum(components), cost_gap(80, 80, 8, 260, 6))
