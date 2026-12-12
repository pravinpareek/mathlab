export function compareOperatingCosts(volume, first, second) {
  const a = first.fixed + volume * first.perUnit;
  const b = second.fixed + volume * second.perUnit;
  return { a, b, difference: b - a };
}

export function breakEvenVolume(first, second) {
  const slopeGap = first.perUnit - second.perUnit;
  return slopeGap === 0 ? null : (second.fixed - first.fixed) / slopeGap;
}

export function costChangeComponents(volume, rateGap, volumeChange, rateChange) {
  const volumeOnly = rateGap * volumeChange;
  const rateOnly = volume * rateChange;
  const interaction = volumeChange * rateChange;
  return { volumeOnly, rateOnly, interaction, total: volumeOnly + rateOnly + interaction };
}
