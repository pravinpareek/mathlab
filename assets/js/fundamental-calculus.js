import { differenceQuotient } from "./difference-quotients.js";

export function endpointIntegral(primitive, a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new RangeError("Use finite endpoints.");
  return primitive(b) - primitive(a);
}

export const linearAccumulation = t => t * (t / 2 - 1);

export function movingAccumulation(x, h) {
  return {
    value: linearAccumulation(x),
    change: endpointIntegral(linearAccumulation, x, x + h),
    average: differenceQuotient(linearAccumulation, x, h),
    rate: x - 1,
  };
}
