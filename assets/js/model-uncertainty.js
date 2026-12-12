import { weightedMean } from "./aggregation.js";
import { distributionMoments } from "./distribution-moments.js";

export function summarizeModelMixture(models) {
  const components = models.map(model => ({ ...distributionMoments(model.outcomes), weight: model.weight }));
  const mean = weightedMean(components.map(model => ({ value: model.mean, weight: model.weight })));
  if (mean === null) throw new RangeError("Give positive weight to at least one model.");
  const within = weightedMean(components.map(model => ({ value: model.variance, weight: model.weight })));
  const between = weightedMean(components.map(model => ({ value: (model.mean - mean) ** 2, weight: model.weight })));
  return { mean, within, between, variance: within + between };
}

export function mixtureDistribution(models) {
  const total = models.reduce((sum, model) => sum + model.weight, 0);
  const masses = new Map();
  for (const model of models) {
    if (model.weight === 0) continue;
    const conditionalTotal = model.outcomes.reduce((sum, row) => sum + row.weight, 0);
    for (const { value, weight } of model.outcomes) {
      const probability = model.weight / total * weight / conditionalTotal;
      masses.set(value, (masses.get(value) ?? 0) + probability);
    }
  }
  return [...masses].sort(([a], [b]) => a - b).map(([value, weight]) => ({ value, weight }));
}

export const capacityStressCases = Object.freeze([
  { id: "base", title: "Baseline", loss: 0, demandA: 100, demandB: 108 },
  { id: "surge", title: "Demand surge", loss: 0, demandA: 120, demandB: 138 },
  { id: "loss", title: "Capacity loss", loss: 20, demandA: 100, demandB: 108 },
  { id: "compound", title: "Surge and loss", loss: 20, demandA: 120, demandB: 138 },
]);

export function evaluateCapacityStress(capacity) {
  return capacityStressCases.map(row => {
    const available = capacity - row.loss;
    return { ...row, available, aHeadroom: available - row.demandA, bHeadroom: available - row.demandB };
  });
}
