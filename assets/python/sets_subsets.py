"""Compare set expressions on a fixed population of record IDs."""


def segment_sets(universe: set[int], a: set[int], b: set[int]) -> dict[str, set[int]]:
    """Use Python sets to find the four regions and the inclusive union."""
    if not (a <= universe and b <= universe):
        raise ValueError("Both segments must be subsets of the universe.")
    either = a | b
    return {
        "a_only": a - b,
        "both": a & b,
        "b_only": b - a,
        "neither": universe - either,
        "either": either,
    }


def main() -> None:
    universe = set(range(101, 109))
    a = set([101, 102, 103, 104, 104])
    b = {103, 104, 105, 106}
    regions = segment_sets(universe, a, b)
    union_count = len(a) + len(b) - len(regions["both"])
    assert union_count == len(regions["either"])

    print("A:", sorted(a))
    print("Both:", sorted(regions["both"]))
    print("A only:", sorted(regions["a_only"]))
    print("Neither:", sorted(regions["neither"]))
    print("Either or both:", sorted(regions["either"]))
    print("Union count:", union_count)
    print("A is a subset of B:", a <= b)
    print("The empty set is a subset of A:", set() <= a)


if __name__ == "__main__":
    main()
