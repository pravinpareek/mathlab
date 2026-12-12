import { binaryLogitGradient, binaryLogLoss, sigmoid } from "./logistic-regression.js";

export const trainingRows = [
  [-2, 0], [-1.5, 0], [-1, 0], [-0.5, 1], [0.5, 0],
  [1, 1], [1.5, 1], [2, 1], [2.5, 1],
];
export const validationRows = [
  [-2.1, 0], [-1.3, 0], [-0.9, 1], [-0.25, 0],
  [0.4, 1], [0.75, 0], [1.75, 1], [2.2, 1],
];
export const testRows = [
  [-2.4, 0], [-1.1, 0], [-0.75, 1], [0.2, 0],
  [0.6, 1], [1.1, 1], [1.8, 0], [2.4, 1],
];

export function meanLogLoss(data, { bias, weight }) {
  return data.reduce((sum, [x, y]) => sum + binaryLogLoss(bias + weight * x, y), 0) / data.length;
}

export function trainingGradient(data, { bias, weight }) {
  let biasSum = 0;
  let weightSum = 0;
  for (const [x, y] of data) {
    const error = binaryLogitGradient(bias + weight * x, y);
    biasSum += error;
    weightSum += error * x;
  }
  return { bias: biasSum / data.length, weight: weightSum / data.length };
}

export function logisticTrainingTrace(train, validation, rate, steps) {
  let model = { bias: 0, weight: 0 };
  const trace = [];
  for (let epoch = 0; epoch <= steps; epoch++) {
    const gradient = trainingGradient(train, model);
    trace.push({
      epoch, ...model,
      training: meanLogLoss(train, model),
      validation: meanLogLoss(validation, model),
      gradientNorm: Math.hypot(gradient.bias, gradient.weight),
    });
    model = { bias: model.bias - rate * gradient.bias, weight: model.weight - rate * gradient.weight };
  }
  return trace;
}

export function classificationSummary(data, { bias, weight }, threshold) {
  const rows = data.map(([x, label]) => {
    const probability = sigmoid(bias + weight * x);
    return { x, label, probability, prediction: Number(probability >= threshold) };
  });
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (const row of rows) {
    if (row.prediction) {
      if (row.label) tp++;
      else fp++;
    } else if (row.label) fn++;
    else tn++;
  }
  return {
    rows, tp, fp, tn, fn,
    accuracy: (tp + tn) / rows.length,
    precision: tp + fp ? tp / (tp + fp) : null,
    recall: tp + fn ? tp / (tp + fn) : null,
  };
}
