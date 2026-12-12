export const pathScale = 10_000;

export function partitionWeights(branches) {
  const percent = value => Number.isInteger(value) && value >= 0 && value <= 100;
  if (branches.some(({ share, eventRate }) => !percent(share) || !percent(eventRate)) ||
      branches.reduce((total, { share }) => total + share, 0) !== 100) {
    throw new RangeError("Use whole percentages and branch shares that sum to 100.");
  }
  return branches.map(({ share, eventRate }) => ({
    eventWeight: share * eventRate,
    complementWeight: share * (100 - eventRate),
  }));
}
