import unittest

from assets.python.forecast_timing import VALUES, daily_records, forecast_row, visible


class ForecastTimingTests(unittest.TestCase):
    def test_release_cutoff_including_equality(self):
        records = daily_records(VALUES, 2)
        self.assertEqual(visible(records, 2), [])
        self.assertEqual(visible(records, 5)[-1], (3, 5, 11))
        self.assertEqual(visible([(1, 4, 9), (3, 3, 6)], 3), [(3, 3, 6)])

    def test_feature_and_target_separation(self):
        self.assertEqual(forecast_row(daily_records(VALUES, 1), 5, 2), (7, [2, 3, 4], 38 / 3))
        self.assertEqual(forecast_row(daily_records(VALUES, 2), 5, 2), (7, [1, 2, 3], 11))
        with self.assertRaises(ValueError):
            forecast_row(daily_records(VALUES, 2), 4, 1)
