import { matrixShape } from "./matrix-maps.js";
import { checkVector } from "./vector-coordinates.js";

export function toCSR(matrix) {
  const [, width] = matrixShape(matrix);
  const values = [];
  const columns = [];
  const offsets = [0];
  for (const row of matrix) {
    row.forEach((value, j) => {
      if (value !== 0) {
        values.push(value);
        columns.push(j);
      }
    });
    offsets.push(values.length);
  }
  return { width, values, columns, offsets };
}

export function applyCSR({ width, values, columns, offsets }, vector) {
  checkVector(vector);
  if (vector.length !== width) throw new RangeError("The vector must match the number of matrix columns.");
  return offsets.slice(1).map((end, row) => {
    let sum = 0;
    for (let i = offsets[row]; i < end; i++) sum += values[i] * vector[columns[i]];
    return sum;
  });
}

export function storageBytes(rows, columns, nonzero, valueBytes = 4, indexBytes = 4) {
  if (![rows, columns, valueBytes, indexBytes].every(x => Number.isSafeInteger(x) && x > 0)
      || !Number.isSafeInteger(nonzero) || nonzero < 0 || nonzero > rows * columns) {
    throw new RangeError("Use positive dimensions and field widths and a valid nonzero count.");
  }
  return {
    dense: rows * columns * valueBytes,
    csr: nonzero * (valueBytes + indexBytes) + (rows + 1) * indexBytes,
  };
}
