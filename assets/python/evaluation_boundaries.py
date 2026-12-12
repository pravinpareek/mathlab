"""Audit splits using group membership and the time labels become available."""


def account_holdout(by_group):
    rows = [(group, visit, label) for group, label in enumerate([1, 0, 1, 0]) for visit in range(3)]

    def in_training(row):
        group, visit, _ = row
        return group < 2 if by_group else visit < 2

    training = [row for row in rows if in_training(row)]
    lookup = {group: label for group, _, label in training}
    held = [row for row in rows if not in_training(row)]
    overlap = len(lookup.keys() & {group for group, _, _ in held})
    # Both training layouts have a tied class balance, resolved as zero.
    correct = sum(lookup.get(group, 0) == label for group, _, label in held)
    return overlap, correct, len(held)


def ready_origins(origins, cutoff, horizon, delay):
    return [origin for origin in origins if origin + horizon + delay <= cutoff]


if __name__ == "__main__":
    for name, by_group in [("row", False), ("account", True)]:
        overlap, correct, count = account_holdout(by_group)
        print(f"By {name}: {overlap} accounts overlap, lookup {correct}/{count}")
    horizon, delay, test_start = 2, 1, 12
    print(f"Training ready: {ready_origins(range(1, 7), 7, horizon, delay)}")
    print(f"Validation ready: {ready_origins(range(7, test_start), test_start, horizon, delay)}")
    test = list(range(test_start, 16))
    print(f"Test origins: {test}, final label: day {test[-1] + horizon + delay}")
