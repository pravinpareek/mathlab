export function relativeLossReduction(before, after) {
  return before > 0 ? (before - after) / before : null;
}

export function splitLosses(epoch, trainingOnlyTarget) {
  const sharedError = 2 * 0.5 ** epoch;
  const trainingError = trainingOnlyTarget * 0.875 ** epoch;
  const validationError = trainingOnlyTarget - trainingError;
  return {
    epoch,
    training: (sharedError ** 2 + trainingError ** 2) / 2,
    validation: (sharedError ** 2 + validationError ** 2) / 2,
  };
}

export function bestValidationCheckpoint(orderedCheckpoints) {
  return orderedCheckpoints.reduce(
    (best, row) => best === null || row.validation < best.validation ? row : best,
    null,
  );
}
