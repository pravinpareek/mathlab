import unittest

from assets.python.vector_distances import distance


class VectorDistanceTests(unittest.TestCase):
    def test_distances_and_scales(self):
        self.assertEqual(distance((-1, -1), (2, 3)), 5)
        self.assertEqual(distance((2, 3), (-1, -1), metric="l1"), 7)
        self.assertEqual(distance((1, 2), (1, 2)), 0)
        self.assertEqual(
            distance((30, 2), (0, 0), scales=(20, 1)),
            distance((0.03, 2), (0, 0), scales=(0.02, 1)),
        )
        a, b, target = (130, 2.1), (105, 4), (100, 2)
        self.assertLess(distance(a, target, scales=(20, 1)), distance(b, target, scales=(20, 1)))
        self.assertGreater(distance(a, target, scales=(5, 1)), distance(b, target, scales=(5, 1)))

    def test_invalid_dimensions_and_reference_scales(self):
        with self.assertRaises(ValueError):
            distance((0,), (1, 2))
        with self.assertRaises(ValueError):
            distance((1, 2), (3, 4), scales=(1, 0))
        with self.assertRaises(ValueError):
            distance((1, 2), (3, 4), scales=(1,))
