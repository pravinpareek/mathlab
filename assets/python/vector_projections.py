"""Find the closest point on a line through the origin."""

from math import fsum, isfinite


def dot(a, b):
    return fsum(left * right for left, right in zip(a, b))


def project_onto(vector, direction):
    if len(vector) == 0 or len(vector) != len(direction) or not all(
        isfinite(value) for values in (vector, direction) for value in values
    ):
        raise ValueError("Use finite vectors with matching nonzero dimensions.")
    largest = max(map(abs, direction))
    if largest == 0:
        return None
    # Rescale the direction to keep its squared length representable.
    scaled = tuple(value / largest for value in direction)
    weight = dot(vector, scaled) / dot(scaled, scaled)
    projection = tuple(weight * value for value in scaled)
    residual = tuple(value - projected for value, projected in zip(vector, projection))
    return weight / largest, projection, residual


if __name__ == "__main__":
    v, u = (3, 4), (1, 1)
    coefficient, projection, residual = project_onto(v, u)
    print(f"Coefficient = {coefficient:g}")
    print(f"Projection = {projection}")
    print(f"Residual = {residual}")
    print(f"Residual dot direction = {dot(residual, u):g}")
    second_target, trial = (2, 4), (1, 1)
    trial_error = tuple(value - candidate for value, candidate in zip(second_target, trial))
    _, _, closest_error = project_onto(second_target, u)
    print(f"Trial squared error = {dot(trial_error, trial_error):g}")
    print(f"Minimum squared error = {dot(closest_error, closest_error):g}")
