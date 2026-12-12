import { bootstrapPairedCosts } from "./paired-comparison.js";
import { evaluateProbabilities } from "./probability-calibration.js";
import { routeCost } from "./routing-decision.js";

const calibrationCounts = [[40, 4], [40, 14], [20, 14]];
export const calibratedBands = Object.freeze(calibrationCounts.map(([count, errors]) => errors / count));
const referenceProbability = calibrationCounts.reduce((sum, [, errors]) => sum + errors, 0) /
  calibrationCounts.reduce((sum, [count]) => sum + count, 0);
const validation = [[30, 3], [20, 6], [10, 7], [10, 2], [20, 8], [10, 8]];
const test = [[32, 2], [18, 4], [10, 8], [12, 1], [18, 5], [10, 7]];

function cases(counts) {
  return counts.flatMap(([count, errors], i) =>
    Array.from({ length: count }, (_, j) => ({
      band: i % 3, group: i < 3 ? "routine" : "complex",
      probability: calibratedBands[i % 3], label: Number(j < errors),
    })));
}

const validationCases = cases(validation);
const testCases = cases(test);

function score(records, threshold, missCost) {
  let reviews = 0;
  let missed = 0;
  const losses = records.map(row => {
    const review = threshold === null ? row.group === "complex" : row.probability >= threshold;
    reviews += Number(review);
    missed += Number(!review && row.label === 1);
    return routeCost(review, row.label, 1, missCost);
  });
  return { reviews, missed, losses, cost: losses.reduce((sum, value) => sum + value, 0) };
}

export function reviewDecisionSystem(capacity = 45) {
  if (!Number.isSafeInteger(capacity) || capacity < 0) throw new RangeError("Expected nonnegative review slots");
  const choices = [Infinity, ...[...calibratedBands].reverse()].map(threshold =>
    ({ threshold, ...score(validationCases, threshold, 6) }));
  const feasible = choices.filter(choice => choice.reviews <= capacity);
  const selected = feasible.reduce((best, choice) =>
    choice.cost < best.cost || (choice.cost === best.cost && choice.reviews < best.reviews) ? choice : best);
  const baseline = score(testCases, null, 6);
  const candidate = score(testCases, selected.threshold, 6);
  const pairs = baseline.losses.map((loss, i) => [loss, candidate.losses[i]]);
  const uncertainty = bootstrapPairedCosts(pairs, { repetitions: 1000, seed: 43 });
  const { brier, bins } = evaluateProbabilities(testCases, 10);
  const constantBrier = evaluateProbabilities(testCases.map(row =>
    ({ ...row, probability: referenceProbability })), 10).brier;
  return {
    choices, threshold: selected.threshold, baseline, candidate,
    savings: baseline.cost - candidate.cost, uncertainty,
    calibration: bins.filter(bin => bin.count), brier, constantBrier,
  };
}

export const capstoneScenarios = Object.freeze({
  nominal: Object.freeze({ volume: 100, complexShare: 0.4, complexMissMultiplier: 1 }),
  volume: Object.freeze({ volume: 240, complexShare: 0.4, complexMissMultiplier: 1 }),
  error: Object.freeze({ volume: 100, complexShare: 0.4, complexMissMultiplier: 2 }),
  combined: Object.freeze({ volume: 240, complexShare: 0.65, complexMissMultiplier: 2 }),
});

export function stressDecisionSystem(scenario, slots = 45, missCost = 6) {
  if (!Object.hasOwn(capstoneScenarios, scenario) || !Number.isSafeInteger(slots) || slots < 0 ||
      !Number.isFinite(missCost) || missCost < 0) throw new RangeError("Expected a scenario, integer slots, and nonnegative miss cost");
  const { volume, complexShare, complexMissMultiplier } = capstoneScenarios[scenario];
  const routine = testCases.filter(row => row.group === "routine");
  const complex = testCases.filter(row => row.group === "complex");
  const threshold = calibratedBands.at(-1);
  const baseline = score(routine, null, missCost);
  const newRoutine = score(routine, threshold, missCost);
  const newComplex = score(complex, threshold, missCost);
  const weightedTotal = (routineTotal, complexTotal) =>
    volume * ((1 - complexShare) * routineTotal / routine.length + complexShare * complexTotal / complex.length);
  const baselineReviews = volume * complexShare;
  const baselineCost = baselineReviews + weightedTotal(baseline.missed, 0) * missCost;
  const candidateReviews = weightedTotal(newRoutine.reviews, newComplex.reviews);
  const misses = weightedTotal(newRoutine.missed, newComplex.missed * complexMissMultiplier);
  const candidateCost = candidateReviews + misses * missCost;
  return {
    volume, baselineReviews, baselineCost, candidateReviews, candidateCost,
    savings: baselineCost - candidateCost, headroom: slots - candidateReviews,
  };
}
