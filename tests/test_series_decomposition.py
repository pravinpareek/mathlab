import unittest

from assets.python.series_decomposition import evaluate, make_series, phase_means


class DecompositionTests(unittest.TestCase):
    def test_centered_means(self):
        self.assertEqual(phase_means([1, 3, 5, 3, 5, 7], 3), [-2, 0, 2])
        offsets, mae = evaluate(make_series())
        self.assertAlmostEqual(sum(offsets), 0)
        self.assertAlmostEqual(offsets[0], -8 / 3)
        self.assertAlmostEqual(mae, 1)

    def test_period_and_scale(self):
        records = make_series(0)
        detrended, detrended_loss = evaluate(records)
        raw, raw_loss = evaluate(records, detrend=False)
        for a, b in zip(detrended, raw):
            self.assertAlmostEqual(a, b)
        self.assertAlmostEqual(detrended_loss, raw_loss)
        self.assertAlmostEqual(evaluate(make_series(), period=3)[1], 1.8125)
        self.assertAlmostEqual(evaluate(make_series(), detrend=False)[1], 4 / 3)
