import { convertUnits } from "./units.js";

export function checkVector(vector) {
  if (!Array.isArray(vector) || !vector.length || !vector.every(Number.isFinite)) {
    throw new RangeError("Use a nonempty list of finite coordinates.");
  }
}

function mapPair(a, b, combine) {
  checkVector(a);
  checkVector(b);
  if (a.length !== b.length) throw new RangeError("Vectors must have the same number of coordinates.");
  return a.map((value, i) => combine(value, b[i]));
}

export function addVectors(a, b) {
  return mapPair(a, b, (x, y) => x + y);
}

export function subtractVectors(a, b) {
  return mapPair(a, b, (x, y) => x - y);
}

export function featureCoordinates(record, schema) {
  return schema.map(({ key, factor }) => {
    const value = record[key];
    if (!Number.isFinite(value) || !Number.isFinite(factor) || factor <= 0) {
      throw new RangeError("Use a measured feature and a positive conversion factor for each coordinate.");
    }
    return convertUnits(value, factor);
  });
}
