"""Rank toy vectors by dot, cosine, or Euclidean distance."""

from math import dist, hypot


def normalize(vector):
    length = hypot(*vector)
    return tuple(value / length for value in vector) if length else None


def score(query, vector, metric):
    if not query or len(query) != len(vector):
        raise ValueError("Use aligned nonempty vectors.")
    if metric == "distance":
        return dist(query, vector)
    if metric == "cosine":
        query, vector = normalize(query), normalize(vector)
        if query is None or vector is None:
            return None
    elif metric != "dot":
        raise ValueError("Use dot, cosine, or distance.")
    return sum(x * y for x, y in zip(query, vector))


def rank(query, documents, metric):
    scored = [(name, score(query, vector, metric)) for name, vector in documents]
    valid = [entry for entry in scored if entry[1] is not None]
    return [name for name, _ in sorted(valid, key=lambda item: item[1], reverse=metric != "distance")]


if __name__ == "__main__":
    docs = [("guide", (1, 1)), ("handbook", (3, 1)), ("sign-in", (0, 2)), ("empty", (0, 0))]
    q = (1, 1)
    print("Dot ranking = " + ", ".join(rank(q, docs, "dot")))
    print("Cosine ranking = " + ", ".join(rank(q, docs, "cosine")))
    unit_docs = [(name, normalize(vector)) for name, vector in docs if any(vector)]
    print("Unit-distance ranking = " + ", ".join(rank(normalize(q), unit_docs, "distance")))
    print("Zero-query cosine ranking = " + (", ".join(rank((0, 0), docs, "cosine")) or "(empty)"))
