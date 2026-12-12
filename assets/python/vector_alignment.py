"""Compare vector alignment with a dot product and cosine similarity."""

from math import acos, degrees, fsum, hypot, isfinite


def check_pair(a, b):
    if len(a) == 0 or len(a) != len(b) or not all(
        isfinite(value) for vector in (a, b) for value in vector
    ):
        raise ValueError("Use finite vectors with matching nonzero dimensions.")


def dot(a, b):
    check_pair(a, b)
    return fsum(left * right for left, right in zip(a, b))


def unit_direction(vector):
    largest = max(map(abs, vector))
    if largest == 0:
        return None
    scaled = [value / largest for value in vector]
    length = hypot(*scaled)
    return [value / length for value in scaled]


def cosine(a, b):
    check_pair(a, b)
    u, v = unit_direction(a), unit_direction(b)
    if u is None or v is None:
        return None
    return max(-1, min(1, dot(u, v)))


def angle_degrees(a, b):
    score = cosine(a, b)
    return None if score is None else degrees(acos(score))


if __name__ == "__main__":
    u, v = (3, 0), (3, 4)
    print(f"Dot product = {dot(u, v):g}")
    print(f"Cosine = {cosine(u, v):.3f}")
    print(f"Angle = {angle_degrees(u, v):.2f} degrees")
    print(f"Opposite direction cosine = {cosine(u, (-3, -4)):.3f}")
    print(f"Zero vector cosine = {cosine(u, (0, 0))}")
