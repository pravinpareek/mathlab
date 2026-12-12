import unittest

from assets.python.retrieval_review import QUERIES, audit


class RetrievalReviewTests(unittest.TestCase):
    def test_case_metrics_and_zero_recall_denominator(self):
        self.assertEqual(audit(QUERIES[0], "scope", 1), (["monthly"], 1, 0.5, False))
        self.assertEqual(audit(QUERIES[0], "topic", 1), (["annual"], 0, 0, False))
        self.assertEqual(audit(QUERIES[-1], "scope", 2), ([], 0, None, True))
        self.assertEqual(audit(QUERIES[2], "scope", 2)[1:3], (0.5, 1))

    def test_pass_counts(self):
        for k, expected in ((1, [2, 3, 4]), (2, [3, 4, 5]), (3, [3, 5, 5])):
            counts = [sum(audit(query, mode, k)[-1] for query in QUERIES) for mode in ("words", "topic", "scope")]
            self.assertEqual(counts, expected)
