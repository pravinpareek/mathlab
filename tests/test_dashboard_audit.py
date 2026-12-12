from fractions import Fraction
from unittest import TestCase

from assets.python.dashboard_audit import compare_views


class DashboardAuditTests(TestCase):
    def test_observed_and_common_views_use_their_own_denominators(self):
        self.assertEqual(compare_views((90, 900), (20, 100)), (Fraction(11, 100), Fraction(15, 100)))
        self.assertEqual(compare_views((9, 100), (171, 900)), (Fraction(18, 100), Fraction(14, 100)))
        self.assertEqual(compare_views((81, 900), (19, 100)), (Fraction(10, 100), Fraction(14, 100)))
