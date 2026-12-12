"""Compare three retrieval policies on five labeled support queries."""

from math import hypot
from re import findall


# Document identifier, indexed words, scope, and topic coordinates.
DOCUMENTS = (
    ("account", "close account delete profile", "account", (0, 0, 1)),
    ("annual", "cancel annual plan billing renewal", "annual", (1, 0, 0)),
    ("monthly", "stop monthly renewal cancel plan", "monthly", (1, 0, 0)),
    ("refund", "request refund payment charge", "refund", (0, 1, 0)),
    ("receipt", "download billing receipt invoice", "receipt", (0, 1, 0)),
    ("timing", "monthly renewal timing billing cutoff", "monthly", (1, 0, 0)),
)

# Query words, supplied scope, topic coordinates, and judged relevant identifiers.
QUERIES = (
    ("Stop monthly renewal", "monthly", (1, 0, 0), {"monthly", "timing"}),
    ("Reimburse my purchase", "refund", (0, 1, 0), {"refund"}),
    ("Get a payment statement", "receipt", (0, 1, 0), {"receipt"}),
    ("Delete profile", "account", (0, 0, 1), {"account"}),
    ("Change shipping address", None, (0, 0, 0), set()),
)


def words(text):
    return set(findall(r"[a-z]+", text.lower()))


def audit(query, policy, k):
    if k < 1 or policy not in ("words", "topic", "scope"):
        raise ValueError("Use a known policy and a positive depth.")
    text, scope, topic, relevant = query
    scores = []
    for name, terms, doc_scope, vector in DOCUMENTS:
        if policy == "scope" and doc_scope != scope:
            continue
        if policy == "words":
            value = len(words(text) & words(terms))
        else:
            denominator = hypot(*topic) * hypot(*vector)
            value = sum(a * b for a, b in zip(topic, vector)) / denominator if denominator else None
        if value is not None and value > 0:
            scores.append((name, value))
    result = [name for name, _ in sorted(scores, key=lambda item: item[1], reverse=True)[:k]]
    hits = len(set(result) & relevant)
    recall = hits / len(relevant) if relevant else None
    passes = hits == len(relevant) if relevant else not result
    return result, hits / k, recall, passes


if __name__ == "__main__":
    depth = 2
    for label, policy in (("Exact words", "words"), ("Topic cosine", "topic"), ("Scoped topic", "scope")):
        passed = sum(audit(query, policy, depth)[-1] for query in QUERIES)
        print(f"{label} at {depth}: {passed}/{len(QUERIES)} cases pass")
    _, precision, recall, _ = audit(QUERIES[0], "scope", 1)
    print(f"Monthly scoped at 1: precision {precision:g}, recall {recall:g}")
    _, _, recall, _ = audit(QUERIES[-1], "scope", depth)
    print("Unsupported scoped query: recall " + ("undefined" if recall is None else f"{recall:g}"))
