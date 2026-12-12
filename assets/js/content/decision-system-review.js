const tex = String.raw;

export const lesson = {
  id: "w24-l05",
  summary: "Defend a model-backed routing policy using a frozen validation choice, held-out calibration and paired costs, and explicit stress limits.",
  opening: "The decision owner asks whether the model should replace the current review workflow. Build the evidence, then decide which risks still need to be managed before launch.",
  objectives: [
    "Use separate calibration, validation, and held-out data for the decisions they support.",
    "Report policy costs, workload, paired uncertainty, and calibration on the same later cases.",
    "Defend a scoped decision using normal operations, named stresses, and a monitoring plan.",
  ],
  sections: [
    { id: "intuition", title: "Define what a decision review must establish", minutes: 6 },
    { id: "explore", title: "Freeze the policy and stress it", minutes: 9 },
    { id: "derivations", title: "Assemble and interpret the evaluation", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Reproduce the capstone in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Choose the operating rule once before the final test", text: "First estimate probabilities from an earlier labeled cohort. Choose the routing cutoff on validation outcomes under the staffing limit. Freeze it before opening held-out outcomes. The interactive comparison shows what different validation constraints would select. In a real review, reserve fresh data after any decision informed by test results." },
    { title: "Check probabilities and decisions with different evidence", text: "Brier score describes the quality of predicted probabilities over the test cohort. Routing loss describes the consequences of decisions taken at one cutoff. Report both. Use the actual complex-case baseline, count every review, and audit original outputs even when they were cleared." },
    { title: "Test the plan where it would be used", text: "A stress forecast asks what would happen under a declared shift, such as greater volume or harder cases. Keep policy settings fixed so you can see which assumptions make the recommendation fail. Name a fallback with enough staffing or a way to restrict intake." },
  ],
  labs: ["audit-capstone-policy", "stress-capstone-policy"],
  derivations: [
    { title: "Calibrate early and select under validation capacity", steps: [
      { text: "Three coarse risk bands get probabilities from a calibration cohort. The counts are 4/40, 14/40, and 14/20 errors, giving probabilities 0.10, 0.35, and 0.70. The overall constant probability baseline is 32/100. A threshold reviews the entire tied band when it falls on that band's probability.", math: tex`\begin{gathered}\hat p_b=e_b/n_b\\
(\hat p_L,\hat p_M,\hat p_H)=(.10,.35,.70)\end{gathered}`, plain: "Estimate the risk mapping without accessing validation or test labels." },
      { text: "On 100 validation cases, the four candidate queues are 0, 20, 60, and 100, with costs 204, 134, 90, and 100. Under 45 slots only the empty and high-band queues fit. The lower feasible cost is 134, so freeze 0.70. Cost is one per review and six per cleared erroneous output.", math: tex`\begin{gathered}C=Q+6M\\
20\le45<60\end{gathered}`, plain: "Q is the review count and M is the number of missed errors. Select on validation only." },
    ] },
    { title: "Check held-out probability and policy results separately", steps: [
      { text: "On the later 100 cases, the incumbent reviews 40 and misses 14 errors, for cost 124. The frozen candidate reviews 20 and misses 12, for cost 92. Paired mean savings are 0.32 per case. A 90% paired-bootstrap interval from 1,000 draws at seed 43 is about [−0.010, 0.630]. The evidence leaves the sign unresolved on this scale.", math: tex`\begin{gathered}C_0=40+6(14)=124\\
C_1=20+6(12)=92\\
\bar d=(124-92)/100=0.32\end{gathered}`, plain: "Keep one paired case cohort, report absolute workload, and state the uncertainty procedure." },
      { text: "Held-out error rates in the three bands are 3/44, 9/36, and 15/20. Compare those with 0.10, 0.35, and 0.70. Mean Brier loss is 0.1375, better here than 0.1996 from the constant 0.32 estimated earlier. Better overall Brier loss can coexist with visible band miscalibration and an inconclusive policy impact estimate.", math: tex`\begin{gathered}B=\frac1n\sum_i(p_i-y_i)^2\\
B_{\rm band}=0.1375\end{gathered}`, plain: "Read reliability with counts. Brier scores probabilities, whereas routing cost scores actions." },
    ] },
    { title: "Stress the same policy and write the decision", steps: [
      { text: "Increasing the volume from 100 to 240 at the same mix projects 48 candidate reviews versus 45 available. If instead volume stays at 100 and missed complex errors double, the candidate still reviews 20 but costs 128 versus the incumbent's 124. For the combined stress, 35% of 240 cases are routine and 65% are complex. Their review rates of 10/60 and 10/40 give 14 + 39 = 53 projected reviews. Doubling the complex miss rate gives projected candidate cost 384.2 against incumbent cost 273.6. The candidate costs 110.6 more before queue restrictions.", math: tex`\begin{gathered}Q_{\rm surge}=240(0.20)=48\\
\Delta_{\rm error}=124-128=-4\end{gathered}`, plain: "The named stresses can reverse different parts of the case for rollout." },
      { text: "Capstone brief. Keep the incumbent for routine operation and run a limited, audited pilot only within staffing and case-mix bounds. Quote the comparison, interval, band reliability, and stress failures. Ask the operations lead to halt or restrict incoming work on capacity breach, switch to a staffed fallback, and revisit results only after outcomes mature. The incumbent itself can exceed capacity in the surge, so the fallback must include a surge plan.", math: tex`\begin{gathered}Q\le K\\
\text{Review released outcomes}\end{gathered}`, plain: "A recommendation needs a feasible fallback and conditions for revisiting the decision." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Defend a human-review pilot", scenario: "A model-backed rule lowers replayed cost, but the paired interval includes zero.", steps: ["Report the improvement estimate, paired interval, and sample size.","Keep the decision scoped to an audited pilot with the fixed cutoff.","Name the required evidence and staffing for a broader rollout."] },
    { domain: "Technology", title: "Plan for a burst in queue volume", scenario: "A fixed rule sends 20% of cases to review. Volume can surge from 100 to 240.", steps: ["Expected review load moves from 20 to 48.","Add staffing or restrict intake if only 45 slots are available.","Record the pause and recovery conditions before the pilot."] },
    { domain: "Business", title: "Check that score quality and operating cost agree with the brief", scenario: "The model beats a constant on Brier score but a stress raises false clears enough to erase savings.", steps: ["Present both results with their respective meanings.","Explain which errors and workload the cost model charges.","Use an independent follow-up after changing the routing rule."] },
    { domain: "Finance", title: "Write the final toy decision memo", scenario: "A finance operations team wants a documented comparison before also staffing the alternative queue.", steps: ["State one comparator, unit, outcome horizon, and reviewed action.","Give the calibrated band table, paired uncertainty, and two named stress outcomes.","End with the scope, operating owner, and a concrete fallback if either gate fails."] },
  ],
  python: {
    file: "assets/python/decision_system_review.py",
    description: "Fit the band mapping, choose a validation cutoff, evaluate held-out Brier and routing costs, and stress the frozen rule.",
    output: "Calibrated probabilities: [0.1, 0.35, 0.7]\nSelected threshold: 0.70; validation cost 134\nHeld-out cost: baseline 124, candidate 92; candidate reviews 20\nSavings: 0.320 per case; 90% paired interval [-0.010, 0.630]\nHeld-out Brier: 0.1375 versus constant 0.1996\nCompound stress: 53 reviews, savings -110.6",
    task: "Write a brief with the default threshold, incumbent cost, held-out uncertainty, Brier comparison, two stress failures, and the conditions for a monitored pilot. Leave the cutoff frozen while describing the failure conditions.",
    taskAnswer: "Use threshold 0.70 and report costs 124 versus 92, saving 0.32 per case with a 90% interval of about [−0.01, 0.63]. Brier is 0.1375 versus 0.1996. The volume surge needs 48 slots against 45, and doubled missed complex errors erase the saving. Limit the pilot to staffed cohorts, track workload immediately, and review audit-based savings after labels arrive.",
  },
  exercises: [
    { id: "capstone-validation-loss", kind: "number", unit: "number", tolerance: 0, title: "Compute validation policy cost", prompt: "A feasible queue has 20 reviews and 19 missed errors. Review costs one and missed errors cost six. What is its validation cost?", answer: 134, distractors: [{"value":114,"feedback":"This is only the miss cost. Add the review spend."}], hints: ["Multiply 19 missed errors by six.","Add 20 reviews at one unit each."], explanation: "Total cost is 20 + 114 = 134." },
    { id: "capstone-band-calibration", kind: "number", unit: "number", tolerance: 0, title: "Read a calibration band", prompt: "The earlier calibration cohort has 14 errors among 20 high-band outputs. Enter the fitted probability for that band as a decimal.", answer: 0.7, distractors: [{"value":0.14,"feedback":"Use the 20 cases in the band as the denominator."}], hints: ["Use earlier labels only.","Divide 14 by 20."], explanation: "The fitted band probability is 14/20 = 0.7." },
    { id: "capstone-surge-gap", kind: "number", unit: "number", tolerance: 0, title: "Calculate the staffing gap", prompt: "The frozen rule is expected to review 20% of 240 cases. There are 45 review slots. How many slots is it short?", answer: 3, distractors: [{"value":48,"feedback":"That is the workload. Subtract existing slots to find the shortfall."}], hints: ["Compute 0.20 × 240.","Subtract 45 from the projected 48 reviews."], explanation: "The simulated candidate needs three extra slots." },
    { id: "capstone-role-of-holdout", kind: "choice", title: "Protect the final evaluation", prompt: "The first honest test result is weaker than hoped. What should you do if you tune the cutoff using those test outcomes?", answer: "new", options: [{"id":"new","text":"Treat those results as selection evidence and use a fresh holdout for the modified rule."},{"id":"same","text":"Keep calling that cohort the final test.","feedback":"The revised cutoff depends on that cohort's outcomes."},{"id":"calibration","text":"Refit the earlier calibration table solely on the final test.","feedback":"That also uses the final outcomes to change the policy."}], hints: ["Ask which outcomes informed the new decision.","Independent evaluation requires cases the new selection did not use."], explanation: "A test cohort used for tuning no longer supplies independent evidence for that tuned version." },
    { id: "capstone-stress-meaning", kind: "choice", title: "Read a named failure condition", prompt: "At the same volume, missed complex errors double, so projected candidate cost exceeds the incumbent. What should your brief say?", answer: "reversal", options: [{"id":"reversal","text":"The policy loses its projected savings under that named stress."},{"id":"ignore","text":"Ignore the stress because the validation cost was lower.","feedback":"Lower validation cost cannot prevent a future case shift."},{"id":"always","text":"The candidate is inferior in every setting.","feedback":"The example reverses one conditional scenario, while the nominal comparison still differs."}], hints: ["Compare costs under the single stressed scenario.","State the assumption behind the reversal."], explanation: "Conditional stress results show where the operating case breaks." },
    { id: "capstone-evidence-scope", kind: "choice", title: "Choose a defensible review outcome", prompt: "The estimated cost advantage is positive, the paired interval crosses zero, and the surge queue exceeds capacity. Which recommendation follows?", answer: "limited", options: [{"id":"limited","text":"Keep the incumbent and consider a limited, audited pilot with explicit staffing and pause rules."},{"id":"release","text":"Replace the incumbent everywhere because the point estimate favors the candidate.","feedback":"Both the uncertainty and the failed staffing gate still matter."},{"id":"perfect","text":"Announce that equal policy costs were established.","feedback":"A range crossing zero leaves the sign unresolved, rather than establishing equality."}], hints: ["Check both the evidence range and the operational constraint.","Scope any pilot to conditions that can be monitored and staffed."], explanation: "The evidence can justify learning safely under bounds while a full replacement remains unsupported." },
  ],
  checklist: [
    { id: "capstone-separate-splits", text: "I can explain which data fitted probabilities, chose a cutoff, and evaluated the final rule." },
    { id: "capstone-reconcile-evidence", text: "I can report held-out cost, paired uncertainty, and calibration with their separate meanings." },
    { id: "capstone-demonstrate-stress", text: "I can show exactly how named workload and error shifts change the decision." },
    { id: "capstone-defend-decision", text: "I can defend my recommendation with an owner, a feasible fallback, and observable pause conditions." },
  ],
  formulas: [
    { id: "capstone-feasible-validation-policy", title: "Validation policy choice with a workload limit", tex: tex`\begin{gathered}C(\tau)=Q(\tau)+c_M M(\tau)\\\tau^*\in\arg\min_{Q(\tau)\le K} C(\tau)\end{gathered}`, plain: "Among policies whose review count fits the validation budget, choose the lowest cost.", meaning: "Keep the selected threshold frozen for subsequent evaluation.", keywords: "decision policy review threshold constrained cost validation" },
    { id: "capstone-calibrated-score-quality", title: "Held-out Brier score for frozen probabilities", tex: tex`B=\frac1n\sum_i(p_i-y_i)^2`, plain: "Average squared probability errors using held-out labels.", meaning: "Pair this probability check with reliability counts and a baseline.", keywords: "calibration Brier score forecast binary heldout" },
    { id: "capstone-stress-queue-projection", title: "Projected queue under a case-mix stress", tex: tex`\begin{gathered}Q_s=N_s\sum_g w_{sg} q_g\\Q_s\le K\end{gathered}`, plain: "Multiply scenario volume by the weighted review rate across groups.", meaning: "Report predicted staffing and cost as separate scenario outcomes.", keywords: "capstone review stress workload case mix operational constraint" },
  ],
};
