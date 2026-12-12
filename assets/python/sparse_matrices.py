"""Encode a dense example as compressed sparse rows."""


def encode_csr(matrix):
    if not matrix or not matrix[0] or any(len(row) != len(matrix[0]) for row in matrix):
        raise ValueError("Use a nonempty rectangular matrix.")
    values, columns, offsets = [], [], [0]
    for row in matrix:
        for j, value in enumerate(row):
            if value != 0:
                values.append(value)
                columns.append(j)
        offsets.append(len(values))
    return tuple(values), tuple(columns), tuple(offsets)


def multiply_csr(values, columns, offsets, vector):
    return tuple(sum(values[k] * vector[columns[k]] for k in range(start, end))
                 for start, end in zip(offsets, offsets[1:]))


def storage(rows, cols, nonzeros, b=4, i=4):
    return rows * cols * b, nonzeros * (b + i) + (rows + 1) * i


if __name__ == "__main__":
    matrix = ((0, 5, 0), (0, 0, 0), (-2, 0, 4))
    values, columns, offsets = encode_csr(matrix)
    print(f"Values = {values}")
    print(f"Columns = {columns}")
    print(f"Offsets = {offsets}")
    print(f"Product = {multiply_csr(values, columns, offsets, (2, 3, 5))}")
    dense, sparse = storage(3, 3, len(values))
    print(f"Dense bytes = {dense}, CSR bytes = {sparse}")
