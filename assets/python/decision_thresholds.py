"""Sweep binary decision thresholds and evaluate a staffing constraint."""

from math import inf

EXAMPLES = [
    (0.95, 1), (0.85, 1), (0.85, 0), (0.75, 0), (0.65, 1), (0.55, 0),
    (0.55, 0), (0.45, 1), (0.45, 0), (0.30, 0), (0.30, 0),
]


def sweep(examples):
    for threshold in [inf, *sorted({score for score, _ in examples}, reverse=True)]:
        tp = sum(score >= threshold and label == 1 for score, label in examples)
        fp = sum(score >= threshold and label == 0 for score, label in examples)
        positives = sum(label for _, label in examples)
        yield threshold, tp, fp, positives - tp, len(examples) - positives - fp


def pairwise_auc(examples):
    positives = [score for score, label in examples if label == 1]
    negatives = [score for score, label in examples if label == 0]
    if not positives or not negatives:
        return None
    return sum((p > n) + 0.5 * (p == n) for p in positives for n in negatives) / (len(positives) * len(negatives))


def average_precision(points):
    previous_tp = 0
    result = 0
    for _, tp, fp, fn, _ in points:
        if tp + fn == 0:
            return None
        if tp > previous_tp:
            result += (tp - previous_tp) / (tp + fn) * tp / (tp + fp)
        previous_tp = tp
    return result


def choose_threshold(points, capacity, miss_cost):
    candidates = [(fp + miss_cost * fn, tp + fp, threshold)
                  for threshold, tp, fp, fn, _ in points if tp + fp <= capacity]
    return min(candidates)


if __name__ == "__main__":
    points = list(sweep(EXAMPLES))
    _, tp, fp, fn, tn = next(row for row in points if row[0] == 0.85)
    print(f"At 0.85: TP {tp}, FP {fp}, FN {fn}, TN {tn}")
    print(f"ROC AUC {pairwise_auc(EXAMPLES):.3f}, average precision {average_precision(points):.3f}")
    for capacity in [5, 4]:
        cost, queue, threshold = choose_threshold(points, capacity, 4)
        print(f"Capacity {capacity}: threshold {threshold:.2f}, queue {queue}, cost {cost}")
