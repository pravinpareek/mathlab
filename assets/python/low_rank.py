"""Reconstruct a matrix from supplied orthonormal singular directions."""


def truncate(left, spectrum, right, rank):
    if not 0 <= rank <= len(spectrum) or len(left) != len(spectrum) or len(right) != len(spectrum):
        raise ValueError("Supply matching factors and a valid rank.")
    return tuple(
        tuple(sum(spectrum[k] * left[k][i] * right[k][j] for k in range(rank))
              for j in range(len(right[0])))
        for i in range(len(left[0]))
    )


def squared_error(source, reconstruction):
    return sum((a - b)**2 for row, fit in zip(source, reconstruction) for a, b in zip(row, fit))


if __name__ == "__main__":
    axes = ((.5, .5, .5, .5), (.5, .5, -.5, -.5), (.5, -.5, .5, -.5), (.5, -.5, -.5, .5))
    spectrum = (8, 4, 2, 1)
    source = truncate(axes, spectrum, axes, 4)
    for rank in (1, 2, 4):
        approximation = truncate(axes, spectrum, axes, rank)
        measured = squared_error(source, approximation)
        tail = sum(sigma**2 for sigma in spectrum[rank:])
        print(f"Rank {rank}: entrywise squared error {measured:g}, spectral tail {tail}")
