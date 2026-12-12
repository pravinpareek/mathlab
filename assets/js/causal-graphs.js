const isProbability = p => Number.isFinite(p) && p >= 0 && p <= 1;

export function confoundingExample(workflowHard, baselineHard, targetHard) {
  if (![workflowHard, baselineHard, targetHard].every(isProbability)) throw new RangeError("Expected three rates between zero and one");
  const mean = (hard, easyRate, hardRate) => (1 - hard) * easyRate + hard * hardRate;
  const crude = [mean(workflowHard, 0.9, 0.6), mean(baselineHard, 0.8, 0.5)];
  const standardized = [mean(targetHard, 0.9, 0.6), mean(targetHard, 0.8, 0.5)];
  return { crude, standardized, crudeDifference: crude[0] - crude[1], standardizedDifference: standardized[0] - standardized[1] };
}

export function selectionOnCommonEffect(aRate, bRate, selection) {
  if (![aRate, bRate].every(isProbability) || !["all", "or"].includes(selection)) {
    throw new RangeError("Expected event rates and either all cases or inclusive-OR selection");
  }
  const rows = [0, 1].map(a => {
    const mass = a ? aRate : 1 - aRate;
    const positiveB = mass * bRate;
    const negativeB = selection === "all" || a === 1 ? mass * (1 - bRate) : 0;
    const total = positiveB + negativeB;
    return { a, total, bGivenA: total === 0 ? null : positiveB / total };
  });
  return { rows, selected: rows.reduce((total, row) => total + row.total, 0) };
}
