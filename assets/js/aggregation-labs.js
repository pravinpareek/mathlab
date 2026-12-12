import { poolCounts, weightedMean } from "./aggregation.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const percent = rate => `${number.format(rate * 100)}%`;
const cohort = (exposures, percentRate) => ({ exposures, successes: exposures * percentRate / 100 });
const methodA = { returning: 90, newVisitor: 40 };
const methodB = { returning: 80, newVisitor: 30 };

export function compareWeightedRates(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Resize the groups and predict the pooled rate</h3>
      <p>Start with 100 desktop visits and 300 mobile visits. Try equal sizes, then move one group to zero. The conversion rates in the model stay at 80% on desktop and 60% on mobile.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="pool-desktop">Desktop visits <span data-desktop-visits aria-hidden="true"></span></label>
        <input type="range" id="pool-desktop" min="0" max="400" step="5" value="100">
        <label for="pool-mobile">Mobile visits <span data-mobile-visits aria-hidden="true"></span></label>
        <input type="range" id="pool-mobile" min="0" max="400" step="5" value="300">
        <button type="button" class="button quiet" data-equal-visits>Match at 200 visits each</button>
      </div>
      <figure class="lab-drawing">
        <div class="pool-chart" aria-hidden="true">
          <div class="pool-scale"><span>100%</span><span>50%</span><span>0%</span></div>
          <div class="pool-frame">
            <div class="pool-columns" data-pool-columns>
              <div class="pool-group" data-cohort="desktop"><div class="pool-fill" style="--pool-rate:80%"></div></div>
              <div class="pool-group" data-cohort="mobile"><div class="pool-fill" style="--pool-rate:60%"></div></div>
            </div>
            <span class="pool-marker" data-pool-marker></span>
          </div>
        </div>
        <figcaption>
          <span class="aggregation-key"><span>Desktop</span><span>Mobile</span></span>
          Width shows the share of visits. Shaded height shows the group’s rate. The dashed line shows how high the shaded area would reach if spread across the full width.
        </figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const desktop = container.querySelector("#pool-desktop");
  const mobile = container.querySelector("#pool-mobile");
  const columns = container.querySelector("[data-pool-columns]");
  const marker = container.querySelector("[data-pool-marker]");
  const reading = container.querySelector("[data-reading]");
  const equalRate = weightedMean([{ value: 0.8, weight: 1 }, { value: 0.6, weight: 1 }]);

  function update() {
    const desktopGroup = cohort(desktop.valueAsNumber, 80);
    const mobileGroup = cohort(mobile.valueAsNumber, 60);
    const pooled = poolCounts([desktopGroup, mobileGroup]);
    container.querySelector("[data-desktop-visits]").textContent = desktopGroup.exposures;
    container.querySelector("[data-mobile-visits]").textContent = mobileGroup.exposures;
    columns.style.gridTemplateColumns = `minmax(0, ${desktopGroup.exposures}fr) minmax(0, ${mobileGroup.exposures}fr)`;
    marker.hidden = pooled.rate === null;

    if (pooled.rate === null) {
      reading.textContent = "There are no visits in either group. The pooled rate is undefined.";
      return;
    }
    marker.style.bottom = `${pooled.rate * 100}%`;
    const contrast = desktopGroup.exposures > 0 && mobileGroup.exposures > 0
      ? ` Giving both groups equal weight yields ${percent(equalRate)}.`
      : " Only the group with visits contributes.";
    reading.textContent = `Desktop converts ${desktopGroup.successes} of ${desktopGroup.exposures} visits. Mobile converts ${mobileGroup.successes} of ${mobileGroup.exposures}. The pooled rate is ${pooled.successes} of ${pooled.exposures}, or ${percent(pooled.rate)}.${contrast}`;
  }

  desktop.addEventListener("input", update);
  mobile.addEventListener("input", update);
  container.querySelector("[data-equal-visits]").addEventListener("click", () => {
    desktop.value = 200;
    mobile.value = 200;
    update();
  });
  update();
}

