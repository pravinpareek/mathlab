const tex = String.raw;

export const lesson = {
  id: "w20-l01",
  summary: "Combine forecasts across a hierarchy, derive a weighted reconciliation, and check coherence separately from forecast accuracy.",
  opening: "Your regional forecasts add up to 90 orders, while the company forecast says 120 for the same day. Each estimate came from a plausible model. Which numbers should change so teams can plan from one consistent set of forecasts?",
  objectives: [
    "Check whether a set of forecasts is coherent for the same origin, horizon, and units.",
    "Compute bottom-up, top-down, and weighted reconciled forecasts.",
    "Explain why point coherence alone says little about accuracy or interval coverage.",
  ],
  sections: [
    { id: "intuition", title: "Trace how the hierarchy adds up", minutes: 6 },
    { id: "explore", title: "Reconcile a total and redistribute a gap", minutes: 9 },
    { id: "derivations", title: "Derive a constrained reconciliation", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute coherent forecasts in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Actuals follow an accounting identity", text: "If two nonoverlapping regions cover all orders, the total equals their sum. Align forecasts to the same target dates, issue time, and quantity before checking additivity. Forecast coherence means the estimates obey the same identity as the actuals." },
    { title: "Methods protect different information", text: "Bottom-up keeps detailed forecasts and derives their total. Top-down keeps the total and allocates it by shares known at the forecast origin. A weighted reconciliation keeps all three inputs in view and penalizes changes according to how much you trust each forecast." },
    { title: "A coherent forecast can still be wrong", text: "Adding up is a consistency check. Forecast accuracy still needs evaluation on later outcomes and can change differently at the regional and total levels. Use aligned error metrics at the levels where decisions are made." },
  ],
  labs: ["compare-reconciliation-methods", "redistribute-forecast-gap"],
  derivations: [
    { title: "Write the summing rule", steps: [
      { text: "Let b contain the two regional forecasts. A summing matrix S has one row for the total and one row for each region. Multiplying S by the regional vector yields an additive total and the original regions. This construction is bottom-up.", math: tex`\begin{gathered}S=\begin{bmatrix}1&1\\1&0\\0&1\end{bmatrix}\\
        Sb=(b_A+b_B,b_A,b_B)^\top\end{gathered}`, plain: "The total row sums the regions, and the other two rows copy them." },
      { text: "For top-down reconciliation, allocate a company forecast T with shares s and one minus s. For example, T = 120 and shares 0.6 and 0.4 give 72 and 48. If you estimate shares from actuals, use information available before the forecast origin.", math: tex`A=sT,\quad B=(1-s)T`, plain: "The two forecast shares must sum to one so the allocated regions preserve the total." },
    ] },
    { title: "Distribute an incoherent gap using weighted adjustments", steps: [
      { text: "Let the separately produced forecasts be x = (T, A, B). Their gap is g = T − A − B, and adjusted forecasts x + δ must have zero gap. Pick positive variance weights v. Minimize half the sum of squared adjustments divided by the weights, subject to the add-up constraint. A larger v makes a move less costly.", math: tex`\begin{gathered}\min_\delta \tfrac12\sum_i \delta_i^2/v_i\\
        g+\delta_T-\delta_A-\delta_B=0\end{gathered}`, plain: "Choose the smallest weighted adjustment that removes the original gap." },
      { text: "With multiplier λ added times the constraint, differentiate with respect to each adjustment. This gives −λv for the total and +λv for each region. Substitute them into the constraint to obtain λ = g divided by the sum of weights. Equal weights split the gap into thirds. The weighted squared loss is strictly convex on the constraint, so the solution is unique.", math: tex`\begin{gathered}V=v_T+v_A+v_B,\quad\lambda=g/V\\
        (\delta_T,\delta_A,\delta_B)\\
        =\lambda(-v_T,v_A,v_B)\end{gathered}`, plain: "Adjust the total against the original gap and the regions in its direction, in proportion to their weights." },
      { text: "An unconstrained projection can produce a negative forecast even when the original values are nonnegative. If nonnegativity is required, include it in the optimization. Clipping just one region afterward can break additivity. The rule above uses diagonal weights and does not account for correlated forecast errors.", math: tex`T'+(-A')+(-B')=0`, plain: "Check the final solution against the required constraints, including the add-up identity." },
    ] },
    { title: "Keep predictive uncertainty coherent", steps: [
      { text: "Total uncertainty depends on how regional outcomes move together. The variance of their sum includes the covariance. To get interval endpoints from simulation, sum each paired regional scenario, then take quantiles of those totals. Adding marginal interval endpoints generally does not give an interval at the same probability level.", math: tex`\begin{gathered}\operatorname{Var}(A+B)=\operatorname{Var}(A)\\
        {}+\operatorname{Var}(B)+2\operatorname{Cov}(A,B)\end{gathered}`, plain: "Aggregate paired outcomes first so the dependence between regional futures is retained." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compare accuracy before and after reconciliation", scenario: "Unreconciled forecasts are total 120, region A 50, and region B 40. Actuals are 100, 45, and 55.", steps: ["The initial gap is 30. Equal-weight reconciliation gives (110, 60, 50).", "MAE across the three values falls from 40/3 to 30/3 = 10, but region A's error rises from 5 to 15.", "Compare both coherence and the loss for each operational level."] },
    { domain: "Technology", title: "Put extra adjustment into a less trusted total", scenario: "For the same unreconciled forecasts (120, 50, 40), use weights (4, 1, 1).", steps: ["The multiplier is 30/6 = 5.", "The adjustments are (−20, +5, +5).", "The coherent result is (100, 55, 45), so most of the gap moves through the total."] },
    { domain: "Business", title: "Allocate a demand plan by known shares", scenario: "A company forecast gives 200 units. The last approved allocation shares available at the origin are 55% and 45%.", steps: ["Region A is assigned 200 × 0.55 = 110.", "Region B receives 90.", "The shares preserve the company forecast. Compare them with later demand without using later shares to rewrite the issued forecast."] },
    { domain: "Finance", title: "Aggregate toy cash scenarios before taking a percentile", scenario: "Two equally likely regional cash-flow scenarios are (20, 80) and (80, 20).", steps: ["Both total cash-flow outcomes are 100.", "The high regional outcomes of 80 never occur together in these scenarios.", "Adding the two regional highs gives 160, which is not an outcome of the paired scenario model."] },
  ],
  python: {
    file: "assets/python/hierarchical_forecasts.py",
    description: "Run bottom-up, top-down, equal-weight and unequal-weight reconciliation on the same three forecasts.",
    output: "Bottom-up: 90, 50, 40\nTop-down: 120, 72, 48\nEqual weights: 110, 60, 50\nFlexible total: 100, 55, 45",
    task: "Give region A weight four and each other forecast weight one. Predict the reconciled result.",
    taskAnswer: "The gap of 30 gives multiplier five. The adjustments are (−5, +20, +5) and the forecast becomes (115, 70, 45).",
  },
  exercises: [
    { id: "hierarchy-bottom-up-total", kind: "number", unit: "number", tolerance: 0, title: "Preserve the regional forecasts", prompt: "The separately forecast total is 125 and the regions report forecasts of 44 and 56. What total does bottom-up use?", answer: 100, distractors: [{ value: 125, feedback: "125 is the independent total. Bottom-up uses the sum of both region forecasts." }, { value: 25, feedback: "25 is the difference between the independent total and the region sum." }], hints: ["Keep both regional forecasts unchanged.", "Add 44 and 56."], explanation: "The coherent bottom-up total is 44 + 56 = 100." },
    { id: "hierarchy-top-down-share", kind: "number", unit: "number", tolerance: 0, title: "Allocate a top-down forecast", prompt: "The total is 150 and A's share is 60%. What forecast does region B receive?", answer: 60, distractors: [{ value: 90, feedback: "90 is A's allocation. B uses the remaining 40%." }, { value: 40, feedback: "40% is B's share, which must be multiplied by the total." }], hints: ["The shares must sum to one.", "Multiply 150 by 0.4."], explanation: "B receives 150 × 0.4 = 60." },
    { id: "hierarchy-weighted-adjustment", kind: "number", unit: "number", tolerance: 0, title: "Adjust the less trusted total", prompt: "Unreconciled forecasts are (120, 50, 40), with variance weights (4, 1, 1). What is the adjusted total?", answer: 100, distractors: [{ value: 110, feedback: "110 uses equal weights. With weight four the total absorbs more of the gap." }, { value: 140, feedback: "The total starts above the regional sum, so the adjustment lowers it." }], hints: ["The gap is 30 and the sum of weights is six.", "Subtract 30 × 4/6 from 120."], explanation: "The total falls by 20 to 100." },
    { id: "hierarchy-coherence-accuracy", kind: "choice", title: "Interpret a coherent result", prompt: "After reconciliation the total equals the sum of its two region estimates. What follows?", answer: "identity", options: [{ id: "identity", text: "The forecasts satisfy the add-up identity. Accuracy must still be evaluated on actuals." }, { id: "better", text: "All three forecasts become more accurate.", feedback: "An adjustment that improves consistency can move an individual forecast away from its actual." }, { id: "perfect", text: "There can no longer be forecast error.", feedback: "Forecasts can add up correctly and still differ from all observed outcomes." }], hints: ["Adding up only compares forecasts with each other.", "Accuracy requires comparison with actual outcomes."], explanation: "Coherence imposes an accounting identity, not a particular forecast error." },
    { id: "hierarchy-uncertainty", kind: "choice", title: "Build an interval for a total", prompt: "You have paired future scenarios for the two regions. How should you estimate a central interval for the total?", answer: "aggregate", options: [{ id: "aggregate", text: "Sum the regions within each scenario, then find quantiles of the totals." }, { id: "add", text: "Add the regional lower endpoints and add the regional upper endpoints.", feedback: "The two marginal extremes may not occur in the same scenario." }, { id: "mix", text: "Independently shuffle one region's scenarios before adding them.", feedback: "Shuffling changes the dependence and can change the distribution of the total." }], hints: ["Keep the pairing of outcomes from the same possible future.", "Compute the aggregate outcome before taking a quantile."], explanation: "Summing paired outcomes preserves dependence at the total level." },
    { id: "hierarchy-constrained-demand", kind: "choice", title: "Preserve nonnegativity and coherence together", prompt: "An unconstrained reconciliation returns a negative regional demand forecast. Both nonnegativity and additivity are required. Which step handles both?", answer: "constrain", options: [{ id: "constrain", text: "Solve a reconciliation with both constraints in the optimization." }, { id: "clip", text: "Set only that region to zero and keep the total unchanged.", feedback: "Changing just one region changes the sum, so coherence can be lost." }, { id: "leave", text: "Keep the negative value because all coherent forecasts are feasible.", feedback: "The add-up identity alone does not ensure nonnegative demand." }], hints: ["Both requirements must hold at the same time.", "Changing one forecast after the solve can violate the other constraint."], explanation: "Solve within the intersection of the add-up constraint and the nonnegative domain." },
  ],
  checklist: [
    { id: "align-hierarchy-forecasts", text: "I can align units, origin, and target before checking coherence." },
    { id: "compare-top-and-bottom", text: "I can compute bottom-up and top-down forecasts and explain what they preserve." },
    { id: "derive-weighted-reconciliation", text: "I can compute weighted adjustments and check the resulting total." },
    { id: "evaluate-coherent-predictions", text: "I can assess accuracy by level and aggregate paired predictive scenarios." },
  ],
  formulas: [
    { id: "hierarchical-summing-rule", title: "Hierarchical forecast summing rule", tex: tex`Sb=(b_A+b_B,b_A,b_B)^\top`, plain: "Generate all levels of the hierarchy from the same bottom-level forecasts.", meaning: "Use compatible units and nonoverlapping regions that sum to the total.", keywords: "hierarchical forecast summing matrix bottom-up coherent regions aggregate" },
    { id: "weighted-forecast-reconciliation", title: "Weighted reconciliation of a forecast gap", tex: tex`\begin{gathered}g=T-A-B\\V=v_T+v_A+v_B\\
        (\delta_T,\delta_A,\delta_B)\\
        =(g/V)(-v_T,v_A,v_B)\end{gathered}`, plain: "Distribute the independent forecast disagreement proportionally to adjustable variance weights.", meaning: "Uses positive diagonal weights, one coherence constraint, and no nonnegativity constraints.", keywords: "forecast reconciliation weighted least squares positive variance adjustments coherence" },
    { id: "aggregate-forecast-variance", title: "Variance of the aggregate forecast", tex: tex`\begin{gathered}\operatorname{Var}(A+B)\\
        =\operatorname{Var}(A)+\operatorname{Var}(B)\\
        {}+2\operatorname{Cov}(A,B)\end{gathered}`, plain: "Add the two variances and twice their covariance.", meaning: "Regional uncertainty can amplify or cancel when combined. Use joint outcomes for aggregate quantiles.", keywords: "aggregate prediction variance covariance hierarchy uncertainty intervals joint scenarios" },
  ],
};
