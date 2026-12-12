import { dotProduct } from "./vector-alignment.js";
import { quadraticForm } from "./local-curvature.js";

export function taylorModels(baseValue, gradient, hessian, step) {
  const linearChange = dotProduct(gradient, step);
  const quadraticChange = quadraticForm(hessian, step) / 2;
  return {
    linearChange, quadraticChange,
    first: baseValue + linearChange,
    second: baseValue + linearChange + quadraticChange,
  };
}

export const cubicValue = x => 1 + 2*x + x*x + x**3;

export function cubicModels(base, step) {
  return taylorModels(cubicValue(base), [2 + 2*base + 3*base*base], [[2 + 6*base]], [step]);
}

export const mixedCubicValue = (x, y) => 1 + 2*x - y + x*x + x*y + 2*y*y + x*x*y;
export const mixedCubicModels = (dx, dy) => taylorModels(1, [2, -1], [[2, 1], [1, 4]], [dx, dy]);
