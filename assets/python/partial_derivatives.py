"""Check slopes on coordinate slices of a two-input function."""


def value(x, y):
    return x**2 + x*y + 2*y**2


def partials(x, y):
    return 2*x + y, x + 4*y


def secants(x, y, step):
    if step == 0:
        raise ValueError("Use a nonzero step.")
    base = value(x, y)
    return (value(x + step, y) - base) / step, (value(x, y + step) - base) / step


def moves(x, y, dx, dy):
    base = value(x, y)
    separate_x = value(x + dx, y) - base
    separate_y = value(x, y + dy) - base
    joint = value(x + dx, y + dy) - base
    return separate_x, separate_y, joint, joint - separate_x - separate_y


if __name__ == "__main__":
    print(f"Partials at (1, 2): {partials(1, 2)}")
    left, right = secants(1, 2, 0.1)
    print(f"Slice secants with step 0.1: ({left:g}, {right:g})")
    a, b, joint, interaction = moves(1, 1, 0.5, 0.5)
    print(f"Separate changes: ({a:g}, {b:g})")
    print(f"Joint change: {joint:g}, interaction: {interaction:g}")
