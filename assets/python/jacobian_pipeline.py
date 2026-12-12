"""Use Jacobians to predict changes through a two-stage map."""


def apply(matrix, vector):
    return tuple(sum(a*b for a, b in zip(row, vector)) for row in matrix)


def compose(outer, inner):
    columns = tuple(zip(*inner))
    return tuple(zip(*(apply(outer, column) for column in columns)))


def pipeline(x, y):
    return x + y + y*y, x - y - y*y


def jacobian(y):
    return compose(((1, 0, 1), (0, 1, -1)), ((1, 1), (1, -1), (0, 2*y)))


if __name__ == "__main__":
    x, y, h = 1, 2, 0.1
    matrix = jacobian(y)
    exact = tuple(new - old for new, old in zip(pipeline(x, y + h), pipeline(x, y)))
    print(f"Composite at (1, 2): {matrix}")
    print(f"Linear y-step 0.1: {apply(matrix, (0, h))}")
    print(f"Actual y-step 0.1: {tuple(round(value, 5) for value in exact)}")
