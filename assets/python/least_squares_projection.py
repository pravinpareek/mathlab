"""Solve the normal equations for a nondegenerate line fit."""

from math import fsum


def fit_line(x, y):
    if not x or len(x) != len(y):
        raise ValueError("Use paired observations.")
    n = len(x)
    sx, sy = fsum(x), fsum(y)
    sxx = fsum(value**2 for value in x)
    sxy = fsum(a * b for a, b in zip(x, y))
    determinant = n * sxx - sx**2
    if determinant <= 0:
        raise ValueError("A unique slope needs a nonconstant input.")
    slope = (n * sxy - sx * sy) / determinant
    intercept = (sy - slope * sx) / n
    residual = tuple(value - (intercept + slope * a) for a, value in zip(x, y))
    orthogonality = fsum(residual), fsum(a * r for a, r in zip(x, residual))
    return (intercept, slope), residual, orthogonality, fsum(r**2 for r in residual)


if __name__ == "__main__":
    coefficients, residual, tests, error = fit_line((0, 1, 2), (1, 3, 2))
    print(f"Intercept and slope = {coefficients}")
    print(f"Residual = {residual}")
    print(f"Residual dot products = {tests}")
    print(f"Squared error = {error:g}")
