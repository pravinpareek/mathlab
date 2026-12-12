export function productRate(f, df, g, dg) {
  const terms = [df * g, f * dg];
  return { terms, slope: terms[0] + terms[1] };
}

export function quotientRate(f, df, g, dg) {
  if (g === 0) return null;
  const terms = [df / g, -f * dg / (g * g)];
  return { terms, slope: terms[0] + terms[1] };
}

export function composedSquareRate(x, innerSlope) {
  const inner = 2 + innerSlope * x;
  const outerSlope = 2 * inner;
  return { inner, outerSlope, value: inner * inner, slope: outerSlope * innerSlope };
}
