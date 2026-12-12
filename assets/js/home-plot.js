export function mountHomePlot(canvas) {
  const context = canvas.getContext("2d");
  if (!context) return;

  function draw() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const scale = devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const theme = getComputedStyle(canvas);
    const color = name => theme.getPropertyValue("--plot-" + name).trim();
    const origin = { x: 37, y: height - 46 };
    const plotWidth = width - 74;
    const plotHeight = height - 91;
    const x = whole => origin.x + whole / 100 * plotWidth;
    const y = part => origin.y - part / 25 * plotHeight;

    function line(x1, y1, x2, y2) {
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
    }

    context.lineWidth = 1;
    context.strokeStyle = color("grid");
    for (let step = 0; step <= 10; step++) {
      line(x(step * 10), y(0), x(step * 10), y(25));
      line(x(0), y(step * 2.5), x(100), y(step * 2.5));
    }

    const shade = context.createLinearGradient(0, y(25), 0, y(0));
    shade.addColorStop(0, color("shade"));
    shade.addColorStop(1, color("clear"));
    context.fillStyle = shade;
    context.beginPath();
    context.moveTo(x(0), y(0));
    context.lineTo(x(100), y(25));
    context.lineTo(x(100), y(0));
    context.closePath();
    context.fill();

    context.strokeStyle = color("axis");
    line(x(0), y(0), x(100) + 6, y(0));
    line(x(0), y(0), x(0), y(25) - 6);
    context.strokeStyle = color("trace");
    context.lineWidth = 2.5;
    line(x(0), y(0), x(100), y(25));

    for (const whole of [25, 50, 75, 100]) {
      context.beginPath();
      context.arc(x(whole), y(whole / 4), whole === 100 ? 5 : 3, 0, Math.PI * 2);
      context.fillStyle = color("trace");
      context.fill();
    }

    context.font = "11px ui-monospace, monospace";
    context.fillStyle = color("labels");
    context.textAlign = "center";
    for (const whole of [0, 25, 50, 75, 100]) {
      context.fillText(String(whole), x(whole), origin.y + 18);
    }
    context.textAlign = "right";
    context.fillText("25", origin.x - 9, y(25) + 4);
    context.fillText("0", origin.x - 9, y(0) + 4);
  }

  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["data-theme"] });
}
