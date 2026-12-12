import { applyMatrix, transposeMatrix } from "./matrix-maps.js";
import { dotProduct } from "./vector-alignment.js";
import { subtractVectors } from "./vector-coordinates.js";

export function fitDiagnostics(design, observed, coefficients) {
  const fitted = applyMatrix(design, coefficients);
  const residual = subtractVectors(observed, fitted);
  return { fitted, residual, dotProducts: applyMatrix(transposeMatrix(design), residual), sse: dotProduct(residual, residual) };
}
