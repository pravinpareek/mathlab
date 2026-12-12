"""Distinguish path-parameter rates from slopes per unit distance."""

from math import hypot


def rates(gradient, path):
    if len(gradient) != len(path) or not gradient:
        raise ValueError("Use matching nonempty coordinate lists.")
    parameter = sum(a*b for a, b in zip(gradient, path))
    length = hypot(*path)
    return parameter, parameter / length if length else None


if __name__ == "__main__":
    gradient = (3, 5)
    for path in ((3, 4), (6, 8), (-3, -4), (0, 0)):
        parameter, unit = rates(gradient, path)
        display = "undefined" if unit is None else f"{unit:g}"
        print(f"Path {path}: parameter {parameter:g}, unit {display}")
