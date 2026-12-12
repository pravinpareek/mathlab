import { auditReview, retrievalPolicies, reviewQueries } from "./retrieval-review.js";

const policyOptions = selected => Object.entries(retrievalPolicies).map(([id, title]) =>
  `<option value="${id}"${selected === id ? " selected" : ""}>${title}</option>`,
).join("");

export function inspectRetrievalResults(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Inspect the evidence behind a retrieval result</h3>
      <p>Choose a query and ranking policy. Compare the returned excerpts with the relevant set. Scope tags describe the requested kind of guide in this toy collection.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="review-query">Labeled query</label>
      <select id="review-query" class="lab-select">${reviewQueries.map(query => `<option value="${query.id}">${query.text}</option>`).join("")}</select>
      <label for="review-policy">Ranking policy</label>
      <select id="review-policy" class="lab-select">${policyOptions("topic")}</select>
      <label for="review-limit">Result slots k</label>
      <select id="review-limit" class="lab-select"><option>1</option><option>2</option><option>3</option></select>
    </div><div>
      <ol data-review-results></ol>
      <p data-review-expected></p>
      <p data-review-note></p>
    </div></div><p class="lab-reading" role="status" data-reading></p>`;
  const queryControl = container.querySelector("#review-query");
  const policy = container.querySelector("#review-policy");
  const limit = container.querySelector("#review-limit");
  const list = container.querySelector("[data-review-results]");
  const expectedList = container.querySelector("[data-review-expected]");
  const note = container.querySelector("[data-review-note]");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const query = reviewQueries.find(item => item.id === queryControl.value);
    const { results, hits, expected, recall } = auditReview(query, policy.value, Number(limit.value));
    list.innerHTML = results.map(doc => `<li><strong>${doc.title}</strong><br>${doc.text}
      <small>Score ${Number(doc.score.toFixed(3))}. ${query.relevant.includes(doc.id) ? "Relevant" : "Outside the labeled relevant set"}.</small></li>`).join("");
    const missing = results.length ? "" : " No documents returned.";
    expectedList.textContent = expected.length ? "Labeled relevant guides: " + expected.join(", ") + "." : "This query has no relevant guide in the collection.";
    note.textContent = query.note;
    const recallText = recall === null ? "undefined for a query with no relevant documents" : `${hits}/${query.relevant.length}`;
    reading.textContent = `Precision at ${limit.value} = ${hits}/${limit.value}. Recall at ${limit.value} = ${recallText}.${missing}`;
  }
  for (const control of [queryControl, policy, limit]) control.addEventListener("change", update);
  update();
}

export function compareRetrievalAudit(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Test a policy change across the query set</h3>
      <p>Compare exact words with a candidate policy at the same depth. A case passes if all labeled relevant documents appear in the result slots. When there are none, it passes by returning no documents.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="audit-search-policy">Candidate policy</label>
      <select id="audit-search-policy" class="lab-select">${policyOptions("scope")}</select>
      <label for="audit-search-depth">Result slots k</label>
      <select id="audit-search-depth" class="lab-select"><option>1</option><option>2</option><option>3</option></select>
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Relevant documents returned by each policy">
        <thead><tr><th scope="col">Query</th><th scope="col">Exact words</th><th scope="col">Candidate</th></tr></thead><tbody></tbody>
      </table><figcaption>Counts show hits out of the relevant set. “Empty” means no document was returned.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const policy = container.querySelector("#audit-search-policy");
  const depth = container.querySelector("#audit-search-depth");
  const tbody = container.querySelector("tbody");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const k = Number(depth.value);
    const runs = reviewQueries.map(query => ({
      query, baseline: auditReview(query, "words", k), candidate: auditReview(query, policy.value, k),
    }));
    const label = (query, run) => query.relevant.length ? `${run.hits}/${query.relevant.length}` : run.results.length ? "Returned a result" : "Empty";
    tbody.innerHTML = runs.map(({ query, baseline, candidate }) => `<tr>
      <th scope="row">${query.text}</th>
      <td data-truth="${baseline.passes}">${label(query, baseline)}</td>
      <td data-truth="${candidate.passes}">${label(query, candidate)}</td>
    </tr>`).join("");
    const baseTotal = runs.filter(({ baseline }) => baseline.passes).length;
    const candidateTotal = runs.filter(({ candidate }) => candidate.passes).length;
    const failures = runs.filter(({ candidate }) => !candidate.passes).map(({ query }) => query.text);
    reading.textContent = `At depth ${k}, exact words passes ${baseTotal} of ${runs.length}. Candidate passes ${candidateTotal} of ${runs.length}. ${failures.length ? "Candidate misses: " + failures.join(", ") + "." : "All candidate cases pass."}`;
  }
  policy.addEventListener("change", update);
  depth.addEventListener("change", update);
  update();
}
