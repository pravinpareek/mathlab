"""Train logistic regression on a toy split and evaluate the fixed model."""

from math import exp, hypot, log1p


TRAIN = [
    (-2, 0), (-1.5, 0), (-1, 0), (-0.5, 1), (0.5, 0),
    (1, 1), (1.5, 1), (2, 1), (2.5, 1),
]
VALIDATION = [
    (-2.1, 0), (-1.3, 0), (-0.9, 1), (-0.25, 0),
    (0.4, 1), (0.75, 0), (1.75, 1), (2.2, 1),
]
TEST = [
    (-2.4, 0), (-1.1, 0), (-0.75, 1), (0.2, 0),
    (0.6, 1), (1.1, 1), (1.8, 0), (2.4, 1),
]


def sigmoid(logit):
    if logit >= 0:
        return 1 / (1 + exp(-logit))
    exponential = exp(logit)
    return exponential / (1 + exponential)


def binary_log_loss(logit, label):
    signed = -logit if label == 1 else logit
    return max(0, signed) + log1p(exp(-abs(signed)))


def logit_gradient(logit, label):
    return -sigmoid(-logit) if label == 1 else sigmoid(logit)


def mean_log_loss(data, b, w):
    return sum(binary_log_loss(b + w * x, y) for x, y in data) / len(data)


def gradient(data, b, w):
    errors = [(x, logit_gradient(b + w * x, y)) for x, y in data]
    return sum(error for _, error in errors) / len(data), sum(x * error for x, error in errors) / len(data)


def fit(train, validation, step_size, steps):
    b, w = 0.0, 0.0
    history = []
    for epoch in range(steps + 1):
        db, dw = gradient(train, b, w)
        history.append((epoch, b, w, mean_log_loss(train, b, w), mean_log_loss(validation, b, w), hypot(db, dw)))
        b, w = b - step_size * db, w - step_size * dw
    return history


def confusion_counts(data, b, w, threshold):
    tp = fp = tn = fn = 0
    for x, label in data:
        positive = sigmoid(b + w * x) >= threshold
        tp += positive and label == 1
        fp += positive and label == 0
        tn += not positive and label == 0
        fn += not positive and label == 1
    return tp, fp, tn, fn


if __name__ == "__main__":
    history = fit(TRAIN, VALIDATION, step_size=0.75, steps=24)
    _, b1, w1, _, _, _ = history[1]
    epoch, b, w, train_loss, validation_loss, _ = min(history, key=lambda row: row[4])
    # Freeze the checkpoint and threshold before consulting the test records.
    threshold = 0.5
    tp, fp, tn, fn = confusion_counts(TEST, b, w, threshold)
    print(f"First update: b {b1:.6f}, w {w1:.6f}")
    print(f"Selected update {epoch}: train loss {train_loss:.6f}, validation loss {validation_loss:.6f}")
    print(f"Test log loss {mean_log_loss(TEST, b, w):.6f}")
    print(f"Test at {threshold:g}: TP {tp}, FP {fp}, TN {tn}, FN {fn}, accuracy {(tp + tn) / len(TEST):.1%}")
