const tex = String.raw;

export const lesson = {
  id: "w24-l03",
  summary: "Build an abstaining policy, report subgroup coverage and errors with denominators, and stress its review load under a changed case mix.",
  opening: "A model can act automatically on confident outputs and send uncertain ones to a human. How do you tell whether the policy remains useful for each group when the review queue changes?",
  objectives: [
    "Calculate automation coverage and error conditional on an automatic decision.",
    "Interpret a subgroup error interval, including a zero-error or zero-coverage group.",
    "Stress a fixed abstention rule against shifts in group mix and review capacity.",
  ],
  sections: [
    { id: "intuition", title: "Define what happens when the model abstains", minutes: 6 },
    { id: "explore", title: "Vary the band and stress the mixture", minutes: 9 },
    { id: "derivations", title: "Derive coverage, conditional error, and workload", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Score subgroup decisions in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Abstention sends the case somewhere", text: "A model can mark a likely error, clear a likely correct output, or defer an uncertain score to review. This lesson treats the middle option as consuming one human review slot. Describe the fallback so its capacity and response time are measurable." },
    { title: "Each rate answers a different question", text: "Coverage uses the fraction of all cases handled automatically. Automated error uses the fraction of errors among automatic decisions. When many examples are deferred, a small automated error can coexist with low coverage. A group with no automation has undefined conditional error." },
    { title: "An aggregate can hide a weak subgroup", text: "Report each group's numerator and denominator, then compare intervals on held-out data. A group with zero observed errors can still have substantial uncertainty. A fixed policy with adequate workload on one mixture may overload staff in another." },
  ],
  labs: ["examine-abstention-band", "stress-subgroup-mixture"],
  derivations: [
    { title: "Define the decisions and denominators", steps: [
      { text: "Use a lower score cutoff L and an upper cutoff U. Clear a case below L, mark it positive at or above U, and review when L ≤ s < U. With L = U there is no band. The case outputs are scored against independently audited labels for the original output.", math: tex`\begin{gathered}A=\mathbf1\{s<L\text{ or }s\ge U\}\\
Q=n-\sum_i A_i\end{gathered}`, plain: "A marks automation. The complement counts cases deferred to review." },
      { text: "At band [0.30, 0.70), eight of twelve cases remain automated and two of those are wrong. Coverage is 8/12 and automated error is 2/8. The four review cases are outside that error denominator. If the band sends every case to review, coverage is zero and the automated error rate is undefined.", math: tex`\begin{gathered}\mathrm{coverage}=8/12\\\mathrm{error}_{\rm auto}=2/8=0.25\end{gathered}`, plain: "Use the total group count for coverage and only automated cases for its conditional error." },
    ] },
    { title: "Quantify uncertainty within a group", steps: [
      { text: "The routine group has two errors among four automatic decisions. The complex group has none among four. A standard normal interval based only on the estimated variance would give a zero width at zero errors. A Wilson interval instead inverts a binomial score test, allowing a nonzero upper endpoint.", math: tex`\begin{gathered}\hat p=e/m\\
|\hat p-p|\le z\sqrt{p(1-p)/m}\end{gathered}`, plain: "Solve this score inequality for candidate rates p. Here m counts automatic cases in that subgroup." },
      { text: "At zero errors, square the inequality and solve for p > 0. It gives p ≤ z²/(m + z²), and zero is also included. With m = 4 and z = 1.96, the upper endpoint is about 0.490. This approximate interval assumes a fixed rule and independently sampled cases within the relevant subgroup. The lab's counts are small and intended for illustration.", math: tex`\begin{gathered}U=\frac{z^2}{m+z^2}\\
U\approx0.490\quad(m=4)\end{gathered}`, plain: "Zero observed errors can still be compatible with a high subgroup error rate." },
    ] },
    { title: "Project workload and errors under a changed mix", steps: [
      { text: "For group g with share w_g and coverage c_g, the expected automation share is the weighted sum of c_g. Multiply its complement by total volume to get projected reviews. If r_g is group error conditional on automation, first weight by w_g c_g, then divide by total automation share. Sum over groups with positive automated share w_g c_g. If no cases are automated overall, the automated error rate is undefined.", math: tex`\begin{gathered}c=\sum_g w_g c_g\\
Q=N(1-c)\\r=\frac{\sum_{g:\,w_gc_g>0} w_gc_gr_g}{c},\quad c>0\end{gathered}`, plain: "Weight conditional errors by how many automated cases each group contributes." },
      { text: "At a half-complex mix, expected reviews are 40 of 120 before stress. Compressing complex scores toward 0.5 puts all complex cases in review, while routine coverage stays 2/3. Overall coverage falls to 1/3 and projected reviews rise to 80, above the 60-slot limit. A projection under a stated scenario is a planning quantity rather than a guarantee about a future queue.", math: tex`\begin{gathered}c=\tfrac12(\tfrac23)+\tfrac12(0)=\tfrac13\\
Q=120(1-\tfrac13)=80\end{gathered}`, plain: "Stress-test capacity and error risk with the rule fixed." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Route uncertain extractions", scenario: "A document system defers low-confidence fields to a reviewer.", steps: ["Report automation coverage by document type.","Use audited original outputs to measure errors among automatic decisions.","Check whether the fallback team can handle the deferred volume."] },
    { domain: "Technology", title: "Check performance with few rare-case observations", scenario: "A rare alert category has zero wrong automatic decisions among four cases.", steps: ["Report 0/4 alongside the estimate of zero.","A Wilson 95% interval gives an upper limit near 49% for the toy example.","Obtain a larger independent sample before treating the category as reliable."] },
    { domain: "Business", title: "Project operating load at a new mix", scenario: "Case volume is 200, with 40% in a group whose coverage is 50%. The other group has 75% coverage.", steps: ["Overall coverage is 0.4 × 0.50 + 0.6 × 0.75 = 0.65.","Projected reviews are 200 × 0.35 = 70.","Compare the 70 reviews with staffing and response-time constraints."] },
    { domain: "Finance", title: "Constrain an illustrative audit suggestion", scenario: "An experimental rule handles routine records automatically but defers rare transaction formats.", steps: ["Track counts, coverage, and errors in each predefined format group.","Hold the rule fixed when inspecting a less familiar mix.","Require the manual fallback to fit the available reviewers at peak volume."] },
  ],
  python: {
    file: "assets/python/selective_routing.py",
    description: "Score the half-width rule and calculate Wilson intervals and workload under subgroup stress.",
    output: "Complete case counts: auto 8/12, errors 2/8, reviews 4\nRoutine: errors 2/4, complex: errors 0/4\nComplex zero-error Wilson upper bound: 0.490\nProjected reviews at half-complex mix: base 40, stress 80",
    task: "Compress complex scores and set the complex share to one-quarter. Compute the projected workload.",
    taskAnswer: "Projected coverage is 0.75 × (2/3) = 0.50, so 60 of the 120 cases would be reviewed in expectation.",
  },
  exercises: [
    { id: "abstention-coverage", kind: "number", unit: "number", tolerance: 0, title: "Compute automation coverage", prompt: "A policy handles 80 of 100 cases automatically. Enter automation coverage as a decimal.", answer: 0.8, distractors: [{"value":0.2,"feedback":"That is the share deferred for review."}], hints: ["Coverage uses all eligible cases in the denominator.","Divide the 80 automatic decisions by 100."], explanation: "Automation coverage is 80/100 = 0.8." },
    { id: "abstention-error-denominator", kind: "number", unit: "number", tolerance: 0, title: "Compute conditional error", prompt: "A policy makes 4 errors among 40 automatic decisions and defers another 60 cases. Enter automated error as a decimal.", answer: 0.1, distractors: [{"value":0.04,"feedback":"That divides by every case. The question conditions on automation."}], hints: ["Restrict the denominator to automatic decisions.","Divide 4 by 40."], explanation: "Automated error is 4/40 = 0.1." },
    { id: "abstention-stress-workload", kind: "number", unit: "number", tolerance: 0, title: "Project the review workload", prompt: "There are 120 cases. Coverage is 2/3 in a group that makes up 75% of cases and zero in the rest. How many reviews are projected?", answer: 60, distractors: [{"value":40,"feedback":"Forty would be the workload if every case had two-thirds coverage."}], hints: ["Weight coverage by the group shares.","Coverage is 0.75 × 2/3 = 0.5. Review the remaining half."], explanation: "The projected review count is 120 × (1 − 0.5) = 60." },
    { id: "abstention-undefined", kind: "choice", title: "Interpret zero coverage", prompt: "Every case from a subgroup is sent to a human. What is the subgroup's conditional automated error rate?", answer: "undefined", options: [{"id":"undefined","text":"Undefined, because there are no automatic decisions."},{"id":"zero","text":"Zero, because no automatic errors were seen.","feedback":"Both the automated error count and the denominator are zero."},{"id":"one","text":"One, because abstention is an error.","feedback":"The specified metric conditions on automatic decisions only."}], hints: ["Find the denominator of automated error.","The denominator is zero in this group."], explanation: "A conditional rate is undefined when no cases satisfy its condition." },
    { id: "abstention-zero-errors", kind: "choice", title: "Read uncertainty in a small group", prompt: "A fixed policy has zero errors on four independently sampled automatic decisions in a subgroup. Which claim is supported?", answer: "uncertain", options: [{"id":"uncertain","text":"The observed rate is zero, with substantial uncertainty about the true rate."},{"id":"perfect","text":"The subgroup's true error rate is known to be zero.","feedback":"A small sample can contain zero errors when the true rate is positive."},{"id":"higher","text":"The true rate must be above 50%.","feedback":"The observed sample does not establish such a lower bound."}], hints: ["Separate a sample proportion from a population rate.","Think about a nonzero chance of seeing four correct decisions in a row."], explanation: "The zero sample estimate and a nonzero range of plausible rates can both hold." },
    { id: "abstention-cohort-shift", kind: "choice", title: "Make a defensible stress check", prompt: "A subgroup becomes harder to automate, so its abstention rate doubles. What should you check before deploying the unchanged rule?", answer: "load", options: [{"id":"load","text":"Recompute projected review workload by group and compare it with capacity."},{"id":"ignore","text":"Keep the old workload because the score cutoffs are unchanged.","feedback":"A fixed cutoff can send a different number of cases to review when scores shift."},{"id":"accuracy","text":"Look only at pooled automated accuracy.","feedback":"Accuracy on accepted cases omits how many cases need review."}], hints: ["A fixed rule can receive a changed score distribution.","Workload is the count of all deferred cases."], explanation: "The original staffing estimate may no longer apply to the shifted case mix." },
  ],
  checklist: [
    { id: "abstention-rules", text: "I can define the automated decisions and the fallback action." },
    { id: "abstention-denominators", text: "I can report subgroup counts, coverage, and conditional automated error." },
    { id: "abstention-uncertainty", text: "I can interpret wide error intervals and undefined rates." },
    { id: "abstention-capacity", text: "I can project review workload under a named stress and compare it with capacity." },
  ],
  formulas: [
    { id: "selective-coverage-risk", title: "Automation coverage and selective error", tex: tex`\begin{gathered}c=m/n\\r=e/m\quad(m>0)\end{gathered}`, plain: "m is automated cases, n is all cases, and e is automated errors.", meaning: "Report both denominators and mark zero automation as undefined for error.", keywords: "selective prediction abstention coverage risk subgroup" },
    { id: "selective-zero-wilson-bound", title: "Wilson upper bound after zero observed errors", tex: tex`U=\frac{z^2}{m+z^2}`, plain: "The binomial score interval can have a nonzero upper endpoint even after zero errors.", meaning: "Use m ≥ 1 independent automatic decisions with the same subgroup error probability under a fixed rule.", keywords: "Wilson binomial confidence interval zero errors" },
    { id: "selective-projected-review-volume", title: "Projected workload under a subgroup mixture", tex: tex`\begin{gathered}c=\sum_g w_gc_g\\Q=N(1-c)\end{gathered}`, plain: "Weight group coverage by deployment shares and take the complement.", meaning: "Check projected reviews against staffing, then stress the assumptions.", keywords: "review capacity subgroup mixture projected abstention" },
  ],
};
