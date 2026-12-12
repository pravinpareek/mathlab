export const transformPresets = {
  identity: { title: "Identity", matrix: [[1, 0], [0, 1]] },
  stretch: { title: "Stretch horizontally", matrix: [[2, 0], [0, 1]] },
  shear: { title: "Horizontal shear", matrix: [[1, 1], [0, 1]] },
  rotate: { title: "Rotate 90° counterclockwise", matrix: [[0, -1], [1, 0]] },
  reflect: { title: "Reflect across the horizontal axis", matrix: [[1, 0], [0, -1]] },
  collapse: { title: "Collapse onto the horizontal axis", matrix: [[1, 0], [0, 0]] },
};

export function transformOptions(selected) {
  return Object.entries(transformPresets).map(([id, { title }]) =>
    `<option value="${id}"${id === selected ? " selected" : ""}>${title}</option>`,
  ).join("");
}

export function mappedGrid(map) {
  const guides = [];
  for (const i of [-2, -1, 0, 1, 2]) {
    guides.push(
      { from: map([i, -2]), to: map([i, 2]), color: "--plot-comparison", dashed: i !== 0 },
      { from: map([-2, i]), to: map([2, i]), color: "--plot-comparison", dashed: i !== 0 },
    );
  }
  return guides;
}

export const coordinatePair = vector => `(${vector.map(value => Number(value.toFixed(3))).join(", ")})`;
export const matrixRows = matrix => matrix.map(coordinatePair).join(", ");
