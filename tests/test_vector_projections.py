import unittest

from assets.python.vector_projections import dot, project_onto


class VectorProjectionTests(unittest.TestCase):
    def test_parallel_component_and_residual(self):
        self.assertEqual(project_onto((3, 4), (1, 1)), (3.5, (3.5, 3.5), (-0.5, 0.5)))
        self.assertEqual(project_onto((3, 4), (-1, -1)), (-3.5, (3.5, 3.5), (-0.5, 0.5)))
        self.assertEqual(project_onto((3, 4), (2, 0)), (1.5, (3, 0), (0, 4)))
        self.assertIsNone(project_onto((3, 4), (0, 0)))
        with self.assertRaises(ValueError):
            project_onto((1, 2), (1,))

    def test_nearest_point_verification(self):
        u, v = (1, 1), (2, 4)
        coefficient, _, residual = project_onto(v, u)
        self.assertEqual(coefficient, 3)
        self.assertEqual(dot(u, residual), 0)
        self.assertEqual(dot(residual, residual), 2)
        for trial in (-1, 1, 2, 3, 4):
            error = tuple(value - trial * axis for value, axis in zip(v, u))
            self.assertEqual(dot(error, error), 2 + 2 * (coefficient - trial) ** 2)
