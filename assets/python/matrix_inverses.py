"""Relate the 2 by 2 determinant to invertibility and sensitivity."""


def determinant(matrix):
    (a, b), (c, d) = matrix
    return a * d - b * c


def inverse(matrix):
    scale = determinant(matrix)
    if scale == 0:
        return None
    (a, b), (c, d) = matrix
    return ((d / scale, -b / scale), (-c / scale, a / scale))


def apply(matrix, vector):
    if not matrix or not vector or any(len(row) != len(vector) for row in matrix):
        raise ValueError("Use one column per input coordinate.")
    return tuple(sum(entry * value for entry, value in zip(row, vector)) for row in matrix)


def diagonal_condition(s, t):
    smaller = min(abs(s), abs(t))
    return float("inf") if smaller == 0 else max(abs(s), abs(t)) / smaller


def pair(vector):
    return "(" + ", ".join(f"{value:g}" for value in vector) + ")"


if __name__ == "__main__":
    sensor = ((2, 1), (1, 2))
    print(f"Sensor determinant = {determinant(sensor):g}")
    print(f"Recovered sensor inputs = {pair(apply(inverse(sensor), (7, 8)))}")
    error = 0.01
    for label, s, t in [("One axis", 1, 0.01), ("Both axes", 0.1, 0.1)]:
        map_matrix = ((s, 0), (0, t))
        measured = (s, t + error)
        recovered = apply(inverse(map_matrix), measured)
        print(f"{label}: determinant {determinant(map_matrix):g}, "
              f"condition {diagonal_condition(s, t):g}, recovered {pair(recovered)}")
