from unittest import TestCase

from assets.python.summation_indexing import sum_indexed, sum_reindexed


class SummationIndexingTests(TestCase):
    def test_inclusive_sum_uses_one_based_day_labels(self):
        counts = [4, 7, 3, 8, 2, 6, 5, 9]

        def daily_count(day):
            return counts[day - 1]

        self.assertEqual(sum_indexed(2, 5, daily_count), 20)
        self.assertEqual(sum_indexed(2, 4, daily_count), 18)
        self.assertEqual(sum_indexed(5, 5, daily_count), 2)

    def test_reindexing_preserves_indices_seen_by_the_original_term(self):
        for shift in range(-3, 8):
            with self.subTest(shift=shift):
                visited = []

                def term(i):
                    visited.append(i)
                    return 2 * i + 1

                self.assertEqual(sum_reindexed(3, 6, shift, term), 40)
                self.assertEqual(visited, [3, 4, 5, 6])

    def test_empty_sums_never_evaluate_the_term(self):
        def fail_if_called(_):
            self.fail("An empty sum should never evaluate the term")

        self.assertEqual(sum_indexed(4, 3, fail_if_called), 0)
        self.assertEqual(sum_reindexed(4, 3, 5, fail_if_called), 0)
