export const exampleNetwork = Object.freeze({ wa: 1, ba: -1, wb: 0.5, bb: 0, va: 2, vb: -1, c: 0.5 });

export function networkForward(parameters, input, target) {
  const { wa, ba, wb, bb, va, vb, c } = parameters;
  const za = wa * input + ba;
  const zb = wb * input + bb;
  const ha = Math.max(0, za);
  const hb = Math.max(0, zb);
  const prediction = va * ha + vb * hb + c;
  const error = prediction - target;
  return { za, zb, ha, hb, prediction, error, loss: error ** 2 / 2 };
}

export function networkBackward(parameters, input, forward) {
  const { wa, wb, va, vb } = parameters;
  const { za, zb, ha, hb, error } = forward;
  const dha = error * va;
  const dhb = error * vb;
  // Use zero as the ReLU subgradient at a preactivation of zero.
  const dza = za > 0 ? dha : 0;
  const dzb = zb > 0 ? dhb : 0;
  return {
    prediction: error, ha: dha, hb: dhb, za: dza, zb: dzb,
    input: dza * wa + dzb * wb,
    wa: dza * input, ba: dza, wb: dzb * input, bb: dzb,
    va: error * ha, vb: error * hb, c: error,
  };
}

export function checkNetworkGradient(parameters, input, target, key, step) {
  if (!Object.hasOwn(exampleNetwork, key) || !Number.isFinite(step) || step <= 0) {
    throw new RangeError("Expected a network parameter and a positive step");
  }
  const forward = networkForward(parameters, input, target);
  const center = parameters[key];
  const lower = networkForward({ ...parameters, [key]: center - step }, input, target);
  const upper = networkForward({ ...parameters, [key]: center + step }, input, target);
  const crossesKink = ["za", "zb"].some(node => lower[node] * upper[node] <= 0 && lower[node] !== upper[node]);
  return {
    analytic: networkBackward(parameters, input, forward)[key],
    numeric: (upper.loss - lower.loss) / (2 * step),
    lower, upper, crossesKink,
  };
}
