export const routingCases = Object.freeze([
  ["A", "routine", 0.90, 1, 4], ["B", "routine", 0.70, 0, 4],
  ["C", "routine", 0.50, 0, 7], ["D", "routine", 0.30, 0, 3],
  ["E", "routine", 0.20, 1, 12], ["F", "routine", 0.10, 0, 4],
  ["G", "complex", 0.85, 1, 5], ["H", "complex", 0.75, 1, 6],
  ["I", "complex", 0.55, 0, 10], ["J", "complex", 0.45, 1, 14],
  ["K", "complex", 0.25, 0, 5], ["L", "complex", 0.15, 0, 13],
].map(([id, group, score, label, releaseDay]) => Object.freeze({ id, group, score, label, releaseDay })));

export const legacyReview = row => row.group === "complex";

export function routeCost(review, label, reviewCost, missCost) {
  return review ? reviewCost : label * missCost;
}

export function compareRouting(records, { threshold = 0.7, cutoff = Infinity, reviewCost = 1, missCost = 6 } = {}) {
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1 ||
      ![reviewCost, missCost].every(cost => Number.isFinite(cost) && cost >= 0)) {
    throw new RangeError("Expected a routing threshold and nonnegative decision costs");
  }
  const rows = records.map(row => {
    const baseline = legacyReview(row);
    const candidate = row.score >= threshold;
    return { ...row, baseline, candidate };
  });
  const mature = rows.filter(row => row.releaseDay <= cutoff);
  const summarize = key => {
    const reviews = rows.filter(row => row[key]).length;
    const scoredReviews = mature.filter(row => row[key]).length;
    const misses = mature.filter(row => !row[key] && row.label === 1).length;
    return { reviews, scoredReviews, misses, cost: scoredReviews * reviewCost + misses * missCost };
  };
  const baseline = summarize("baseline");
  const candidate = summarize("candidate");
  return {
    rows: mature, pending: rows.length - mature.length, baseline, candidate,
    savings: baseline.cost - candidate.cost,
    lossDifferences: mature.map(row => routeCost(row.baseline, row.label, reviewCost, missCost) -
      routeCost(row.candidate, row.label, reviewCost, missCost)),
  };
}