function comparisonRow(label, group) {
  return `<div class="mix-group">
    <strong>${label}</strong>
    <div class="mix-bar"><span>A</span><div class="mix-track"><span data-mix-a="${group}"></span></div><span data-rate-a="${group}"></span></div>
    <div class="mix-bar"><span>B</span><div class="mix-track"><span data-mix-b="${group}"></span></div><span data-rate-b="${group}"></span></div>
  </div>`;
}

export function exploreMixReversal(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Change the mix and see which method leads</h3>
      <p>Method A converts better within both visitor groups. Check which method leads overall with the starting mixes. Match both mixes at 50/50, then try 50 returning visits for A and 70 for B.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="mix-a">Returning visits for A <span data-mix-visits-a aria-hidden="true"></span></label>
        <input type="range" id="mix-a" min="0" max="100" step="10" value="20">
        <label for="mix-b">Returning visits for B <span data-mix-visits-b aria-hidden="true"></span></label>
        <input type="range" id="mix-b" min="0" max="100" step="10" value="80">
        <button type="button" class="button quiet" data-match-mixes>Match mixes at 50/50</button>
        <button type="button" class="button quiet" data-reset-mixes>Reset example</button>
        <p class="lab-assumption">Each method has 100 visits. New visitors make up the rest. The modeled group rates stay fixed.</p>
      </div>
      <figure class="lab-drawing">
        <div class="mix-chart" aria-hidden="true">
          ${comparisonRow("Returning visitors", "returning")}
          ${comparisonRow("New visitors", "newVisitor")}
          ${comparisonRow("Overall", "overall")}
        </div>
        <figcaption>Bar lengths show conversion rates on the same 0% to 100% scale.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const visitsA = container.querySelector("#mix-a");
  const visitsB = container.querySelector("#mix-b");
  const reading = container.querySelector("[data-reading]");

  function showRate(group, method, rate) {
    container.querySelector(`[data-mix-${method}="${group}"]`).style.width = `${rate * 100}%`;
    container.querySelector(`[data-rate-${method}="${group}"]`).textContent = percent(rate);
  }

  for (const group of ["returning", "newVisitor"]) {
    showRate(group, "a", methodA[group] / 100);
    showRate(group, "b", methodB[group] / 100);
  }

  function update() {
    const returningA = visitsA.valueAsNumber;
    const returningB = visitsB.valueAsNumber;
    const pooledA = poolCounts([cohort(returningA, methodA.returning), cohort(100 - returningA, methodA.newVisitor)]);
    const pooledB = poolCounts([cohort(returningB, methodB.returning), cohort(100 - returningB, methodB.newVisitor)]);
    container.querySelector("[data-mix-visits-a]").textContent = returningA;
    container.querySelector("[data-mix-visits-b]").textContent = returningB;
    showRate("overall", "a", pooledA.rate);
    showRate("overall", "b", pooledB.rate);

    const gap = pooledA.successes - pooledB.successes;
    const comparison = gap === 0 ? "The overall rates tie."
      : `${gap > 0 ? "A" : "B"} leads overall by ${Math.abs(gap)} percentage ${Math.abs(gap) === 1 ? "point" : "points"}.`;
    reading.textContent = `A converts ${pooledA.successes} of 100 visits (${percent(pooledA.rate)}) and B converts ${pooledB.successes} of 100 (${percent(pooledB.rate)}). ${comparison} The modeled rates for returning visitors are 90% for A and 80% for B. For new visitors they are 40% for A and 30% for B.`;
  }

  visitsA.addEventListener("input", update);
  visitsB.addEventListener("input", update);
  container.querySelector("[data-match-mixes]").addEventListener("click", () => {
    visitsA.value = 50;
    visitsB.value = 50;
    update();
  });
  container.querySelector("[data-reset-mixes]").addEventListener("click", () => {
    visitsA.value = 20;
    visitsB.value = 80;
    update();
  });
  update();
}
