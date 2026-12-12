export function lossTail(outcomes, fraction) {
  if (!(fraction > 0 && fraction < 1) || !outcomes.every(({ value, weight }) => Number.isFinite(value) && Number.isFinite(weight) && weight >= 0)) {
    throw new RangeError("Use finite losses, nonnegative weights, and a tail fraction strictly between zero and one.");
  }
  const ordered = outcomes.filter(row => row.weight > 0).sort((a, b) => a.value - b.value);
  const total = ordered.reduce((sum, row) => sum + row.weight, 0);
  if (!(total > 0) || !Number.isFinite(total)) throw new RangeError("Use a positive finite total weight.");
  const mass = total * fraction;
  const cutoffMass = total * (1 - fraction);
  let cumulative = 0;
  const boundary = ordered.find(row => {
    cumulative += row.weight;
    return cumulative >= cutoffMass;
  });

  let remaining = mass;
  let tailLoss = 0;
  const pieces = ordered.toReversed().map(row => {
    const included = Math.min(row.weight, remaining);
    remaining -= included;
    tailLoss += row.value * included;
    return { ...row, included };
  }).reverse();
  return { valueAtRisk: boundary.value, expectedShortfall: tailLoss / mass, mass, pieces };
}
