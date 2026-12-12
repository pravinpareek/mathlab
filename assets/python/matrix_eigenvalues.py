"""Find real eigenvalues of a small map and check repeated scaling."""

from math import sqrt


def real_eigenvalues(matrix):
    (a, b), (c, d) = matrix
    discriminant = (a - d)**2 + 4 * b * c
    if discriminant < 0:
        return ()
    root = sqrt(discriminant)
    return (a + d + root) / 2, (a + d - root) / 2


def apply(matrix, vector):
    return tuple(sum(a * b for a, b in zip(row, vector)) for row in matrix)


def repeat(matrix, vector, steps):
    for _ in range(steps):
        vector = apply(matrix, vector)
    return vector


if __name__ == "__main__":
    a = ((2, 1), (1, 2))
    print(f"Real eigenvalues = {real_eigenvalues(a)}")
    print(f"Eigenvector images = {apply(a, (1, 1))}, {apply(a, (1, -1))}")
    mixer = ((0.75, 0.25), (0.25, 0.75))
    mixed = repeat(mixer, (4, 2), 3)
    assert mixed == (3 + 0.5**3, 3 - 0.5**3)
    print(f"After three mixing steps = {mixed}")
    print(f"Quarter-turn real eigenvalues = {real_eigenvalues(((0, -1), (1, 0)))}")
