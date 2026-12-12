function totalWeight(outcomes) {
  let total = 0;
  for (const { weight } of outcomes) {
    if (!Number.isFinite(weight) || weight < 0) throw new RangeError("Use finite, nonnegative weights.");
    total += weight;
  }
  if (!Number.isFinite(total)) throw new RangeError("The total weight must be finite.");
  return total;
}

export function eventMass(outcomes, includes) {
  const total = totalWeight(outcomes);
  let selectedWeight = 0;
  for (const { value, weight } of outcomes) {
    if (includes(value)) selectedWeight += weight;
  }
  return { selectedWeight, totalWeight: total, probability: total ? selectedWeight / total : null };
}

export function drawOutcome(outcomes, random = Math.random) {
  const total = totalWeight(outcomes);
  if (total === 0) throw new RangeError("At least one outcome must have positive weight.");
  const proportion = random();
  if (!Number.isFinite(proportion) || proportion < 0 || proportion >= 1) {
    throw new RangeError("A random draw must be in [0, 1).");
  }
  const threshold = proportion * total;
  let cumulative = 0;
  let lastPositive;
  for (const { value, weight } of outcomes) {
    cumulative += weight;
    if (weight > 0) {
      lastPositive = value;
      if (threshold < cumulative) return value;
    }
  }
  return lastPositive;
}

const faces = [1, 2, 3, 4, 5, 6];
export const fairDiceOutcomes = faces.flatMap(first => faces.map(second => ({
  value: { first, second }, weight: 1,
})));

export function diceEvent(event, target) {
  const a = ({ first, second }) => first + second === target;
  const b = ({ first }) => first % 2 === 0;
  const events = {
    a,
    b,
    both: pair => a(pair) && b(pair),
    either: pair => a(pair) || b(pair),
    complement: pair => !a(pair),
  };
  return events[event];
}
