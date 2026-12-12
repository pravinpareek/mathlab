"""Build Taylor models and compare with the actual cubic values."""


def models(base, gradient, hessian, step):
    linear = base + sum(g*h for g, h in zip(gradient, step))
    correction = sum(step[i]*entry*step[j] for i, row in enumerate(hessian)
                     for j, entry in enumerate(row)) / 2
    return linear, linear + correction


def cubic(x):
    return 1 + 2*x + x*x + x**3


def mixed_cubic(x, y):
    return 1 + 2*x - y + x*x + x*y + 2*y*y + x*x*y


if __name__ == "__main__":
    first, second = models(1, (2,), ((2,),), (0.5,))
    print(f"Cubic at step 0.5: linear {first:g}, quadratic {second:g}, actual {cubic(0.5):g}")
    _, second = models(1, (2,), ((2,),), (0.25,))
    print(f"Cubic at step 0.25: quadratic error {cubic(0.25) - second:g}")
    first, second = models(1, (2, -1), ((2, 1), (1, 4)), (0.5, 0.5))
    print(f"Mixed step (0.5, 0.5): linear {first:g}, quadratic {second:g}, actual {mixed_cubic(0.5, 0.5):g}")
