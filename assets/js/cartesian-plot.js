export function mountCartesianPlot(canvas, axes) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  let model;

  function draw() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!model || width < 70 || height < 70) return;
    const { minX = 0, maxX, minY = 0, maxY, xStep = 2, yStep = (maxY - minY) / 4, yLabel = "Cost ($)",
      formatXTick = value => value, formatYTick = value => value } = model.axes;
    const scale = devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const theme = getComputedStyle(canvas);
    const paint = name => theme.getPropertyValue(name).trim();
    const left = 33;
    const top = 23;
    const right = width - 16;
    const bottom = height - 38;
    const x = value => left + (value - minX) / (maxX - minX) * (right - left);
    const y = value => bottom - (value - minY) / (maxY - minY) * (bottom - top);

    function line(x1, y1, x2, y2, { color = "--plot-trace", width = 1, dash = [] } = {}) {
      polyline([[x1, y1], [x2, y2]], { color, width, dash });
    }

    function polyline(points, { color = "--plot-trace", width = 1, dash = [] } = {}) {
      if (points.length < 2) return;
      context.beginPath();
      context.strokeStyle = paint(color);
      context.lineWidth = width;
      context.setLineDash(dash);
      const [[firstX, firstY], ...rest] = points;
      context.moveTo(x(firstX), y(firstY));
      for (const [input, output] of rest) context.lineTo(x(input), y(output));
      context.stroke();
      context.setLineDash([]);
    }

    function point(input, output, { radius = 4, fill = "--plot-trace", outline } = {}) {
      context.beginPath();
      context.arc(x(input), y(output), radius, 0, Math.PI * 2);
      context.fillStyle = paint(fill);
      context.fill();
      if (outline) {
        context.strokeStyle = paint(outline);
        context.lineWidth = 2;
        context.stroke();
      }
    }

    function rectangle(x1, y1, x2, y2, { fill = "--plot-shade", outline = "--plot-comparison" } = {}) {
      const leftEdge = Math.min(x(x1), x(x2));
      const topEdge = Math.min(y(y1), y(y2));
      const width = Math.abs(x(x2) - x(x1));
      const height = Math.abs(y(y2) - y(y1));
      context.fillStyle = paint(fill);
      context.fillRect(leftEdge, topEdge, width, height);
      context.strokeStyle = paint(outline);
      context.lineWidth = 1;
      context.strokeRect(leftEdge, topEdge, width, height);
    }

    function shadeToBaseline(points, { baseline = minY, fill = "--plot-shade" } = {}) {
      if (!points.length) return;
      context.beginPath();
      context.moveTo(x(points[0][0]), y(baseline));
      for (const [input, output] of points) context.lineTo(x(input), y(output));
      context.lineTo(x(points.at(-1)[0]), y(baseline));
      context.closePath();
      context.fillStyle = paint(fill);
      context.fill();
    }

    context.fillStyle = paint("--plot-labels");
    context.font = "11px ui-monospace, monospace";
    context.textBaseline = "middle";
    context.textAlign = "right";
    for (let tick = minY; tick <= maxY; tick += yStep) {
      line(minX, tick, maxX, tick, { color: "--plot-grid" });
      context.fillText(formatYTick(tick), left - 5, y(tick));
    }
    context.textAlign = "center";
    for (let tick = minX; tick <= maxX; tick += xStep) {
      line(tick, minY, tick, maxY, { color: "--plot-grid" });
      context.fillText(formatXTick(tick), x(tick), bottom + 12);
    }
    line(minX, minY, minX, maxY, { color: "--plot-axis" });
    line(minX, minY, maxX, minY, { color: "--plot-axis" });
    context.textAlign = "left";
    context.fillText(yLabel, left, 10);
    context.textAlign = "right";
    context.fillText(model.xLabel, right, height - 7);
    model.drawData({ line, polyline, point, rectangle, shadeToBaseline });
  }

  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return (xLabel, drawData, viewAxes = axes) => {
    model = { xLabel, drawData, axes: viewAxes };
    draw();
  };
}
