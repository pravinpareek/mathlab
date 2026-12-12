import unittest

from assets.python.rolling_backtests import VALUES, matched_errors, training_issue_days


class RollingBacktestTests(unittest.TestCase):
    def test_windows_account_for_label_arrival(self):
        self.assertEqual(training_issue_days(8, 2, 1), [2, 3, 4, 5])
        self.assertEqual(training_issue_days(8, 2, 1, 2), [4, 5])
        self.assertEqual(training_issue_days(8, 2, 2), [3, 4])
        self.assertEqual(training_issue_days(6, 3, 2), [])

    def test_matching_and_horizon(self):
        one = matched_errors(VALUES, range(3, 13), 1, 4)
        two = matched_errors(VALUES, range(3, 13), 2, 4)
        self.assertEqual(len(one), 9)
        self.assertEqual(len(two), 10)
        self.assertEqual(one[0], (4, -5, 4))
        self.assertEqual(sum(abs(row[2]) for row in two), 40)
