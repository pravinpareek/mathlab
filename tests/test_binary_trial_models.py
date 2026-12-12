import unittest
from fractions import Fraction

from assets.python.binary_trial_models import binomial_mass, first_success_mass, success_by


class BinaryTrialTests(unittest.TestCase):
    def test_exact_binomial_distribution_and_wait(self):
        p = Fraction(3, 10)
        self.assertEqual(sum(binomial_mass(4, k, p) for k in range(5)), 1)
        self.assertEqual(binomial_mass(4, 2, p), Fraction(1323, 5000))
        self.assertEqual(first_success_mass(4, p), Fraction(1029, 10000))
        self.assertEqual(success_by(4, p), 1 - binomial_mass(4, 0, p))

    def test_challenge_and_endpoints(self):
        self.assertEqual(binomial_mass(5, 2, Fraction(1, 2)), Fraction(5, 16))
        self.assertEqual(first_success_mass(5, Fraction(1, 2)), Fraction(1, 32))
        self.assertEqual(first_success_mass(1, Fraction(1)), 1)
        self.assertEqual(success_by(7, Fraction(0)), 0)
        self.assertEqual(binomial_mass(4, 4, Fraction(1)), 1)
        with self.assertRaises(ValueError):
            binomial_mass(3, 4, Fraction(1, 2))
