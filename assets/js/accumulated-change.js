const offsets = { left: 0, midpoint: 0.5, right: 1 };

export function riemannRectangles(fn, a, b, count, rule) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a ||
      !Number.isSafeInteger(count) || count < 1 || !Object.hasOwn(offsets, rule)) {
    throw new RangeError("Use an ordered finite interval, a positive count, and a sample rule.");
  }
  const width = (b - a) / count;
  const rectangles = Array.from({ length: count }, (_, i) => {
    const x0 = a + i * width;
    return { x0, x1: a + (i + 1) * width, height: fn(a + (i + offsets[rule]) * width) };
  });
  const sum = rectangles.reduce((total, rectangle) => total + rectangle.height * width, 0);
  return { width, rectangles, sum };
}

export function twoStageFlow(time, outflow) {
  if (!Number.isFinite(time) || time < 0 || time > 4 || !Number.isFinite(outflow) || outflow < 0) {
    throw new RangeError("Use time from zero to four and a nonnegative outflow.");
  }
  const inflowAmount = 2 * Math.min(time, 2);
  const outflowAmount = outflow * Math.max(time - 2, 0);
  return { inflowAmount, outflowAmount, net: inflowAmount - outflowAmount, total: inflowAmount + outflowAmount };
}
