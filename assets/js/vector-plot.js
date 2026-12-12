export function mountVectorPlot(canvas, extent) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  let model;

  function draw() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!model || width < 70 || height < 70) return;
    const resolution = devicePixelRatio || 1;
    canvas.width = Math.round(width * resolution);
    canvas.height = Math.round(height * resolution);
    context.setTransform(resolution, 0, 0, resolution, 0, 0);

    const theme = getComputedStyle(canvas);
    const paint = variable => theme.getPropertyValue(variable).trim();
    const step = (Math.min(width, height) - 34) / (2 * extent);
    const pixel = ([x, y]) => [width / 2 + x * step, height / 2 - y * step];
    const origin = [0, 0];

    function segment(from, to, color, weight = 1, dashed = false) {
      context.beginPath();
      context.strokeStyle = paint(color);
      context.lineWidth = weight;
      context.setLineDash(dashed ? [4, 3] : []);
      context.moveTo(...pixel(from));
      context.lineTo(...pixel(to));
      context.stroke();
      context.setLineDash([]);
    }

    function labelAt(position, label, color, offset = [6, -8]) {
      const [px, py] = pixel(position);
      context.font = "bold 11px ui-monospace, monospace";
      context.fillStyle = paint(color);
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.fillText(label, px + offset[0], py + offset[1]);
    }

    function arrow({ from = origin, to, color = "--plot-trace", label, dashed, offset }) {
      const [x1, y1] = pixel(from);
      const [x2, y2] = pixel(to);
      const length = Math.hypot(x2 - x1, y2 - y1);
      if (length < 0.25) {
        point({ at: to, color, label, offset });
        return;
      }
      segment(from, to, color, 2, dashed);
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = Math.min(9, length * 0.55);
      context.beginPath();
      context.fillStyle = paint(color);
      context.moveTo(x2, y2);
      context.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
      context.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
      context.closePath();
      context.fill();
      if (label) labelAt(to, label, color, offset);
    }

    function point({ at, color = "--plot-trace", label, offset }) {
      const [x, y] = pixel(at);
      context.beginPath();
      context.arc(x, y, 3.8, 0, Math.PI * 2);
      context.fillStyle = paint(color);
      context.fill();
      if (label) labelAt(at, label, color, offset);
    }

    for (let i = -extent; i <= extent; i++) {
      if (i === 0) continue;
      segment([i, -extent], [i, extent], "--plot-grid");
      segment([-extent, i], [extent, i], "--plot-grid");
    }
    segment([-extent, 0], [extent, 0], "--plot-axis", 1.4);
    segment([0, -extent], [0, extent], "--plot-axis", 1.4);
    labelAt([extent, 0], "x", "--plot-labels", [4, 11]);
    labelAt([0, extent], "y", "--plot-labels", [5, -7]);
    for (let i = -extent + 1; i < extent; i++) {
      if (i === 0 || (extent >= 6 && i % 2 !== 0)) continue;
      labelAt([i, 0], String(i), "--plot-labels", [-5, 11]);
      labelAt([0, i], String(i), "--plot-labels", [-15, 1]);
    }
    for (const guide of model.guides ?? []) {
      segment(guide.from, guide.to, guide.color ?? "--plot-comparison", guide.weight ?? 1.5, guide.dashed ?? true);
    }
    for (const item of model.arrows ?? []) arrow(item);
    for (const item of model.points ?? []) point(item);
  }

  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return value => { model = value; draw(); };
}
