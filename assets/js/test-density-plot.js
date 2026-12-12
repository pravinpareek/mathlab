import { mountCartesianPlot } from "./cartesian-plot.js?v=3";
import { standardNormalDensity } from "./normal-distribution.js";

export function mountTestDensity(canvas, extent = 4) {
  const plot = mountCartesianPlot(canvas, {
    maxX: 2 * extent, xStep: extent / 2, maxY: 0.4, yStep: 0.1,
    yLabel: "Density", formatXTick: value => value - extent, formatYTick: value => value.toFixed(1),
  });
  return ({ curves = [0], shaded = [], marks = [] }) => {
    const offset = value => value + extent;
    const points = (start, end, center) => Array.from({ length: 81 }, (_, i) => {
      const z = start + (end - start) * i / 80;
      return [offset(z), standardNormalDensity(z - center)];
    });
    plot("Standardized statistic", ({ line, shadeToBaseline }) => {
      for (const { low, high, center = 0 } of shaded) {
        const start = Math.max(low, -extent);
        const end = Math.min(high, extent);
        if (start < end) shadeToBaseline(points(start, end, center));
      }
      for (const [i, center] of curves.entries()) {
        const data = points(-extent, extent, center);
        const color = i === 0 ? "--plot-trace" : "--plot-comparison";
        const dash = i === 0 && curves.length > 1 ? [5, 3] : [];
        for (let j = 1; j < data.length; j++) line(...data[j - 1], ...data[j], { color, width: 2, dash });
      }
      for (const z of marks) {
        if (z >= -extent && z <= extent) line(offset(z), 0, offset(z), 0.4, { color: "--plot-labels", dash: [4, 3] });
      }
    });
  };
}
