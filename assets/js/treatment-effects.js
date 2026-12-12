const observedUnits = Object.freeze([
  { id: "A", treatment: 1, observed: 8 },
  { id: "B", treatment: 1, observed: 6 },
  { id: "C", treatment: 0, observed: 5 },
  { id: "D", treatment: 0, observed: 3 },
].map(Object.freeze));

const completions = Object.freeze({ gain: 2, none: 0, harm: -1 });
const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;

export function completeCounterfactuals(world) {
  if (!Object.hasOwn(completions, world)) throw new RangeError("Expected a known example world");
  const effect = completions[world];
  const rows = observedUnits.map(unit => {
    const baseline = unit.observed - unit.treatment * effect;
    return { ...unit, potential: [baseline, baseline + effect] };
  });
  const observedContrast = average(rows.filter(unit => unit.treatment === 1).map(unit => unit.observed)) -
    average(rows.filter(unit => unit.treatment === 0).map(unit => unit.observed));
  return { rows, observedContrast, ate: average(rows.map(row => row.potential[1] - row.potential[0])) };
}

export function treatmentStandardization(targetHard, missingHardControl = false) {
  if (!Number.isFinite(targetHard) || targetHard < 0 || targetHard > 1) {
    throw new RangeError("Expected a target difficulty fraction between zero and one");
  }
  const rows = [
    { name: "Easy", weight: 1 - targetHard, treated: 6, control: 18, treatedMean: 14, controlMean: 10 },
    { name: "Hard", weight: targetHard, treated: 18, control: missingHardControl ? 0 : 6,
      treatedMean: 8, controlMean: missingHardControl ? null : 7 },
  ];
  const supported = rows.every(row => row.weight === 0 || (row.treated && row.control));
  const pooledMean = (count, mean) => rows.reduce((sum, row) => sum + row[count] * (row[mean] ?? 0), 0) /
    rows.reduce((sum, row) => sum + row[count], 0);
  const crude = pooledMean("treated", "treatedMean") - pooledMean("control", "controlMean");
  const adjusted = supported ? rows.filter(row => row.weight > 0).reduce((sum, row) =>
    sum + row.weight * (row.treatedMean - row.controlMean), 0) : null;
  return { rows, crude, adjusted, supported };
}
