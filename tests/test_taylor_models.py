import unittest

from assets.python.taylor_models import cubic, mixed_cubic, models


class TaylorModelTests(unittest.TestCase):
    def test_cubic_remainder(self):
        for h in (-0.5, 0.25, 0.5, 1):
            first, second = models(1, (2,), ((2,),), (h,))
            self.assertEqual(cubic(h) - first, h*h + h**3)
            self.assertEqual(cubic(h) - second, h**3)

    def test_mixed_terms(self):
        first, second = models(1, (2, -1), ((2, 1), (1, 4)), (0.5, 0.5))
        self.assertEqual((first, second), (1.5, 2.5))
        self.assertEqual(mixed_cubic(0.5, 0.5) - second, 0.125)
