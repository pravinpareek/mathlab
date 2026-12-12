"""Compute softmax and log-softmax without exponentiating raw logits."""

from math import exp, fsum, log


def shifted_exponentials(logits):
    largest = max(logits)
    shifted = [value - largest for value in logits]
    weights = [exp(value) for value in shifted]
    return shifted, weights, fsum(weights)


def softmax(logits):
    _, weights, total = shifted_exponentials(logits)
    return [weight / total for weight in weights]


def log_softmax(logits):
    shifted, _, total = shifted_exponentials(logits)
    log_total = log(total)
    return [value - log_total for value in shifted]


if __name__ == "__main__":
    for logits in [[2, 1, 0], [1002, 1001, 1000]]:
        print(f"Softmax {logits}: {[round(p, 6) for p in softmax(logits)]}")
    try:
        exp(1000)
    except OverflowError:
        print("Direct exp(1000): overflow")
    logits = [400, 0, -400]
    print(f"Last-class numeric probability: {softmax(logits)[-1]}")
    print(f"Stable last-class log loss: {-log_softmax(logits)[-1]:.1f} nats")
