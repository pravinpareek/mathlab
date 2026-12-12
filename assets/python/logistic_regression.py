"""Evaluate logistic probabilities, binary log losses, and score gradients."""

from math import exp, log, log1p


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


if __name__ == "__main__":
    for y in (0, 1):
        z = log(3)
        print(f"Label {y}: p {sigmoid(z):g}, loss {binary_log_loss(z, y):.6f}, slope {logit_gradient(z, y):g}")
    print(f"Wrong at score 1000: loss {binary_log_loss(1000, 0):g}")
    print(f"Correct at score -1000: loss {binary_log_loss(-1000, 0):g}")
