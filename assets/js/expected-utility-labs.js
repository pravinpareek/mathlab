import { mountCartesianPlot } from "./cartesian-plot.js";
import { binaryActionCosts, lotteryUtility } from "./expected-utility.js";

const fmt = value => Number(value.toFixed(3));
const percent = value => fmt(100 * value) + "%";

export function compareAsymmetricActions(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Find the risk level where review becomes worth it</h3>
      <p>Correct decisions cost zero in this example. Reviewing a negative incurs the false-flag cost. Clearing a positive incurs the miss cost. Change those costs and see where the two expected costs cross.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="utility-probability">Estimated event risk <span data-p aria-hidden="true"></span></label>
      <input id="utility-probability" type="range" min="0" max="100" value="20">
      <label for="utility-false-flag">Cost of a false flag <span data-fp aria-hidden="true"></span></label>
      <input id="utility-false-flag" type="range" min="1" max="12" value="2">
      <label for="utility-miss">Cost of a miss <span data-fn aria-hidden="true"></span></label>
      <input id="utility-miss" type="range" min="1" max="12" value="8">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is review cost. The dashed line is clear cost. Choose the lower line at the marked probability.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const probability = container.querySelector("#utility-probability");
  const flag = container.querySelector("#utility-false-flag");
  const miss = container.querySelector("#utility-miss");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 1, maxY: 12.5, xStep: 0.25, yStep: 3, yLabel: "Expected cost",
  });
  function render() {
    const p = probability.valueAsNumber / 100;
    const fp = flag.valueAsNumber;
    const fn = miss.valueAsNumber;
    const { review, clear, threshold, action } = binaryActionCosts(p, fp, fn);
    container.querySelector("[data-p]").textContent = percent(p);
    container.querySelector("[data-fp]").textContent = fp;
    container.querySelector("[data-fn]").textContent = fn;
    plot("Event probability", ({ line, point }) => {
      line(0, fp, 1, 0, { width: 2 });
      line(0, 0, 1, fn, { color: "--plot-comparison", dash: [5, 4], width: 2 });
      line(p, 0, p, 12.5, { color: "--plot-labels", dash: [3, 4] });
      point(p, review);
      point(p, clear, { fill: "--plot-comparison", radius: 3 });
    });
    const best = { tie: "Both actions tie.", review: "Review costs less.", clear: "Clear costs less." }[action];
    container.querySelector("[data-reading]").textContent =
      `Review ${fmt(review)}, clear ${fmt(clear)}. Break-even risk ${percent(threshold)}. ${best}`;
  }
  for (const control of [probability, flag, miss]) control.addEventListener("input", render);
  render();
}

export function compareRiskPreferences(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Choose between guaranteed points and a lottery</h3>
      <p>The lottery pays either 16 or 100 points. Change the chance of 100 and compare it with a sure number of points. Under square-root utility, gaining another point is worth less when you already have many.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="lottery-probability">Chance of 100 points <span data-p aria-hidden="true"></span></label>
      <input id="lottery-probability" type="range" min="0" max="100" value="50">
      <label for="lottery-guarantee">Guaranteed points <span data-guarantee aria-hidden="true"></span></label>
      <input id="lottery-guarantee" type="range" min="16" max="100" value="50">
      <label for="lottery-utility">Utility curve</label>
      <select id="lottery-utility" class="lab-select"><option value="linear">Points</option><option value="root">Square root of points</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is the lottery's expected utility. The dashed line is utility of the guarantee. The higher dot is preferred.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const chance = container.querySelector("#lottery-probability");
  const guarantee = container.querySelector("#lottery-guarantee");
  const kind = container.querySelector("#lottery-utility");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const p = chance.valueAsNumber / 100;
    const sure = guarantee.valueAsNumber;
    const root = kind.value === "root";
    const { expectedPoints, lottery, certain, equivalent, action } = lotteryUtility(p, sure, kind.value);
    container.querySelector("[data-p]").textContent = percent(p);
    container.querySelector("[data-guarantee]").textContent = sure;
    plot("Chance of 100 points", ({ line, point }) => {
      line(0, root ? 4 : 16, 1, root ? 10 : 100, { width: 2 });
      line(0, certain, 1, certain, { color: "--plot-comparison", dash: [5, 4], width: 2 });
      point(p, lottery);
      point(p, certain, { fill: "--plot-comparison", radius: 3 });
    }, { maxX: 1, maxY: root ? 11 : 105, xStep: 0.25, yStep: root ? 2 : 20, yLabel: "Expected utility" });
    const best = { tie: "Both actions tie.", lottery: "The lottery is preferred.", guarantee: "The guarantee is preferred." }[action];
    container.querySelector("[data-reading]").textContent =
      `Lottery averages ${fmt(expectedPoints)} points. Lottery utility ${fmt(lottery)}, guarantee utility ${fmt(certain)}. Certainty equivalent ${fmt(equivalent)} points. ${best}`;
  }
  chance.addEventListener("input", render);
  guarantee.addEventListener("input", render);
  kind.addEventListener("change", render);
  render();
}
