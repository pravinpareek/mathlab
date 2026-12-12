import unittest

from assets.python.bandit_policies import simulate


class BanditTest(unittest.TestCase):
    def test_cross_language_replay(self):
        means = [0.35, 0.65, 0.45]
        for name, counts, reward, regret in [
            ("greedy", [3, 3, 54], 24, 11.7),
            ("epsilon", [4, 17, 39], 24, 9),
            ("ucb", [14, 18, 28], 25, 9.8),
        ]:
            pulls, actual, gap = simulate(means, 60, name, 7)
            self.assertEqual((pulls, actual), (counts, reward))
            self.assertAlmostEqual(gap, regret)

    def test_zero_epsilon_and_equal_means(self):
        means = [0.35, 0.65, 0.45]
        self.assertEqual(simulate(means, 60, "epsilon", 7, 0), simulate(means, 60, "greedy", 7))
        self.assertEqual(simulate([0.5, 0.5], 60, "ucb", 7)[2], 0)
