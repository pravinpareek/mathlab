from itertools import product
from unittest import TestCase

from assets.python.logic_quantifiers import audit_receipts, implies


class LogicQuantifierTests(TestCase):
    def test_implication_truth_table_and_contrapositive(self):
        for p, q in product((True, False), repeat=2):
            with self.subTest(p=p, q=q):
                self.assertEqual(implies(p, q), (p, q) != (True, False))
                self.assertEqual(implies(p, q), implies(not q, not p))

    def test_only_completed_jobs_are_in_scope(self):
        jobs = [("J1", True, True), ("J2", False, True), ("J3", True, False)]
        self.assertEqual(audit_receipts(jobs), (False, True, ["J3"]))
        self.assertEqual(audit_receipts(jobs[:2] + [("J3", True, True)]), (True, True, []))
        self.assertEqual(audit_receipts([("J3", True, False)]), (False, False, ["J3"]))

    def test_empty_domain_has_no_witness_or_counterexample(self):
        self.assertEqual(audit_receipts([]), (True, False, []))
        self.assertEqual(audit_receipts([("J1", False, True)]), (True, False, []))
