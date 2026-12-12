import unittest

from assets.python.vector_alignment import angle_degrees, cosine, dot


class VectorAlignmentTests(unittest.TestCase):
    def test_component_products_and_validation(self):
        self.assertEqual(dot((2, -3), (4, 1)), 5)
        self.assertEqual(dot((200, -50), (1.5, 2)), 200)
        with self.assertRaises(ValueError):
            dot((1,), (1, 2))

    def test_cosine_angles_and_undefined_direction(self):
        u = (3, 0)
        self.assertAlmostEqual(cosine(u, (3, 4)), 0.6)
        self.assertAlmostEqual(cosine(u, (-6, -8)), -0.6)
        self.assertEqual(angle_degrees(u, (0, 4)), 90)
        self.assertEqual(angle_degrees(u, (5, 0)), 0)
        self.assertEqual(angle_degrees(u, (-5, 0)), 180)
        self.assertIsNone(cosine(u, (0, 0)))
        self.assertIsNone(angle_degrees((0, 0), u))
        self.assertAlmostEqual(cosine((1.7e308, 1.7e308), (1e-320, 1e-320)), 1)
