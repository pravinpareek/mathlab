"""Compare absolute and squared penalties and rescale a coefficient penalty."""

from math import copysign


def soft_threshold(target, strength):
    magnitude = max(0.0, abs(target) - strength)
    return copysign(magnitude, target) if magnitude else 0.0


def scaled_ridge(target, scale, strength, preserve_penalty=False):
    applied = strength * scale**2 if preserve_penalty else strength
    coefficient = scale * target / (scale**2 + applied)
    return coefficient, scale * coefficient


if __name__ == "__main__":
    for strength in (0, 2, 4):
        ridge, _ = scaled_ridge(4, 1, strength)
        print(f"Lambda {strength}: L1 {soft_threshold(4, strength):g}, L2 {ridge:g}")
    for preserve in (False, True):
        coefficient, prediction = scaled_ridge(4, 2, 1, preserve)
        label = "Adjusted" if preserve else "Fixed"
        print(f"{label} at scale 2: coefficient {coefficient:g}, prediction {prediction:g}")
