"""Compare a frozen score rule with the incumbent review policy."""

CASES = [
    ("routine", .90, 1, 4), ("routine", .70, 0, 4), ("routine", .50, 0, 7),
    ("routine", .30, 0, 3), ("routine", .20, 1, 12), ("routine", .10, 0, 4),
    ("complex", .85, 1, 5), ("complex", .75, 1, 6), ("complex", .55, 0, 10),
    ("complex", .45, 1, 14), ("complex", .25, 0, 5), ("complex", .15, 0, 13),
]


def replay(threshold, cutoff):
    mature = [row for row in CASES if row[3] <= cutoff]

    def summarize(policy):
        reviews = sum(policy(row) for row in CASES)
        cost = sum(1 if policy(row) else 6 * row[2] for row in mature)
        return reviews, cost

    return len(mature), summarize(lambda row: row[0] == "complex"), summarize(lambda row: row[1] >= threshold)


if __name__ == "__main__":
    count, baseline, candidate = replay(.70, 7)
    print(f"Day 7: {count} scored, {len(CASES)-count} pending, savings per case {(baseline[1]-candidate[1])/count:.3f}")
    count, baseline, candidate = replay(.70, 14)
    print(f"Day 14: {count} scored, current cost {baseline[1]}, candidate cost {candidate[1]}")
    _, _, (reviews, cost) = replay(.45, 14)
    print(f"Cutoff 0.45: {reviews} reviews, cost {cost}, {'over' if reviews > 6 else 'within'} capacity")
