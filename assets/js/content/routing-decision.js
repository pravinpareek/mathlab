const tex = String.raw;

export const lesson = {
  id: "w24-l01",
  summary: "Specify the unit, policy, baseline, outcomes, and constraints for a scored human-review decision.",
  opening: "A team can review six of every twelve AI outputs. Its current rule sends every complex case to review. What evidence would justify replacing that rule with a score cutoff?",
  objectives: [
    "Specify the action, eligible units, measurement window, and operational baseline.",
    "Calculate policy cost and check a hard review limit on the same cases.",
    "Compare mature, shared outcomes and distinguish a replay from a deployment effect.",
  ],
  sections: [
    { id: "intuition", title: "Define the choice and the outcome", minutes: 6 },
    { id: "explore", title: "Compare rules and reveal delayed outcomes", minutes: 9 },
    { id: "derivations", title: "Derive policy cost and paired savings", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Replay the baseline and candidate in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A prediction becomes useful through an action", text: "The model produces an error score. The policy turns it into a review or clear decision on each eligible output. A capacity limit applies to the number of reviews. Define the decision time so the policy uses only inputs already available then." },
    { title: "A baseline is the real alternative", text: "Start with the workflow that would continue without the candidate. Here it reviews every complex case. Always-review and never-review are useful boundaries, but only the incumbent answers how much replacing the current practice would change replayed costs." },
    { title: "Ground truth must describe the original output", text: "An independent audit labels whether the original output was materially wrong, even for cleared cases. Review can intercept an error in this simplified model. If the new process changes label capture or reviewer performance, a replay needs follow-up evidence from a prospective evaluation." },
  ],
  labs: ["compare-routing-baseline", "inspect-matured-outcomes"],
  derivations: [
    { title: "Write down the decision contract", steps: [
      { text: "The unit is one eligible AI output at routing time. Let a = 1 mean review and a = 0 mean clear. Let y = 1 denote a material error in the original output. Review costs one unit and perfectly intercepts an error in this toy model. Clearing an erroneous output costs six.", math: tex`L(a,y)=a+6(1-a)y`, plain: "The first term charges all reviews. The second charges errors that are cleared." },
      { text: "The incumbent routes by case group. The candidate uses a score sᵢ and an inclusive cutoff τ. The total review count must fit the six-slot batch. A policy with a low projected cost can fail this requirement, which is checked before choosing among feasible alternatives.", math: tex`\begin{gathered}a_i=\mathbf1\{s_i\ge\tau\}\\Q=\sum_i a_i\le6\end{gathered}`, plain: "A fixed threshold defines the action; it does not guarantee a fixed workload in a new batch." },
    ] },
    { title: "Compare paired losses on the same cases", steps: [
      { text: "At the cutoff 0.70 the candidate reviews four and misses two. Its cost is 4 + 6 × 2 = 16. The incumbent reviews six and also misses two, for cost 18. A cutoff of 0.45 reviews seven and misses one, for cost 13, which would exceed review capacity.", math: tex`\begin{gathered}C_{\rm current}=18\\C_{\rm candidate}=16\\18-16=2\end{gathered}`, plain: "Two cost units are saved on this fully labeled batch at the feasible cutoff." },
      { text: "For each case subtract candidate loss from baseline loss. Summing these differences gives the same total saving as subtracting the totals. Dividing by the number of shared cases gives about 0.167 cost units per case. Freeze the metric and cutoff using earlier data before reporting final evidence on a held-out batch.", math: tex`\begin{gathered}d_i=L_{0i}-L_{1i}\\\bar d=\frac1n\sum_i d_i\end{gathered}`, plain: "A positive paired difference favors the candidate on the defined cost scale." },
    ] },
    { title: "Check outcome maturity before computing the score", steps: [
      { text: "Audit results arrive on different days. By day seven, eight labels are ready. Both policies must be scored on those same eight. Committed work still counts all twelve routing decisions. Never fill pending labels with zero errors.", math: tex`M_b=\{i:\mathrm{release}_i\le b\}`, plain: "Use the same as-of record of released outcomes in the numerator and denominator." },
      { text: "At day seven, scored costs are nine for the incumbent and four for the candidate, giving 5/8 = 0.625 units saved per scored case. The complete batch gives 2/12. Late labels can add systematically different cases, so an early signal needs a clearly marked denominator and a reevaluation after maturation.", math: tex`\begin{gathered}\bar d_7=5/8=0.625\\\bar d_{14}=2/12\approx0.167\end{gathered}`, plain: "Record the evaluation cutoff and pending count alongside every interim summary." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Evaluate review of generated summaries", scenario: "Review catches all modeled material errors and costs one unit on every reviewed output.", steps: ["Log the model score and review decision at issuance.","Audit original outputs on a shared cohort of reviewed and cleared cases.","Use the same loss weights and label definition for both policies."] },
    { domain: "Technology", title: "Protect queue capacity during an alert rollout", scenario: "An incumbent uses severity tags while a candidate ranks incidents by a score.", steps: ["Replay both rules on complete shifts.","Check whether either policy exceeds the same staffing limit in any shift.","Define tie handling and a fallback before a live test."] },
    { domain: "Business", title: "Match the outcome horizon to the decision", scenario: "A policy routes support tickets and the outcome is defined as a repeat contact within seven days.", steps: ["Log which tickets have completed seven days and whose reports are available.","Score both policies on the same mature tickets.","Report the pending cases and reevaluate once their outcomes arrive."] },
    { domain: "Finance", title: "Compare the relevant toy workflow", scenario: "An automated audit queue costs 24 units on shared test records. The current workflow costs 27.", steps: ["The relevant projected saving is three units against the actual incumbent.","Report any work or timing constraints separately.","Use a prospective comparison if the policy changes which outcomes can be observed."] },
  ],
  python: {
    file: "assets/python/routing_decision.py",
    description: "Replay a dozen cases at two thresholds and two outcome cutoffs.",
    output: "Day 7: 8 scored, 4 pending, savings per case 0.625\nDay 14: 12 scored, current cost 18, candidate cost 16\nCutoff 0.45: 7 reviews, cost 13, over capacity",
    task: "Increase the candidate cutoff to 0.90. Recalculate its workload and total cost on the complete batch.",
    taskAnswer: "Only A is reviewed. The other four erroneous outputs are missed, for cost 1 + 6 × 4 = 25.",
  },
  exercises: [
    { id: "frame-policy-cost", kind: "number", unit: "number", tolerance: 0, title: "Compute the policy loss", prompt: "A policy reviews five cases and misses two errors. Review costs one and a miss costs six. What is its total cost?", answer: 17, distractors: [{"value":12,"feedback":"Add the cost of all five reviews to the miss cost."}], hints: ["Calculate the charge for two misses.","Add five units of review cost."], explanation: "Total cost is 5 + 2 × 6 = 17." },
    { id: "frame-per-case-saving", kind: "number", unit: "number", tolerance: 0, title: "Use the shared denominator", prompt: "Baseline cost is 24 and candidate cost is 18 on the same twelve cases. How many cost units per case does the candidate save?", answer: 0.5, distractors: [{"value":6,"feedback":"Six is the batch saving. Divide by all twelve shared cases."}], hints: ["Subtract the candidate cost from the baseline cost.","Divide the difference by twelve."], explanation: "Savings are (24 − 18)/12 = 0.5 per case." },
    { id: "frame-pending-count", kind: "number", unit: "number", tolerance: 0, title: "Count the scored outcomes", prompt: "Twelve routes were issued and five outcome labels are pending. How many cases can contribute to either paired mean cost?", answer: 7, distractors: [{"value":12,"feedback":"The number of routes includes cases whose outcomes are still pending."}], hints: ["Remove pending labels from the scored cohort.","Compute 12 − 5."], explanation: "Seven cases currently have comparable labels." },
    { id: "frame-real-baseline", kind: "choice", title: "Choose the operational comparator", prompt: "Which comparison directly measures projected improvement if a team replaces its current manual rule?", answer: "incumbent", options: [{"id":"incumbent","text":"Evaluate the candidate against the current manual rule on the same cases."},{"id":"always","text":"Compare with always reviewing every case only.","feedback":"That benchmark may be useful but does not represent the workflow being replaced."},{"id":"separate","text":"Evaluate each policy on an unrelated set of cases.","feedback":"Differences in case mix can then enter the comparison."}], hints: ["Ask what would happen if the team changed nothing.","Use that rule on the same eligible records."], explanation: "The incumbent is the relevant alternative for the replacement decision." },
    { id: "frame-capacity", kind: "choice", title: "Enforce a hard review limit", prompt: "A candidate costs 13 units and reviews seven cases. Only six can be reviewed. How should the team interpret the replay?", answer: "infeasible", options: [{"id":"infeasible","text":"The cutoff is infeasible under the stated limit."},{"id":"best","text":"Choose it because 13 is the lowest observed cost.","feedback":"A low cost is useful only if the policy can be operated."},{"id":"average","text":"Clear the capacity check because the mean cost is low.","feedback":"Capacity is measured in reviews, separately from cost."}], hints: ["Compare seven routes with the six slots.","Check feasibility before ranking candidate costs."], explanation: "The candidate requires one review beyond capacity." },
    { id: "frame-retrospective-limit", kind: "choice", title: "Read a policy replay carefully", prompt: "Which change threatens the replay's assumption that the two rules use comparable outcome labels?", answer: "capture", options: [{"id":"capture","text":"The deployed rule changes which cleared outputs ever get audited."},{"id":"cost","text":"The report displays per-case and total costs from the same labels.","feedback":"Those are equivalent summaries at a fixed denominator."},{"id":"units","text":"The report converts time from hours to minutes consistently.","feedback":"Consistent unit conversion does not selectively change labels."}], hints: ["Think about how an original error gets observed.","Missing labels may depend on the chosen action."], explanation: "A change in label capture can bias comparisons and calls for an independent audit or prospective design." },
  ],
  checklist: [
    { id: "frame-unit-outcome", text: "I can specify the intervention, unit, outcome, and timing." },
    { id: "frame-actual-baseline", text: "I can name the incumbent and define a cost model for both policies." },
    { id: "frame-paired-cohort", text: "I can compare shared mature cases and report the pending count." },
    { id: "frame-capacity-bound", text: "I can separate hard operating constraints from an observed cost advantage." },
  ],
  formulas: [
    { id: "routing-case-loss", title: "Loss per review-routing decision", tex: tex`L(a,y)=c_Ra+c_M(1-a)y`, plain: "Every review costs c_R and a cleared error costs c_M.", meaning: "The toy model assumes review intercepts the error.", keywords: "routing policy loss review cost miss model" },
    { id: "routing-paired-savings", title: "Mean paired policy savings", tex: tex`\bar d=\frac1n\sum_i(L_{0i}-L_{1i})`, plain: "Subtract candidate loss from baseline loss on each common case.", meaning: "Positive values favor the candidate on the chosen cost scale.", keywords: "decision baseline paired difference unit of analysis" },
    { id: "routing-workload-capacity", title: "Review workload constraint", tex: tex`Q=\sum_i a_i\le K`, plain: "The number of reviews must fit the available slots K.", meaning: "Check workload separately from expected cost or accuracy.", keywords: "review limit staffing capacity guardrail" },
  ],
};
