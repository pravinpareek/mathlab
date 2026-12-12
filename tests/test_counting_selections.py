import unittest
from fractions import Fraction

from assets.python.counting_selections import unordered_probabilities


class CountingSelectionsTests(unittest.TestCase):
    def test_probabilities_preserve_ordered_path_weights(self):
        with_replacement = unordered_probabilities("ABC", True)
        without_replacement = unordered_probabilities("ABC", False)
        self.assertEqual(sum(with_replacement.values()), 1)
        self.assertEqual(with_replacement["AA"], Fraction(1, 9))
        self.assertEqual(with_replacement["AB"], Fraction(2, 9))
        self.assertEqual(set(without_replacement), {"AB", "AC", "BC"})
        self.assertEqual(set(without_replacement.values()), {Fraction(1, 3)})

    def test_four_label_challenge_and_invalid_sample_spaces(self):
        self.assertEqual(unordered_probabilities("ABCD", True)["AB"], Fraction(1, 8))
        self.assertEqual(unordered_probabilities("ABCD", False)["AB"], Fraction(1, 6))
        with self.assertRaises(ValueError):
            unordered_probabilities("AA", True)
        with self.assertRaises(ValueError):
            unordered_probabilities("A", False)
