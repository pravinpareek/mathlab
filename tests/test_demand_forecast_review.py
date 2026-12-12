import unittest

from assets.python.demand_forecast_review import fit_promotion, forecast, make_data, review


class DemandForecastReviewTests(unittest.TestCase):
    def test_promotion_fit_and_holdout_score(self):
        data = make_data()
        effects = fit_promotion(data)
        self.assertEqual(effects, [8, 13.75])
        self.assertEqual(forecast(data, 37, "promotion", effects), (57, 47.75))
        self.assertEqual(review(data, "last", effects), (176 / 14, 22, 11))
        self.assertEqual(review(data, "seasonal", effects), (128 / 14, 24, 13))
        self.assertEqual(review(data, "promotion", effects), (31.75 / 14, 4, 12))

    def test_later_actuals_do_not_change_calibration(self):
        data = make_data()
        effects = fit_promotion(data)
        flag, _ = data[37]
        data[37] = (flag, (999, 999))
        self.assertEqual(fit_promotion(data), effects)
        self.assertEqual(forecast(data, 37, "promotion", effects), (57, 47.75))
        self.assertEqual(review(data, "promotion", effects)[1], 4)
