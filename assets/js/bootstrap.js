import { quantilePosition } from "./sample-summaries.js";

export function meanOf(values) {
  if (!values.length) throw new RangeError("Use a nonempty sample.");
  return values.reduce((total, value) => total + value / values.length, 0);
}

export function resampleWithReplacement(units, random) {
  if (!units.length) throw new RangeError("Use a nonempty observed sample.");
  return Array.from({ length: units.length }, () => {
    const draw = random();
    if (!Number.isFinite(draw) || draw < 0 || draw >= 1) throw new RangeError("Draw a value in [0, 1).");
    return units[Math.floor(draw * units.length)];
  });
}

export function bootstrapReplicates(units, statistic, repetitions, random) {
  if (!Number.isSafeInteger(repetitions) || repetitions < 1) {
    throw new RangeError("Use a positive number of bootstrap resamples.");
  }
  const firstSample = resampleWithReplacement(units, random);
  const estimates = [statistic(firstSample)];
  for (let i = 1; i < repetitions; i++) estimates.push(statistic(resampleWithReplacement(units, random)));
  if (!estimates.every(Number.isFinite)) throw new RangeError("The statistic must return a finite number for every resample.");
  return { firstSample, estimates };
}

export function bootstrapPercentileInterval(estimates, level) {
  if (!Number.isFinite(level) || level <= 0 || level >= 1 || !estimates.length || !estimates.every(Number.isFinite)) {
    throw new RangeError("Use finite estimates and a confidence level strictly between zero and one.");
  }
  const ordered = [...estimates].sort((a, b) => a - b);
  const tail = (1 - level) / 2;
  return { lower: quantilePosition(ordered, tail).value, upper: quantilePosition(ordered, 1 - tail).value };
}
