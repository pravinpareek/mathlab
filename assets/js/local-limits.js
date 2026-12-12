export function approachAtTwo(mode, distance) {
  if (!Number.isFinite(distance) || distance <= 0) throw new RangeError("Use a positive approach distance.");
  if (mode === "hole") return { left: 4 - distance, right: 4 + distance, limit: 4 };
  if (mode === "jump") return { left: 3 - distance, right: 5 + distance, limit: null };
  throw new RangeError("Choose a hole or jump.");
}

export function squareWindow(delta, epsilon) {
  if (!(delta > 0 && delta <= 1) || !(epsilon > 0) || !Number.isFinite(epsilon)) {
    throw new RangeError("Use a window radius in (0, 1] and a positive finite tolerance.");
  }
  const bound = delta * (4 + delta);
  return { bound, fits: bound <= epsilon };
}
