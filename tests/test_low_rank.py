import unittest

from assets.python.low_rank import squared_error, truncate


class LowRankTests(unittest.TestCase):
    def test_diagonal_tail(self):
        axes = ((1, 0), (0, 1))
        source = truncate(axes, (5, 2), axes, 2)
        self.assertEqual(source, ((5, 0), (0, 2)))
        self.assertEqual(squared_error(source, truncate(axes, (5, 2), axes, 1)), 4)
        self.assertEqual(squared_error(source, truncate(axes, (5, 2), axes, 0)), 29)

    def test_invalid_rank(self):
        with self.assertRaises(ValueError):
            truncate(((1,),), (1,), ((1,),), 2)
