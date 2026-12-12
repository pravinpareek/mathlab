"""Compare case-mix adjustment with selection on an alarm archive."""

from itertools import product


def workflow_rates(new_hard, baseline_hard):
    return (1 - new_hard) * 0.9 + new_hard * 0.6, (1 - baseline_hard) * 0.8 + baseline_hard * 0.5


def b_rates(archive_only):
    cases = [(a, b) for a, b in product([0, 1], repeat=2) if not archive_only or a or b]
    results = []
    for a in [0, 1]:
        group = [b for row_a, b in cases if a == row_a]
        results.append(sum(group) / len(group))
    return tuple(results)


if __name__ == "__main__":
    for name, new_hard, baseline_hard in [("Pooled", .8, .2), ("Common mix", .5, .5)]:
        new, old = workflow_rates(new_hard, baseline_hard)
        print(f"{name}: workflow {new:.2f}, baseline {old:.2f}, difference {new-old:+.2f}")
    for name, archived in [("All incidents", False), ("Archived only", True)]:
        off, on = b_rates(archived)
        print(f"{name}: B rates {off:.2f} and {on:.2f}")
