import { bootstrapPercentileInterval, bootstrapReplicates, meanOf, resampleWithReplacement } from "./bootstrap.js";
import { compareRouting, routeCost, routingCases } from "./routing-decision.js";
import { seededRandom } from "./simulation-random.js";

export const routingLossPairs = Object.freeze(compareRouting(routingCases).rows.map(row =>
  Object.freeze([routeCost(row.baseline, row.label, 1, 6), routeCost(row.candidate, row.label, 1, 6)])));
export const customerDifferences = Object.freeze([-1, 0, 1, 3].map(value => Object.freeze([value, value, value])));

export function bootstrapPairedCosts(pairs, { seed = 17, repetitions = 500, level = 0.9, mode = "paired" } = {}) {
  if (!["paired", "independent"].includes(mode) || !Number.isSafeInteger(repetitions) || repetitions < 1 || !pairs.length) {
    throw new RangeError("Expected pairs, a positive resample count, and a resampling mode");
  }
  const random = seededRandom(seed);
  const difference = sample => meanOf(sample.map(([baseline, candidate]) => baseline - candidate));
  const estimates = mode === "paired" ? bootstrapReplicates(pairs, difference, repetitions, random).estimates
    : Array.from({ length: repetitions }, () => {
      const baseline = meanOf(resampleWithReplacement(pairs, random).map(pair => pair[0]));
      const candidate = meanOf(resampleWithReplacement(pairs, random).map(pair => pair[1]));
      return baseline - candidate;
    });
  return { estimate: difference(pairs), estimates, ...bootstrapPercentileInterval(estimates, level) };
}

export function bootstrapCustomerCosts(clusters, { seed = 17, repetitions = 500, level = 0.9, mode = "cluster" } = {}) {
  if (!["cluster", "ticket"].includes(mode) || !clusters.length || clusters.some(values => !values.length)) {
    throw new RangeError("Expected nonempty customer clusters and a resampling unit");
  }
  const tickets = clusters.flat();
  const units = mode === "cluster" ? clusters : tickets;
  const statistic = mode === "cluster" ? sample => meanOf(sample.flat()) : meanOf;
  const { estimates } = bootstrapReplicates(units, statistic, repetitions, seededRandom(seed));
  return { estimate: meanOf(tickets), estimates, ...bootstrapPercentileInterval(estimates, level) };
}
