import unittest
from fractions import Fraction

from assets.python.conditional_probability import event_probabilities


class ConditionalProbabilityTests(unittest.TestCase):
    def test_both_conditioning_directions_and_joint_identity(self):
        audit = event_probabilities(30, 5, 10, 15)
        self.assertEqual(audit["a_given_b"], Fraction(3, 4))
        self.assertEqual(audit["b_given_a"], Fraction(6, 7))
        self.assertEqual(audit["joint"], audit["a_given_b"] * audit["b"])
        self.assertEqual(audit["joint"], audit["b_given_a"] * audit["a"])
        self.assertFalse(audit["independent"])

    def test_independence_changes_with_the_overlap(self):
        independent = event_probabilities(20, 20, 30, 30)
        dependent = event_probabilities(10, 30, 40, 20)
        self.assertTrue(independent["independent"])
        self.assertEqual(independent["b_given_a"], Fraction(1, 2))
        self.assertFalse(dependent["independent"])
        self.assertEqual(dependent["b_given_a"], Fraction(1, 4))

    def test_empty_condition_and_invalid_counts(self):
        empty_b = event_probabilities(0, 40, 0, 60)
        self.assertIsNone(empty_b["a_given_b"])
        self.assertEqual(empty_b["b_given_a"], 0)
        self.assertTrue(empty_b["independent"])
        for counts in [(0, 0, 0, 0), (-1, 0, 0, 1), (0.5, 0, 0, 1)]:
            with self.assertRaises(ValueError):
                event_probabilities(*counts)
