import unittest

from assets.python.vector_search import normalize, rank, score


class VectorSearchTests(unittest.TestCase):
    def test_scores_and_stable_order(self):
        docs = (("a", (1, 1)), ("b", (3, 1)), ("c", (0, 2)), ("zero", (0, 0)))
        self.assertEqual(rank((1, 1), docs, "dot"), ["b", "a", "c", "zero"])
        self.assertEqual(rank((1, 1), docs, "cosine"), ["a", "b", "c"])
        self.assertEqual(rank((0, 0), docs, "cosine"), [])

    def test_normalized_equivalence(self):
        q, v = (1, 1), (3, 1)
        self.assertAlmostEqual(score(normalize(q), normalize(v), "distance")**2, 2 - 2 * score(q, v, "cosine"))
        self.assertIsNone(normalize((0, 0)))
