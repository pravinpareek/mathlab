import { dotProduct } from "./vector-alignment.js";
import { applyMatrix } from "./matrix-maps.js";

export function quadraticForm(matrix, vector) {
  return dotProduct(vector, applyMatrix(matrix, vector));
}

export const curvatureExamples = {
  bowl: { title: "Bowl: x² + xy + 2y²", value: (x, y) => x*x + x*y + 2*y*y, hessian: [[2, 1], [1, 4]] },
  cap: { title: "Cap: −x² − y²", value: (x, y) => -(x*x + y*y), hessian: [[-2, 0], [0, -2]] },
  cross: { title: "Mixed saddle: 2xy", value: (x, y) => 2*x*y, hessian: [[0, 2], [2, 0]] },
  saddle: { title: "Saddle: x² − y²", value: (x, y) => x*x - y*y, hessian: [[2, 0], [0, -2]] },
  flatBowl: { title: "Flat minimum: x² + y⁴", value: (x, y) => x*x + y**4, hessian: [[2, 0], [0, 0]] },
  flatSaddle: { title: "Flat saddle: x² − y⁴", value: (x, y) => x*x - y**4, hessian: [[2, 0], [0, 0]] },
};
