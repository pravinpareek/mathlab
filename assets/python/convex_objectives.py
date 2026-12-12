"""Check convex chords and compare local neighbor searches."""


def bowl(x):
    return x*x


def two_wells(x):
    return min((x + 1)**2 + 1, (x - 2)**2)


def chord(fn, a, b, weight):
    return fn((1 - weight)*a + weight*b), (1 - weight)*fn(a) + weight*fn(b)


def search(fn, x, step=0.25, max_updates=40):
    for _ in range(max_updates):
        candidate = min((x - step, x + step), key=fn)
        if fn(candidate) >= fn(x):
            break
        x = candidate
    return x, fn(x)


if __name__ == "__main__":
    for label, fn in (("Bowl", bowl), ("Two wells", two_wells)):
        value, height = chord(fn, -1, 2, 0.5)
        print(f"{label} at midpoint: function {value:g}, chord {height:g}")
    for start in (-1.75, 1.25):
        stop, cost = search(two_wells, start)
        print(f"Start {start:g}: stop {stop:g}, cost {cost:g}")
