"""Compute a decision brief and respect delayed outcome availability."""

from math import sqrt
from statistics import mean, stdev

RECORDS = [(39, .38), (41, .44), (58, -.05), (61, -.10), (56, .18), (46, .27)]


def follow_up():
    differences = [-1] * 14 + [0] * 44 + [1] * 62
    estimate = mean(differences)
    radius = 1.645 * stdev(differences) / sqrt(len(differences))
    return estimate, estimate - radius, estimate + radius


def alerts(cutoff, delay, slots):
    workload = next((day for day, (reviews, _) in enumerate(RECORDS, 1)
                     if day <= cutoff and reviews > slots), None)
    ready = [(day, savings) for day, (_, savings) in enumerate(RECORDS, 1) if day + delay <= cutoff]
    savings_alert = next((day + delay for (_, old), (day, value) in zip(ready, ready[1:])
                          if old < 0 and value < 0), None)
    return workload, savings_alert


if __name__ == "__main__":
    estimate, lower, upper = follow_up()
    print(f"Follow-up: mean {estimate:.3f}, 90% interval [{lower:.3f}, {upper:.3f}]")
    hurdle, stress, slots = .15, 80, 60
    evidence = "passes" if lower >= hurdle else "fails"
    print(f"Saving gate {evidence}; stress shortfall {max(0, stress - slots)} slots")
    workload, savings = alerts(6, 2, slots)
    print(f"Workload alert day {workload}; savings alert day {savings}")
