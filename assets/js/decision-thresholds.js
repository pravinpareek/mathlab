import { classificationMetrics } from "./classification-metrics.js";

export const thresholdExamples = Object.freeze([
  [0.95, 1], [0.85, 1], [0.85, 0], [0.75, 0], [0.65, 1],
  [0.55, 0], [0.55, 0], [0.45, 1], [0.45, 0], [0.30, 0], [0.30, 0],
].map(Object.freeze));

export function sweepThresholds(examples) {
  if (!examples.length || examples.some(([score, label]) => !Number.isFinite(score) || (label !== 0 && label !== 1))) {
    throw new RangeError("Expected a nonempty list of finite scores and binary labels");
  }
  const groups = new Map();
  let positives = 0;
  for (const [score, label] of examples) {
    if (!groups.has(score)) groups.set(score, { positive: 0, negative: 0 });
    const group = groups.get(score);
    if (label === 1) group.positive++;
    else group.negative++;
    positives += label;
  }
  const negatives = examples.length - positives;
  const row = (threshold, tp, fp) => {
    const counts = { tp, fp, fn: positives - tp, tn: negatives - fp };
    return { threshold, flagged: tp + fp, ...counts, ...classificationMetrics(counts) };
  };
  const points = [row(Infinity, 0, 0)];
  for (const [threshold, group] of [...groups].sort(([a], [b]) => b - a)) {
    const previous = points.at(-1);
    points.push(row(threshold, previous.tp + group.positive, previous.fp + group.negative));
  }
  return points;
}

export function summarizeRanking(points) {
  if (!points.length) throw new RangeError("Expected at least one operating point");
  const hasPositives = points[0].recall !== null;
  const hasBothClasses = hasPositives && points[0].falsePositiveRate !== null;
  let rocArea = hasBothClasses ? 0 : null;
  let averagePrecision = hasPositives ? 0 : null;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (hasBothClasses) rocArea += (b.falsePositiveRate - a.falsePositiveRate) * (b.recall + a.recall) / 2;
    if (hasPositives) averagePrecision += (b.recall - a.recall) * b.precision;
  }
  return { rocArea, averagePrecision };
}

export function thresholdCosts(points, capacity, falseNegativeCost, falsePositiveCost = 1) {
  if (!points.length || !Number.isInteger(capacity) || capacity < 0 ||
      ![falseNegativeCost, falsePositiveCost].every(cost => Number.isFinite(cost) && cost >= 0)) {
    throw new RangeError("Expected operating points, a nonnegative integer capacity, and nonnegative costs");
  }
  const evaluated = points.map(point => ({
    ...point,
    cost: point.fn * falseNegativeCost + point.fp * falsePositiveCost,
    feasible: point.flagged <= capacity,
  }));
  const best = evaluated.filter(point => point.feasible).reduce((a, b) =>
    b.cost < a.cost || (b.cost === a.cost && b.flagged < a.flagged) ? b : a, evaluated[0]);
  return { evaluated, best };
}
