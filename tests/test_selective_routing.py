import unittest

from assets.python.selective_routing import COMPLEX, ROUTINE, automated_counts, projected_review


class SelectiveRoutingTest(unittest.TestCase):
    def test_label_counts_and_band_limits(self):
        self.assertEqual(automated_counts(ROUTINE), (4, 2))
        self.assertEqual(automated_counts(COMPLEX), (4, 0))
        self.assertEqual(automated_counts(ROUTINE + COMPLEX, 0, 1), (0, 0))

    def test_projected_review_hits_capacity_boundary(self):
        self.assertAlmostEqual(projected_review(.50, False), 40)
        self.assertAlmostEqual(projected_review(.50, True), 80)
        self.assertAlmostEqual(projected_review(.25, True), 60)
