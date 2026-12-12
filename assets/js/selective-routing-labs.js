import { mountCartesianPlot } from "./cartesian-plot.js";
import { routingCases } from "./routing-decision.js";
import { projectSelectiveMix, selectiveRouting } from "./selective-routing.js";

const fmt = value => Number(value.toFixed(2));
const pct = value => value === null ? "—" : fmt(100 * value) + "%";

export function examineAbstentionBand(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Inspect who stays automated as the review band widens</h3>
      <p>Clear scores below the band and mark scores at or above its upper edge as positive. Send scores in between to a human. Check the error denominator and the workload for each band.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="abstention-width">Band half-width <span data-width aria-hidden="true"></span></label>
      <input id="abstention-width" type="range" min="0" max="50" step="5" value="20">
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Subgroup automation counts and error intervals">
        <thead><tr><th scope="col">Group</th><th scope="col">Auto</th><th scope="col">Errors</th><th scope="col">95% range</th></tr></thead>
        <tbody data-abstention-rows></tbody>
      </table>
      <figcaption>Auto is automatic decisions out of all cases in a group. Errors are out of automatic decisions. The last column shows a Wilson interval for that conditional error rate.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const slider = container.querySelector("#abstention-width");
  function render() {
    const result = selectiveRouting(routingCases, slider.valueAsNumber);
    container.querySelector("[data-width]").textContent = slider.value + " points";
    container.querySelector("[data-abstention-rows]").innerHTML = ["overall", "routine", "complex"].map(name => {
      const { automated, errors, interval, count } = result[name];
      return `<tr><th scope="row">${name}</th><td>${automated}/${count}</td><td>${automated ? errors + "/" + automated : "—"}</td>
        <td>${interval ? pct(interval.lower) + "–" + pct(interval.upper) : "—"}</td></tr>`;
    }).join("");
    const { lower, upper, overall: { coverage, risk, review } } = result;
    container.querySelector("[data-reading]").textContent =
      `Review band [${fmt(lower)}, ${fmt(upper)}). Coverage ${pct(coverage)}. Automated error ${risk === null ? "undefined" : pct(risk)}. Reviews ${review}/6 slots. ${review <= 6 ? "Within capacity." : "Over capacity."}`;
  }
  slider.addEventListener("input", render);
  render();
}

export function stressSubgroupMixture(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Change the case mix while holding the decision rule fixed</h3>
      <p>Project to 120 cases and 60 review slots using the band [0.30, 0.70). Switch on a stress that halves the distance of complex scores from 0.5. The labels stay the same.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="selective-complex-share">Complex cases <span data-mix aria-hidden="true"></span></label>
      <input id="selective-complex-share" type="range" min="0" max="100" step="5" value="50">
      <label class="checklist-label"><input id="selective-compression" type="checkbox"> Compress complex scores</label>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line models expected review workload for each mixture. The dashed line marks the 60-slot limit.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const input = container.querySelector("#selective-complex-share");
  const scenario = container.querySelector("#selective-compression");
  const chart = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 1, maxY: 125, xStep: 0.25, yStep: 30, yLabel: "Projected reviews", formatXTick: pct,
  });
  function render() {
    const mix = input.valueAsNumber / 100;
    const plan = share => projectSelectiveMix(share, scenario.checked);
    const result = plan(mix);
    container.querySelector("[data-mix]").textContent = pct(mix);
    chart("Complex share", ({ line, point }) => {
      line(0, plan(0).reviews, 1, plan(1).reviews, { width: 2 });
      line(0, 60, 1, 60, { color: "--plot-comparison", dash: [5, 4], width: 2 });
      point(mix, result.reviews);
    });
    container.querySelector("[data-reading]").textContent =
      `Projected reviews ${fmt(result.reviews)}/60 slots. Coverage ${pct(result.coverage)}. Automated error ${result.risk === null ? "undefined" : pct(result.risk)}. ${result.reviews <= 60 ? "Within capacity in this projection." : "Over capacity in this projection."}`;
  }
  input.addEventListener("input", render);
  scenario.addEventListener("change", render);
  render();
}
