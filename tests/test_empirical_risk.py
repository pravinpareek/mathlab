import unittest

from assets.python.empirical_risk import median_interval, risk, squared


class EmpiricalRiskTest(unittest.TestCase):
    def test_training_and_population_risk(self):
        self.assertEqual(risk(4.5, [0, 4, 4, 10], squared), 12.75)
        self.assertEqual(risk(4.5, [0, 4, 10], squared, [6, 3, 1]), 15.25)
        self.assertEqual(risk(4, [0, 4, 10], abs, [6, 3, 1]), 3)

    def test_median_interval_and_empty_input(self):
        self.assertEqual(median_interval([10, 4, 0, 10]), (4, 10))
        self.assertEqual(median_interval([1, 3, 2]), (2, 2))
        with self.assertRaises(ValueError):
            risk(0, [], squared)
