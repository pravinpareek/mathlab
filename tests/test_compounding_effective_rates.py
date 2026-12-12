from decimal import Decimal
from unittest import TestCase

from assets.python.compounding_effective_rates import combined_rate, effective_annual_rate, equivalent_period_rate


class CompoundingEffectiveRatesTests(TestCase):
    def test_posting_frequency_changes_the_effective_rate(self):
        nominal = Decimal("0.12")
        for frequency, expected in ((1, "0.12"), (2, "0.1236"), (4, "0.12550881")):
            with self.subTest(frequency=frequency):
                self.assertEqual(effective_annual_rate(nominal, frequency), Decimal(expected))
        monthly = effective_annual_rate(nominal, 12)
        self.assertEqual((1000 * (1 + monthly)).quantize(Decimal(".01")), Decimal("1126.83"))
        self.assertEqual(effective_annual_rate(-nominal, 4), Decimal("-0.11470719"))

    def test_inverse_conversion_reproduces_the_target(self):
        for effective, expected in (("0.21", "0.10"), ("-0.36", "-0.20"), ("0", "0")):
            with self.subTest(effective=effective):
                periodic = equivalent_period_rate(Decimal(effective), 2)
                self.assertEqual(periodic, Decimal(expected))
                self.assertEqual(combined_rate([periodic, periodic]), Decimal(effective))

    def test_combining_factors_preserves_the_endpoint_when_rates_are_swapped(self):
        rates = [Decimal("0.5"), Decimal("-0.5")]
        self.assertEqual(combined_rate(rates), Decimal("-0.25"))
        self.assertEqual(combined_rate(rates[::-1]), Decimal("-0.25"))
        self.assertEqual(equivalent_period_rate(combined_rate(rates), 2).quantize(Decimal(".000001")),
                         Decimal("-0.133975"))

    def test_invalid_rates_and_frequencies(self):
        with self.assertRaises(ValueError):
            effective_annual_rate(Decimal("0.12"), 0)
        with self.assertRaises(ValueError):
            equivalent_period_rate(Decimal("-1"), 2)
        with self.assertRaises(ValueError):
            combined_rate([Decimal("-1")])
