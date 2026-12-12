import { matrixShape } from "./matrix-maps.js";

function fraction(numerator, denominator = 1n) {
  let a = numerator < 0n ? -numerator : numerator;
  let b = denominator < 0n ? -denominator : denominator;
  while (b !== 0n) [a, b] = [b, a % b];
  const divisor = denominator < 0n ? -a : a;
  return { n: numerator / divisor, d: denominator / divisor };
}

const divide = (a, b) => fraction(a.n * b.d, a.d * b.n);
const subtractProduct = (a, b, c) => fraction(a.n * b.d * c.d - a.d * b.n * c.n, a.d * b.d * c.d);
const zero = value => value.n === 0n;

export function rationalText({ n, d }) {
  return d === 1n ? String(n) : `${n}/${d}`;
}

export function rationalNumber({ n, d }) {
  return Number(n) / Number(d);
}

export function eliminateSystem(matrix, target) {
  const [height, width] = matrixShape(matrix);
  if (!Array.isArray(target) || target.length !== height ||
      !target.every(Number.isSafeInteger) || !matrix.every(row => row.every(Number.isSafeInteger))) {
    throw new RangeError("Use safe integer coefficients and one integer target per row.");
  }
  const rows = matrix.map((row, i) => [...row, target[i]].map(value => fraction(BigInt(value))));
  const pivots = [];
  const steps = [];
  const record = operation => steps.push({ operation, rows: rows.map(row => row.slice()) });
  const rowName = index => "Row " + (index + 1);
  record("Start with the augmented matrix.");
  for (let column = 0; column < width && pivots.length < height; column++) {
    const r = pivots.length;
    const next = rows.findIndex((row, i) => i >= r && !zero(row[column]));
    if (next < 0) continue;
    if (r !== next) {
      [rows[r], rows[next]] = [rows[next], rows[r]];
      record(`Swap ${rowName(r)} and ${rowName(next).toLowerCase()}.`);
    }
    const pivot = rows[r][column];
    if (pivot.n !== pivot.d) {
      rows[r] = rows[r].map(value => divide(value, pivot));
      record(`Divide ${rowName(r)} by ${rationalText(pivot)}.`);
    }
    for (let i = 0; i < height; i++) {
      const factor = rows[i][column];
      if (i === r || zero(factor)) continue;
      rows[i] = rows[i].map((value, j) => subtractProduct(value, factor, rows[r][j]));
      record(`Replace ${rowName(i)} with itself minus (${rationalText(factor)}) times ${rowName(r).toLowerCase()}.`);
    }
    pivots.push(column);
  }
  const free = Array.from({ length: width }, (_, i) => i).filter(i => !pivots.includes(i));
  const contradictory = rows.some(row => row.slice(0, width).every(zero) && !zero(row[width]));
  const kind = contradictory ? "none" : free.length ? "infinite" : "unique";
  const solution = kind === "unique" ? rows.slice(0, width).map(row => row[width]) : null;
  return { kind, pivots, free, solution, steps };
}
