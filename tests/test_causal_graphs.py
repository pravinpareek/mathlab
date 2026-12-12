import unittest

from assets.python.causal_graphs import b_rates, workflow_rates


class CausalGraphTest(unittest.TestCase):
    def test_case_mix_reversal(self):
        treated, control = workflow_rates(0.8, 0.2)
        self.assertAlmostEqual(treated - control, -0.08)
        treated, control = workflow_rates(0.5, 0.5)
        self.assertAlmostEqual(treated - control, 0.1)

    def test_conditioning_on_the_archive(self):
        self.assertEqual(b_rates(False), (0.5, 0.5))
        self.assertEqual(b_rates(True), (1, 0.5))
