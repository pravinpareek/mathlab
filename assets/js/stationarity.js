export function differenceSeries(values, lag = 1) {
  return values.map((value, i) => i < lag ? null : value - values[i - lag]);
}

export function relativeChanges(values, logarithmic = false) {
  return values.map((value, i) => {
    const previous = values[i - 1];
    if (!(previous > 0) || (logarithmic && value <= 0)) return null;
    return logarithmic ? Math.log(value) - Math.log(previous) : (value - previous) / previous;
  });
}

const deviations = [-1, 1, -2, 2, 0, -1, 2, -2, 1, 0, -2, 2, 0, 1, -1, 0];
const seasonal = [-4, 1, 4, -1];
const effects = {
  steady: () => 0,
  trend: index => 2 * index,
  shift: index => index >= 8 ? 12 : 0,
  seasonal: index => seasonal[index % seasonal.length],
};

export function transformationExample(pattern) {
  return deviations.map((value, index) => 20 + value + effects[pattern](index));
}
