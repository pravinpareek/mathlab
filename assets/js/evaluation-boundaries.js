export function repeatedAccountSplit(mode, trainingRows = 2) {
  if (!["row", "group"].includes(mode) || ![1, 2].includes(trainingRows)) {
    throw new RangeError("Expected row or group split and one or two early rows");
  }
  const rows = [1, 0, 1, 0].flatMap((label, group) =>
    Array.from({ length: 3 }, (_, visit) => ({
      group,
      visit,
      label,
      train: mode === "row" ? visit < trainingRows : group < 2,
    })));
  const training = rows.filter(row => row.train);
  const seen = new Map(training.map(row => [row.group, row.label]));
  const evaluation = rows.filter(row => !row.train);
  const overlap = new Set(evaluation.filter(row => seen.has(row.group)).map(row => row.group));
  const majority = Number(training.filter(row => row.label === 1).length > training.length / 2);
  const memorizedCorrect = evaluation.filter(row => (seen.get(row.group) ?? majority) === row.label).length;
  const baselineCorrect = evaluation.filter(row => row.label === majority).length;
  return { rows, overlap: overlap.size, evaluated: evaluation.length, memorizedCorrect, baselineCorrect };
}

export function splitByDecisionTime(horizon, delay, testStart = 12) {
  const validationStart = 7;
  const lastOrigin = 15;
  if (!Number.isInteger(horizon) || horizon < 1 || !Number.isInteger(delay) || delay < 0 ||
      !Number.isInteger(testStart) || testStart <= validationStart || testStart > lastOrigin) {
    throw new RangeError("Expected a positive horizon, nonnegative delay, and a later test start");
  }
  const rows = Array.from({ length: lastOrigin }, (_, i) => {
    const origin = i + 1;
    const released = origin + horizon + delay;
    const block = origin < validationStart ? "train" : origin < testStart ? "validation" : "test";
    const cutoff = block === "train" ? validationStart : testStart;
    return { origin, released, block, usable: block === "test" || released <= cutoff };
  });
  const count = (block, usable) => rows.filter(row => row.block === block && row.usable === usable).length;
  return {
    rows,
    training: count("train", true),
    validation: count("validation", true),
    excludedTraining: count("train", false),
    excludedValidation: count("validation", false),
    test: count("test", true),
    latestTestRelease: rows.at(-1).released,
  };
}
