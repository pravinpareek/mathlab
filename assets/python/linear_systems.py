"""Reduce an integer or rational linear system with exact arithmetic."""

from fractions import Fraction


def solve(matrix, target):
    if not matrix or not matrix[0] or len(matrix) != len(target):
        raise ValueError("Use a nonempty matrix with one target per row.")
    width = len(matrix[0])
    if any(len(row) != width for row in matrix):
        raise ValueError("Every row must have the same width.")
    rows = [[Fraction(value) for value in (*row, rhs)] for row, rhs in zip(matrix, target)]
    pivot_row = 0
    for column in range(width):
        next_row = next((i for i in range(pivot_row, len(rows)) if rows[i][column]), None)
        if next_row is None:
            continue
        rows[pivot_row], rows[next_row] = rows[next_row], rows[pivot_row]
        pivot = rows[pivot_row][column]
        rows[pivot_row] = [value / pivot for value in rows[pivot_row]]
        for i, row in enumerate(rows):
            if i != pivot_row and row[column]:
                rows[i] = [value - row[column] * above for value, above in zip(row, rows[pivot_row])]
        pivot_row += 1
    if any(not any(row[:-1]) and row[-1] for row in rows):
        return "none", None
    if pivot_row < width:
        return "infinite", None
    return "unique", tuple(row[-1] for row in rows[:width])


if __name__ == "__main__":
    for label, matrix, target in [
        ("Swapped system", ((0, 1), (2, 1)), (2, 8)),
        ("Fractional case", ((2, 1), (1, -1)), (4, 1)),
        ("Redundant case", ((1, 1), (2, 2)), (4, 8)),
        ("Contradiction", ((1, 1), (2, 2)), (4, 6)),
    ]:
        kind, solution = solve(matrix, target)
        values = " (" + ", ".join(map(str, solution)) + ")" if solution is not None else ""
        print(f"{label}: {kind}{values}")
