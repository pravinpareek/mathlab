from unittest import TestCase

from assets.python.proofs_counterexamples import even_sum_factor, first_counterexample, is_prime


class ProofCounterexampleTests(TestCase):
    def test_primality_and_odd_integer_counterexamples(self):
        def odd(n):
            return n % 2 != 0

        self.assertIsNone(first_counterexample(range(3, 9), odd, is_prime))
        self.assertEqual(first_counterexample(range(3, 10), odd, is_prime), 9)
        self.assertIsNone(first_counterexample(range(10, 15), odd, is_prime))
        self.assertEqual([n for n in range(2, 26) if is_prime(n)], [2, 3, 5, 7, 11, 13, 17, 19, 23])

    def test_counterexample_requires_the_hypothesis(self):
        self.assertIsNone(first_counterexample([0, 1], lambda n: n > 1, lambda n: False))
        self.assertEqual(first_counterexample([0], lambda n: n == 0, lambda n: False), 0)

    def test_even_sum_factors_with_zero_and_negative_inputs(self):
        for k, m in ((1, 3), (-3, 5), (0, -3), (-1, -1)):
            with self.subTest(k=k, m=m):
                self.assertEqual(even_sum_factor(k, m), k + m)
                self.assertEqual(2 * even_sum_factor(k, m), 2 * k + 2 * m)
