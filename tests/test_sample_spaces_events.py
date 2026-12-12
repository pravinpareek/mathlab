from fractions import Fraction
from itertools import product
from unittest import TestCase

from assets.python.sample_spaces_events import event_probability


class EventProbabilityTests(TestCase):
    def test_fair_dice_union_and_intersection(self):
        weights = dict.fromkeys(product(range(1, 7), repeat=2), 1)
        a = {pair for pair in weights if sum(pair) == 7}
        b = {pair for pair in weights if pair[0] % 2 == 0}
        self.assertEqual(event_probability(weights, a), Fraction(1, 6))
        self.assertEqual(event_probability(weights, a & b), Fraction(1, 12))
        self.assertEqual(event_probability(weights, a | b), Fraction(7, 12))
        self.assertEqual(event_probability(weights, weights.keys() - a), Fraction(5, 6))

    def test_weighted_outcomes_and_invalid_models(self):
        self.assertEqual(event_probability({"a": 6, "b": 3, "c": 1}, {"b", "c"}), Fraction(2, 5))
        self.assertEqual(event_probability({"a": 1}, set()), 0)
        for weights in ({"a": 0}, {"a": 2, "b": -1}):
            with self.assertRaises(ValueError):
                event_probability(weights, {"a"})
