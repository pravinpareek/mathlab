import unittest

from assets.python.value_of_information import roll_back


class InformationValueTest(unittest.TestCase):
    def test_condition_then_average(self):
        branches, baseline, conditional, value, net = roll_back(0.3, 0.8, 0.8, 0.6)
        self.assertEqual([branch[2] for branch in branches], ["review", "clear"])
        self.assertAlmostEqual(branches[0][1], 0.24 / 0.38)
        self.assertAlmostEqual(baseline, 1.4)
        self.assertAlmostEqual(conditional, 0.76)
        self.assertAlmostEqual(value, 0.64)
        self.assertAlmostEqual(net, 0.04)

    def test_signal_value_bounds(self):
        self.assertAlmostEqual(roll_back(0.3, 0.5, 0.5)[3], 0)
        self.assertAlmostEqual(roll_back(0.3, 1, 1)[3], 1.4)
        self.assertEqual(roll_back(0, 1, 1)[0][0], (0, None, None))
