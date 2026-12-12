function requireProbability(probability) {
  if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
    throw new RangeError("Expected a probability between zero and one");
  }
}

export function binaryLosses(probability, label) {
  requireProbability(probability);
  if (label !== 0 && label !== 1) throw new RangeError("Expected a binary label");
  if (probability === label) return { brier: 0, logLoss: 0 };
  return {
    brier: (probability - label) ** 2,
    logLoss: label === 1 ? -Math.log(probability) : -Math.log1p(-probability),
  };
}

export function expectedBinaryLosses(probability, eventRate) {
  requireProbability(eventRate);
  if (eventRate === 0 || eventRate === 1) return binaryLosses(probability, eventRate);
  const positive = binaryLosses(probability, 1);
  const negative = binaryLosses(probability, 0);
  return {
    brier: eventRate * positive.brier + (1 - eventRate) * negative.brier,
    logLoss: eventRate * positive.logLoss + (1 - eventRate) * negative.logLoss,
  };
}

export function evaluateProbabilities(examples, binCount) {
  if (!examples.length || !Number.isInteger(binCount) || binCount < 1) {
    throw new RangeError("Expected examples and a positive number of bins");
  }
  const totals = Array.from({ length: binCount }, () => ({ count: 0, sumProbability: 0, positives: 0 }));
  const loss = { brier: 0, logLoss: 0 };
  for (const { probability, label } of examples) {
    const current = binaryLosses(probability, label);
    loss.brier += current.brier;
    loss.logLoss += current.logLoss;
    const index = Math.min(binCount - 1, Math.floor(probability * binCount));
    totals[index].count++;
    totals[index].sumProbability += probability;
    totals[index].positives += label;
  }
  const bins = totals.map(({ count, sumProbability, positives }, index) => ({
    index,
    count,
    positives,
    meanProbability: count ? sumProbability / count : null,
    eventRate: count ? positives / count : null,
  }));
  return { bins, brier: loss.brier / examples.length, logLoss: loss.logLoss / examples.length };
}

export function calibrationExample(strength) {
  if (!Number.isFinite(strength) || strength < 0 || strength > 1.5) {
    throw new RangeError("Confidence multiplier must be between zero and 1.5");
  }
  return [[0.2, 5, 1], [0.5, 10, 5], [0.8, 5, 4]].flatMap(([center, count, positives]) =>
    Array.from({ length: count }, (_, i) => ({
      probability: 0.5 + strength * (center - 0.5),
      label: Number(i < positives),
    })));
}
