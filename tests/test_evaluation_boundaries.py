import unittest

from assets.python.evaluation_boundaries import account_holdout, ready_origins


class EvaluationBoundaryTest(unittest.TestCase):
    def test_account_overlap_changes_the_lookup_score(self):
        self.assertEqual(account_holdout(False), (4, 4, 4))
        self.assertEqual(account_holdout(True), (0, 3, 6))

    def test_release_cutoff_includes_the_boundary(self):
        self.assertEqual(ready_origins(range(1, 7), 7, 2, 1), [1, 2, 3, 4])
        self.assertEqual(ready_origins(range(7, 12), 12, 2, 1), [7, 8, 9])
        self.assertEqual(ready_origins(range(7, 10), 10, 2, 1), [7])
        self.assertEqual(ready_origins(range(7, 12), 12, 4, 3), [])
