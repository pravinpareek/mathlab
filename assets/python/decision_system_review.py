"""Run a frozen routing evaluation and a compound operational stress."""

from math import ceil, floor, inf
from statistics import mean

CALIBRATION = [(40, 4), (40, 14), (20, 14)]
VALIDATION = [(30, 3), (20, 6), (10, 7), (10, 2), (20, 8), (10, 8)]
TEST = [(32, 2), (18, 4), (10, 8), (12, 1), (18, 5), (10, 7)]
BANDS = [errors / count for count, errors in CALIBRATION]


def rows(counts):
    return [(i >= 3, BANDS[i % 3], int(position < errors))
            for i, (count, errors) in enumerate(counts) for position in range(count)]


def score(cohort, threshold, miss_cost=6):
    review = [complex_case if threshold is None else probability >= threshold
              for complex_case, probability, _ in cohort]
    misses = sum(label for routed, (_, _, label) in zip(review, cohort) if not routed)
    losses = [1 if routed else miss_cost * label for routed, (_, _, label) in zip(review, cohort)]
    return sum(review), misses, losses


def choose_threshold(capacity):
    candidates = []
    for threshold in [inf, *reversed(BANDS)]:
        reviewed, _, losses = score(rows(VALIDATION), threshold)
        if reviewed <= capacity:
            candidates.append((sum(losses), reviewed, threshold))
    return min(candidates)


def bootstrap_interval(differences, seed=43, draws=1000):
    means = []
    length = len(differences)
    for _ in range(draws):
        total = 0
        for _ in differences:
            seed = (1664525 * seed + 1013904223) % (2**32)
            total += differences[seed * length // (2**32)]
        means.append(total / length)
    means.sort()

    def quantile(p):
        index = (len(means) - 1) * p
        low, high = floor(index), ceil(index)
        return means[low] + (index - low) * (means[high] - means[low])

    return quantile(.05), quantile(.95)


def compound_stress():
    routine = [row for row in rows(TEST) if not row[0]]
    complex_cases = [row for row in rows(TEST) if row[0]]
    routine_weight, complex_weight, total = .35, .65, 240
    routine_share = total * routine_weight / len(routine)
    complex_share = total * complex_weight / len(complex_cases)
    r_reviews, r_misses, _ = score(routine, .70)
    c_reviews, c_misses, _ = score(complex_cases, .70)
    _, _, baseline_routine = score(routine, None)
    baseline_cost = routine_share * sum(baseline_routine) + total * complex_weight
    reviews = routine_share * r_reviews + complex_share * c_reviews
    candidate_cost = reviews + 6 * (routine_share * r_misses + complex_share * c_misses * 2)
    return reviews, baseline_cost - candidate_cost


if __name__ == "__main__":
    print(f"Calibrated probabilities: {BANDS}")
    validation_cost, _, threshold = choose_threshold(45)
    print(f"Selected threshold: {threshold:.2f}; validation cost {validation_cost}")
    test = rows(TEST)
    baseline = score(test, None)[2]
    count, _, candidate = score(test, threshold)
    print(f"Held-out cost: baseline {sum(baseline)}, candidate {sum(candidate)}; candidate reviews {count}")
    differences = [a - b for a, b in zip(baseline, candidate)]
    lower, upper = bootstrap_interval(differences)
    print(f"Savings: {mean(differences):.3f} per case; 90% paired interval [{lower:.3f}, {upper:.3f}]")
    constant = sum(errors for _, errors in CALIBRATION) / sum(n for n, _ in CALIBRATION)
    brier = mean((prediction - y)**2 for _, prediction, y in test)
    baseline_brier = mean((constant - y)**2 for _, _, y in test)
    print(f"Held-out Brier: {brier:.4f} versus constant {baseline_brier:.4f}")
    reviews, savings = compound_stress()
    print(f"Compound stress: {reviews:.0f} reviews, savings {savings:.1f}")
