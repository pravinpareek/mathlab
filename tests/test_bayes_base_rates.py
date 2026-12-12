import unittest
from fractions import Fraction

from assets.python.bayes_base_rates import alert_update


class BayesBaseRateTests(unittest.TestCase):
    def test_alert_and_no_alert_posteriors(self):
        prior, detection, false_alert = Fraction(1, 100), Fraction(9, 10), Fraction(1, 20)
        evidence, posterior = alert_update(prior, detection, false_alert)
        quiet, quiet_posterior = alert_update(prior, detection, false_alert, alert=False)
        self.assertEqual(evidence, Fraction(117, 2000))
        self.assertEqual(evidence + quiet, 1)
        self.assertEqual(posterior, Fraction(2, 13))
        self.assertEqual(quiet_posterior, Fraction(2, 1883))
        self.assertEqual(alert_update(Fraction(1, 10), detection, false_alert)[1], Fraction(2, 3))

    def test_neutral_detector_and_impossible_observations(self):
        prior, signal = Fraction(3, 20), Fraction(3, 10)
        self.assertEqual(alert_update(prior, signal, signal), (signal, prior))
        self.assertEqual(alert_update(prior, Fraction(0), Fraction(0)), (0, None))
        self.assertEqual(alert_update(prior, Fraction(1), Fraction(1), alert=False), (0, None))
        with self.assertRaises(ValueError):
            alert_update(prior, Fraction(11, 10), signal)
