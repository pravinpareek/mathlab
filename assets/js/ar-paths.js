export function arPath(start, level, coefficient, shocks) {
  const values = [start];
  for (const shock of shocks) {
    values.push(level + coefficient * (values.at(-1) - level) + shock);
  }
  return values;
}
