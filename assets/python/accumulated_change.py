"""Approximate an integral with samples and compute two-stage flow."""


def rectangle_sum(rate, start, stop, count, position):
    offsets = {"left": 0, "midpoint": 0.5, "right": 1}
    if count < 1 or stop < start or position not in offsets:
        raise ValueError("Choose an ordered interval, positive count, and sample position.")
    width = (stop - start) / count
    return sum(rate(start + (i + offsets[position]) * width) * width for i in range(count))


def flow(stop, outflow):
    if not 0 <= stop <= 4 or outflow < 0:
        raise ValueError("Use a stop time from zero to four and nonnegative outflow.")
    entered = 2 * min(2, stop)
    left = outflow * max(0, stop - 2)
    return entered - left, entered + left


if __name__ == "__main__":
    for rule in ("left", "midpoint", "right"):
        result = rectangle_sum(lambda t: t**2, 0, 2, 4, rule)
        print(f"Square with four {rule} samples = {result:g}")
    net, total = flow(4, 1)
    print(f"Signed example: net {net:g} L, total {total:g} L")
