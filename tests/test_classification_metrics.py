import unittest

from assets.python.classification_metrics import cohort, confusion_metrics


class ClassificationMetricsTest(unittest.TestCase):
    def test_metrics_and_empty_denominators(self):
        self.assertEqual(confusion_metrics(30, 20, 10, 140),
                         {"precision": 0.6, "recall": 0.75, "accuracy": 0.85, "f1": 2 / 3})
        self.assertIsNone(confusion_metrics(0, 0, 40, 160)["precision"])
        self.assertEqual(confusion_metrics(0, 0, 40, 160)["recall"], 0)
        self.assertIsNone(confusion_metrics(0, 0, 0, 160)["f1"])

    def test_prevalence_changes_precision_but_not_recall(self):
        self.assertEqual(confusion_metrics(*cohort(10))["precision"], 0.64)
        self.assertEqual(confusion_metrics(*cohort(1))["precision"], 80 / 575)
        self.assertEqual(confusion_metrics(*cohort(5))["accuracy"], 0.9425)
        self.assertEqual(confusion_metrics(*cohort(1))["recall"], 0.8)
