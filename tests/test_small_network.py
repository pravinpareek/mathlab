import unittest

from assets.python.small_network import EXAMPLE, backward, centered_difference, forward


class SmallNetworkTest(unittest.TestCase):
    def test_forward_and_backward(self):
        values = forward(EXAMPLE, 2, 0.5)
        self.assertEqual((values["prediction"], values["loss"]), (1.5, 0.5))
        gradients = backward(EXAMPLE, 2, values)
        self.assertEqual((gradients["wa"], gradients["wb"], gradients["x"]), (4, -2, 1.5))
        for key in EXAMPLE:
            self.assertAlmostEqual(centered_difference(EXAMPLE, 2, 0.5, key, 0.01), gradients[key])

    def test_kink_and_target_change(self):
        kink = {**EXAMPLE, "wa": 0.5}
        self.assertEqual(backward(kink, 2, forward(kink, 2, 0.5))["wa"], 0)
        self.assertAlmostEqual(centered_difference(kink, 2, 0.5, "wa", 0.01), -1.96)
        self.assertEqual(backward(EXAMPLE, 2, forward(EXAMPLE, 2, 2.5))["wa"], -4)
