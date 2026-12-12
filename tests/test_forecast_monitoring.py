import unittest
from statistics import mean

from assets.python.forecast_monitoring import records, released_errors


class ForecastMonitoringTests(unittest.TestCase):
    def test_release_window_and_bias(self):
        sample = released_errors(records(1, 2), 17)[-6:]
        self.assertEqual([day for day, _ in sample], [10, 11, 12, 13, 14, 15])
        self.assertAlmostEqual(mean(abs(error) for _, error in sample), 37 / 6)
        self.assertEqual(released_errors(records(1, 4), 17)[-1][0], 13)

    def test_offset_uses_only_eligible_outcomes(self):
        base = released_errors(records(1, 2), 20, 13)
        changed = released_errors(records(1, 2, -6), 20, 13)
        self.assertEqual(base, changed)
        self.assertAlmostEqual(mean(error for _, error in base), 73 / 6)
