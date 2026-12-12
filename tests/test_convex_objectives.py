import unittest

from assets.python.convex_objectives import bowl, chord, search, two_wells


class ConvexObjectivesTests(unittest.TestCase):
    def test_chords(self):
        self.assertEqual(chord(bowl, -1, 2, 0.5), (0.25, 2.5))
        self.assertEqual(chord(two_wells, -1, 2, 0.5), (2.25, 0.5))

    def test_local_search(self):
        self.assertEqual(search(two_wells, -1.75), (-1, 1))
        self.assertEqual(search(two_wells, 1.25), (2, 0))
        self.assertEqual(search(bowl, -1.75), (0, 0))
