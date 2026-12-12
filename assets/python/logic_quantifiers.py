"""Evaluate logical claims over a finite list of job records."""


def implies(p: bool, q: bool) -> bool:
    return not p or q


def audit_receipts(jobs: list[tuple[str, bool, bool]]) -> tuple[bool, bool, list[str]]:
    """Each row contains a job ID, a completion flag, and a receipt flag."""
    complete = [(job_id, receipt) for job_id, done, receipt in jobs if done]
    every_complete_has_receipt = all(receipt for _, receipt in complete)
    some_complete_has_receipt = any(receipt for _, receipt in complete)
    counterexamples = [job_id for job_id, receipt in complete if not receipt]
    return every_complete_has_receipt, some_complete_has_receipt, counterexamples


def main() -> None:
    jobs = [("J1", True, True), ("J2", False, True), ("J3", True, False)]
    all_ok, some_ok, violations = audit_receipts(jobs)
    assert all_ok == all(implies(done, receipt) for _, done, receipt in jobs)
    assert (not all_ok) == bool(violations)
    print("All completed jobs have a receipt:", all_ok)
    print("Some completed job has a receipt:", some_ok)
    print("Completed jobs missing a receipt:", ", ".join(violations))

    empty_all, empty_some, _ = audit_receipts([])
    print("Empty scope | all:", empty_all, "| some:", empty_some)


if __name__ == "__main__":
    main()
