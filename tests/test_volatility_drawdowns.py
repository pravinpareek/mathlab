import unittest

from assets.python.volatility_drawdowns import path, two_sided


class VolatilityDrawdownTests(unittest.TestCase):
    def test_peaks_and_total_loss(self):
        records = path(100, [0.2, -0.25, 0.1])
        self.assertAlmostEqual(records[2][2], 0.25)
        self.assertAlmostEqual(records[3][2], 0.175)
        self.assertEqual(path(100, [-1])[-1][2], 1)

    def test_equal_volatility_different_tails(self):
        for p, tail in ((0.5, 0), (0.1, 0.1), (0.2, 0.2)):
            rows = two_sided(p, 0.1)
            self.assertAlmostEqual(sum(value * weight for value, weight in rows), 0)
            self.assertAlmostEqual(sum(value**2 * weight for value, weight in rows), 0.01)
            self.assertEqual(sum(weight for value, weight in rows if value <= -0.2), tail)
