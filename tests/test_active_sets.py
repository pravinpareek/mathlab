import unittest

from assets.python.active_sets import active_constraints, project


class ActiveSetTests(unittest.TestCase):
    def test_budget_transition(self):
        self.assertEqual(project(4, 3, 5), ((3, 2), (1, 0, 0)))
        self.assertEqual(active_constraints((4, 3), 7), ["budget"])
        self.assertEqual(project(4, 3, 7), ((4, 3), (0, 0, 0)))
        self.assertEqual(active_constraints((4, 3), 8), [])

    def test_corners_and_stationarity(self):
        self.assertEqual(project(6, 1, 3), ((3, 0), (3, 0, 2)))
        self.assertEqual(project(1, 6, 3), ((0, 3), (3, 2, 0)))
        self.assertEqual(project(-2, -1, 3), ((0, 0), (0, 2, 1)))
        point, (cap, floor_x, floor_y) = project(2.7, -1.3, 1.5)
        x, y = point
        self.assertAlmostEqual(x - 2.7 + cap - floor_x, 0)
        self.assertAlmostEqual(y + 1.3 + cap - floor_y, 0)
        self.assertAlmostEqual(x + y, 1.5)
