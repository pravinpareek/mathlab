"""Reconcile a total and two regions using weighted adjustments."""


def bottom_up(first, second):
    return first + second, first, second


def top_down(total, share):
    first = total * share
    return total, first, total - first


def reconcile(base, variances):
    total, first, second = base
    gap = total - first - second
    scale = sum(variances)
    return bottom_up(first + gap * variances[1] / scale, second + gap * variances[2] / scale)


if __name__ == "__main__":
    base = (120, 50, 40)
    for name, forecast in (
        ("Bottom-up", bottom_up(*base[1:])),
        ("Top-down", top_down(base[0], 0.6)),
        ("Equal weights", reconcile(base, (1, 1, 1))),
        ("Flexible total", reconcile(base, (4, 1, 1))),
    ):
        print(f"{name}: " + ", ".join(f"{value:g}" for value in forecast))
