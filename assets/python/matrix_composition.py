"""Combine matrix maps by applying the right factor first."""


def apply_matrix(matrix, vector):
    if not matrix or not vector or any(len(row) != len(vector) for row in matrix):
        raise ValueError("Use one column per input coordinate.")
    return tuple(sum(weight * value for weight, value in zip(row, vector)) for row in matrix)


def multiply(left, right):
    if not right or not right[0] or any(len(row) != len(right[0]) for row in right):
        raise ValueError("Use a nonempty rectangular right factor.")
    columns = tuple(apply_matrix(left, column) for column in zip(*right))
    return tuple(zip(*columns))


if __name__ == "__main__":
    a, b = ((1, 1), (0, 1)), ((0, -1), (1, 0))
    vector = (2, 1)
    print(f"A then B = {apply_matrix(multiply(b, a), vector)}")
    print(f"B then A = {apply_matrix(multiply(a, b), vector)}")
    feature_map, score_map = ((1, 0), (0, 1), (1, 1)), ((1, 2, -1),)
    product = multiply(score_map, feature_map)
    print(f"Rectangular product = {product}")
    print(f"Rectangular output = {apply_matrix(product, vector)}")
