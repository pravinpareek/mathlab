"""Check selective error and review workload for a two-group toy policy."""

ROUTINE = [(0.90, 1), (0.70, 0), (0.50, 0), (0.30, 0), (0.20, 1), (0.10, 0)]
COMPLEX = [(0.85, 1), (0.75, 1), (0.55, 0), (0.45, 1), (0.25, 0), (0.15, 0)]


def automated_counts(cases, low=.30, high=.70):
    automatic = [(score >= high, label) for score, label in cases if score < low or score >= high]
    return len(automatic), sum(prediction != label for prediction, label in automatic)


def projected_review(complex_share, compress):
    complex_cases = [((score + .50) / 2, label) for score, label in COMPLEX] if compress else COMPLEX
    routine_coverage = automated_counts(ROUTINE)[0] / len(ROUTINE)
    complex_coverage = automated_counts(complex_cases)[0] / len(complex_cases)
    return 120 * (1 - (1 - complex_share) * routine_coverage - complex_share * complex_coverage)


if __name__ == "__main__":
    auto, errors = automated_counts(ROUTINE + COMPLEX)
    print(f"Complete case counts: auto {auto}/12, errors {errors}/{auto}, reviews {12-auto}")
    auto_r, err_r = automated_counts(ROUTINE)
    auto_c, err_c = automated_counts(COMPLEX)
    print(f"Routine: errors {err_r}/{auto_r}, complex: errors {err_c}/{auto_c}")
    print(f"Complex zero-error Wilson upper bound: {1.96**2 / (auto_c+1.96**2):.3f}")
    print(f"Projected reviews at half-complex mix: base {projected_review(.5, False):.0f}, "
          f"stress {projected_review(.5, True):.0f}")
