import { normalPValue, rightTestErrors, testDecision } from "./hypothesis-tests.js";
import { probabilityLabel } from "./probability-bars.js";
import { mountTestDensity } from "./test-density-plot.js";

const levels = '<option value="1">1%</option><option value="5" selected>5%</option><option value="10">10%</option>';
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });

export function exploreNullTails(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Find the results at least as extreme</h3>
      <p>Start at z = 2. Compare a test for an increase with a two-sided test. Then move z to −2 and see how each alternative changes the shaded area.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="null-statistic">Observed z statistic <span data-null-z aria-hidden="true"></span></label>
        <input id="null-statistic" type="range" min="-3" max="3" step="0.1" value="2">
        <label for="null-alternative">Alternative set before testing</label>
        <select class="lab-select" id="null-alternative"><option value="two-sided">Any change</option><option value="greater">Increase</option><option value="less">Decrease</option></select>
        <label for="null-alpha">Significance level α</label>
        <select class="lab-select" id="null-alpha">${levels}</select>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption>Shaded tails use the null distribution. The readout includes the full tail area beyond the plot.</figcaption>
      </figure>
    </div>
    <p role="status" class="lab-reading" data-reading></p>`;
  const statistic = container.querySelector("#null-statistic");
  const alternative = container.querySelector("#null-alternative");
  const level = container.querySelector("#null-alpha");
  const reading = container.querySelector("[data-reading]");
  const plot = mountTestDensity(container.querySelector("canvas"));
  function update() {
    const z = statistic.valueAsNumber;
    const t = Math.abs(z);
    const tail = alternative.value;
    const p = normalPValue(z, tail);
    const alpha = Number(level.value) / 100;
    const { rejects } = testDecision(p, alpha, true);
    container.querySelector("[data-null-z]").textContent = number.format(z);
    const two = tail === "two-sided";
    const shaded = two ? [{ low: -Infinity, high: -t }, { low: t, high: Infinity }]
      : tail === "greater" ? [{ low: z, high: Infinity }] : [{ low: -Infinity, high: z }];
    plot({ shaded, marks: two ? [-t, t] : [z] });
    reading.textContent = `With z = ${number.format(z)}, the p-value is ${probabilityLabel(p)}. At α = ${probabilityLabel(alpha)}, ${rejects ? "reject" : "do not reject"} the null hypothesis.`;
  }
  statistic.addEventListener("input", update);
  alternative.addEventListener("change", update);
  level.addEventListener("change", update);
  update();
}

export function classifyTestErrors(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Separate the decision from the true state</h3>
      <p>Keep the same observation and switch which state is true. Then lower the observed difference and see how the type of outcome changes.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="error-truth">True difference in this model</label>
        <select class="lab-select" id="error-truth"><option value="null">Zero (null true)</option><option value="shift">+1 unit (alternative true)</option></select>
        <label for="error-observed">Observed difference <span data-error-observed aria-hidden="true"></span></label>
        <input id="error-observed" type="range" min="-1" max="2" step="0.1" value="0.8">
        <label for="error-alpha">Significance level α</label>
        <select class="lab-select" id="error-alpha">${levels}</select>
        <p class="lab-assumption">The prespecified alternative is an increase. The estimated difference has a known standard error of 0.4 units.</p>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table contingency-table" aria-label="Decisions under each true state">
          <thead><tr><td></td><th scope="col">Do not reject</th><th scope="col">Reject</th></tr></thead>
          <tbody>
            <tr><th scope="row">Null true</th><td data-test-cell>Correct</td><td data-test-cell>Type I</td></tr>
            <tr><th scope="row">Null false</th><td data-test-cell>Type II</td><td data-test-cell>Correct</td></tr>
          </tbody>
        </table>
        <figcaption>The marked cell combines the decision with the true state. In an actual test the state is unknown.</figcaption>
      </figure>
    </div>
    <p role="status" class="lab-reading" data-reading></p>`;
  const truth = container.querySelector("#error-truth");
  const observed = container.querySelector("#error-observed");
  const level = container.querySelector("#error-alpha");
  const cells = [...container.querySelectorAll("[data-test-cell]")];
  const labels = cells.map(cell => cell.textContent);
  const reading = container.querySelector("[data-reading]");
  function update() {
    const value = observed.valueAsNumber;
    const isNull = truth.value === "null";
    const alpha = Number(level.value) / 100;
    const p = normalPValue(value / 0.4, "greater");
    const { rejects, outcome } = testDecision(p, alpha, isNull);
    const active = (isNull ? 0 : 2) + Number(rejects);
    const { beta } = rightTestErrors(1, 0.4, alpha);
    container.querySelector("[data-error-observed]").textContent = number.format(value);
    cells.forEach((cell, index) => {
      cell.dataset.countRole = index === active ? "part" : "";
      cell.textContent = labels[index] + (index === active ? " •" : "");
    });
    reading.textContent = `${outcome}. Under a true null, the Type I rate is ${probabilityLabel(alpha)}. At a true shift of +1, the Type II rate is ${probabilityLabel(beta)}.`;
  }
  truth.addEventListener("change", update);
  level.addEventListener("change", update);
  observed.addEventListener("input", update);
  update();
}
