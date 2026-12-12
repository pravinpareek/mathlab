from itertools import combinations
from unittest import TestCase

from assets.python.sets_subsets import segment_sets


class SegmentSetTests(TestCase):
    def test_regions_match_the_lesson_records(self):
        universe = set(range(101, 109))
        a = {101, 102, 103, 104}
        b = {103, 104, 105, 106}
        self.assertEqual(
            segment_sets(universe, a, b),
            {"a_only": {101, 102}, "both": {103, 104}, "b_only": {105, 106},
             "neither": {107, 108}, "either": {101, 102, 103, 104, 105, 106}},
        )
        updated = segment_sets(universe, a | {105}, b)
        self.assertEqual(updated["both"], {103, 104, 105})
        self.assertEqual(len(updated["either"]), 6)

    def test_four_regions_are_disjoint_and_exhaust_the_universe(self):
        universe, a, b = {1, 2, 3, 4}, {1, 2}, {2, 3}
        result = segment_sets(universe, a, b)
        pieces = [result[name] for name in ("a_only", "both", "b_only", "neither")]
        for first, second in combinations(pieces, 2):
            self.assertTrue(first.isdisjoint(second))
        self.assertEqual(set.union(*pieces), universe)
        self.assertEqual(len(result["either"]), len(a) + len(b) - len(result["both"]))

    def test_empty_groups_and_invalid_universe(self):
        self.assertEqual(segment_sets({1}, set(), set())["neither"], {1})
        self.assertEqual(segment_sets(set(), set(), set())["either"], set())
        with self.assertRaises(ValueError):
            segment_sets({1}, {2}, set())
