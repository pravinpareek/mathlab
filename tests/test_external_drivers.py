import unittest

from assets.python.external_drivers import driver_as_of, scenario


class ExternalDriverTests(unittest.TestCase):
    def test_as_of_versions(self):
        versions = [(6, 14), (3, 11), (4, 13)]
        self.assertIsNone(driver_as_of(versions, 2))
        self.assertEqual(driver_as_of(versions, 3), (3, 11))
        self.assertEqual(driver_as_of(versions, 4), (4, 13))
        self.assertEqual(driver_as_of(versions + [(4, 12)], 4), (4, 12))

    def test_conditional_paths(self):
        self.assertEqual(scenario(40, 40, 0.5, 2, [3, 0, 0]), [40, 46, 43, 41.5])
        self.assertEqual(scenario(40, 40, 0.5, 2, [3, 3, 3]), [40, 46, 49, 50.5])
        self.assertEqual(scenario(40, 40, 0, -2, [0, 0, 3, 0]), [40, 40, 40, 34, 40])
