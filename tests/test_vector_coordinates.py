import unittest

from assets.python.vector_coordinates import displacement, endpoint, request_features


class VectorCoordinateTests(unittest.TestCase):
    def test_displacement_and_reconstruction(self):
        vector = displacement((-1, 1), (2, -1))
        self.assertEqual(vector, (3, -2))
        self.assertEqual(endpoint((1, 2), vector), (4, 0))
        with self.assertRaises(ValueError):
            displacement((1, 2), (3,))

    def test_common_feature_units(self):
        self.assertEqual(request_features(0.12, 2000, 1), (120, 2, 1))
        self.assertEqual(request_features(0.15, 1800, 2), (150, 1.8, 2))
