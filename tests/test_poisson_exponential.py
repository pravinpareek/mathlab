import unittest
from math import exp

from assets.python.poisson_exponential import mean_arrivals, poisson_mass, waiting_probabilities


class ArrivalProcessTests(unittest.TestCase):
    def test_zero_count_and_exponential_survival_agree(self):
        mean = mean_arrivals(4, 0.5)
        self.assertEqual(mean, 2)
        still_waiting, arrived = waiting_probabilities(4, 0.5)
        self.assertEqual(poisson_mass(0, mean), still_waiting)
        self.assertAlmostEqual(poisson_mass(1, mean), 2 * exp(-2))
        self.assertAlmostEqual(still_waiting + arrived, 1)
        self.assertEqual(waiting_probabilities(6, 20 / 60), (still_waiting, arrived))

    def test_boundary_cases_and_domains(self):
        self.assertEqual(waiting_probabilities(0, 2), (1, 0))
        self.assertEqual(waiting_probabilities(4, 0), (1, 0))
        self.assertEqual(poisson_mass(0, 0), 1)
        self.assertEqual(poisson_mass(1, 0), 0)
        self.assertGreater(waiting_probabilities(1, 1e-20)[1], 0)
        with self.assertRaises(ValueError):
            mean_arrivals(4, -0.5)
        with self.assertRaises(ValueError):
            poisson_mass(1.5, 2)
