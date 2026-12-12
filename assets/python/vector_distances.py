"""Compare norms after choosing meaningful reference scales."""

from math import hypot, isfinite


def distance(a, b, *, metric="l2", scales=None):
    if len(a) == 0 or len(a) != len(b) or not all(
        isfinite(value) for vector in (a, b) for value in vector
    ):
        raise ValueError("Use finite vectors with matching nonzero dimensions.")
    changes = [right - left for left, right in zip(a, b)]
    if scales is not None:
        if len(scales) != len(changes) or any(
            not isfinite(scale) or scale <= 0 for scale in scales
        ):
            raise ValueError("Use one positive, finite reference scale per coordinate.")
        changes = [change / scale for change, scale in zip(changes, scales)]
    if metric == "l1":
        return sum(map(abs, changes))
    if metric == "l2":
        return hypot(*changes)
    raise ValueError("Choose l1 or l2.")


if __name__ == "__main__":
    start, end = (-1, -1), (2, 3)
    print(f"Manhattan route = {distance(start, end, metric='l1'):g}")
    print(f"Euclidean route = {distance(start, end):g}")
    target, a, b = (100, 2), (130, 2.1), (105, 4)
    for latency in (20, 5):
        scales = (latency, 1)
        distances = [distance(target, point, scales=scales) for point in (a, b)]
        print(f"Distances at {latency} ms and 1 MB = {distances[0]:.3f}, {distances[1]:.3f}")
