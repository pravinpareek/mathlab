import { centerRows, covarianceMatrix } from "./covariance.js";
import { multiplyMatrices } from "./matrix-composition.js";
import { applyMatrix, matrixShape, transposeMatrix } from "./matrix-maps.js";
import { addVectors, subtractVectors } from "./vector-coordinates.js";
import { dotProduct } from "./vector-alignment.js";
import { scaleVector } from "./vector-combinations.js";
import { vectorNorm } from "./vector-distances.js";

function symmetricAxes(matrix) {
  const [[a, b], [, d]] = matrix;
  const angle = Math.atan2(2 * b, a - d) / 2;
  return [[Math.cos(angle), Math.sin(angle)], [-Math.sin(angle), Math.cos(angle)]];
}

export function svd2(matrix) {
  const [rows, columns] = matrixShape(matrix);
  if (rows !== 2 || columns !== 2) throw new RangeError("Use a 2 by 2 matrix.");
  const v = symmetricAxes(multiplyMatrices(transposeMatrix(matrix), matrix));
  const images = v.map(direction => applyMatrix(matrix, direction));
  const singularValues = images.map(image => vectorNorm(image));
  if (singularValues[0] === 0) return { v, u: [[1, 0], [0, 1]], singularValues };
  const first = images[0].map(value => value / singularValues[0]);
  if (singularValues[1] <= 2 * Number.EPSILON * singularValues[0]) singularValues[1] = 0;
  const second = singularValues[1] === 0
    ? [-first[1], first[0]]
    : images[1].map(value => value / singularValues[1]);
  return { v, u: [first, second], singularValues };
}

export function pca2(data, components) {
  if (![0, 1, 2].includes(components)) throw new RangeError("Keep zero, one, or two components.");
  const [, columns] = matrixShape(data);
  if (columns !== 2) throw new RangeError("PCA lab uses two features.");
  const { means, centered } = centerRows(data);
  const covariance = covarianceMatrix(data);
  const axes = symmetricAxes(covariance);
  const scores = centered.map(row => axes.map(axis => dotProduct(row, axis)));
  const variances = transposeMatrix(scores).map(column => dotProduct(column, column) / (data.length - 1));
  const retained = scores.map(row => axes.slice(0, components)
    .reduce((sum, axis, i) => addVectors(sum, scaleVector(axis, row[i])), means));
  const residual = data.map((row, i) => subtractVectors(row, retained[i]));
  const sse = residual.reduce((sum, row) => sum + dotProduct(row, row), 0);
  const total = variances[0] + variances[1];
  const explained = total === 0 ? null : variances.slice(0, components).reduce((sum, value) => sum + value, 0) / total;
  return { means, axes, scores, variances, retained, sse, explained };
}
