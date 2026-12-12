const tex = String.raw;

export const lesson = {
  id: "w24-l02",
  summary: "Use a paired bootstrap to quantify uncertainty in shared policy costs and choose a resampling unit that preserves dependence.",
  opening: "The candidate saved two cost units across a dozen test cases. How much could that average move in another sample of comparable cases?",
  objectives: [
    "Resample complete pairs to preserve the relationship between case costs.",
    "Read a percentile interval and interpret a range that includes zero.",
    "Recognize when to resample whole clusters instead of individual records.",
  ],
  sections: [
    { id: "intuition", title: "Explain why pairing matters", minutes: 6 },
    { id: "explore", title: "Explore pair and cluster resampling", minutes: 9 },
    { id: "derivations", title: "Derive the difference and its resampling distribution", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Reproduce seeded comparisons in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Different cases have different levels of difficulty", text: "An expensive case can be expensive under both policies. Taking the difference on the same case lets shared cost variation cancel. When the policy costs have positive covariance, the paired difference has lower variance than a difference between independent cases. This is why the record carried through resampling is the paired case, or equivalently its cost difference." },
    { title: "A bootstrap uses the observed units as its sampling model", text: "Draw the same number of units with replacement, compute the mean difference, and repeat. The resulting spread shows how the statistic varies under this empirical model. Too few representative independent units or a change in population still limits the inference." },
    { title: "Rows are rarely the only possible unit", text: "Multiple outcomes from one customer can move together. Preserve complete customer clusters when those are the independently sampled units. If windows overlap or data are serially dependent, choose a time-aware resampling scheme based on the data-generating process." },
  ],
  labs: ["inspect-paired-bootstrap", "compare-bootstrap-decision-units"],
  derivations: [
    { title: "Construct a paired statistic", steps: [
      { text: "On each case subtract candidate loss from baseline loss. Here case A has costs (6,1), yielding 5 units saved, and case J has (1,6), yielding −5. The twelve case differences sum to two, so the observed mean is one-sixth. Large wins and losses can cancel in an average.", math: tex`\begin{gathered}d_i=L_{0i}-L_{1i}\\
\hat\Delta=\frac1n\sum_i d_i\end{gathered}`, plain: "Take a within-case difference before averaging." },
      { text: "The variance of one paired difference uses the covariance between the two losses. In these routing data the association is positive, so breaking the pairing contributes extra variation. With negative covariance the effect can go the other way. Independent draws simulate a different sampling design.", math: tex`\begin{gathered}\operatorname{Var}(D)=v_0+v_1-2c\\
c=\operatorname{Cov}(L_0,L_1)\end{gathered}`, plain: "Here v₀ and v₁ are the two loss variances." },
    ] },
    { title: "Build and read a percentile interval", steps: [
      { text: "Draw n case indices independently from the n observed cases with replacement. For example, selecting A twice and J once gives a toy mean of (5 + 5 − 5)/3. Each draw uses the same index for both losses. Repeat to get bootstrap means, then use their empirical quantiles.", math: tex`\begin{gathered}\bar d^*=\frac1n\sum_{j=1}^n d_{I_j}\\
I_j\sim\mathrm{Uniform}\{1,\ldots,n\}\end{gathered}`, plain: "Resampled indices can repeat and always carry both policy losses." },
      { text: "With 500 draws and seed 17, the 90% paired percentile interval is about [−0.917, 1.083]. It crosses zero and supports uncertainty about the direction of savings. It does not establish equivalence. The endpoints depend on the sample and resampling model, so simulation precision cannot stand in for more test cases.", math: tex`\begin{gathered}I_{90}=[q_{0.05},q_{0.95}]\\
-0.917<0<1.083\end{gathered}`, plain: "Empirical quantiles bound the central resampled means. They are not probabilities that a fixed effect lies within the observed interval." },
    ] },
    { title: "Resample the unit that can vary independently", steps: [
      { text: "Four customers each contribute three tickets. All tickets from a given customer have one shared difference. The four customer levels are −1, 0, 1, and 3. Both resampling schemes start from mean 0.75. Bootstrapping a customer copies its three ticket rows as a block, preserving the within-customer pattern.", math: tex`\hat\Delta=3/4=0.75`, plain: "Equal cluster sizes make the customer mean and ticket mean coincide in the example." },
      { text: "For these data, the 90% cluster interval is [−0.5, 2] while the row interval is about [0.083, 1.417]. Treating duplicated tickets as independent manufactures precision. If clusters vary in size, first choose whether the estimand weights customers or tickets, then compute the appropriate statistic on each resample.", math: tex`\begin{gathered}I_{\rm cluster}=[-0.5,2]\\
I_{\rm ticket}\approx[0.083,1.417]\end{gathered}`, plain: "The sampling unit and the estimand govern how to resample and aggregate." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compare two assistants on the same prompts", scenario: "Both systems receive the same held-out prompts with the same grading rubric.", steps: ["Store a pair of scores per prompt.","Resample prompts while keeping both values together.","If several prompts belong to one conversation, check whether the conversation is the independent unit."] },
    { domain: "Technology", title: "Handle repeated benchmarks on one machine", scenario: "Measurements on the same host share a machine effect.", steps: ["Pair system outputs within each comparable run.","Resample hosts if hosts are the independently sampled units.","Report the number of hosts and runs."] },
    { domain: "Business", title: "Interpret an interval that crosses zero", scenario: "Mean saving is 0.2, with interval [−0.1, 0.5].", steps: ["The point estimate favors the candidate.","The interval still covers zero and harm on the chosen scale.","Compare the range with the required practical benefit before proposing a rollout."] },
    { domain: "Finance", title: "Preserve paired conditions in a toy stress replay", scenario: "Two toy decision rules use the same days and face shared market shocks.", steps: ["Compute each day's paired cost difference.","Use suitable time blocks if adjacent days are dependent.","Independent daily draws can miss persistence in the losses."] },
  ],
  python: {
    file: "assets/python/paired_comparison.py",
    description: "Bootstrap case-level savings and compare ticket-level with customer-level resampling.",
    output: "Paired mean 0.167, 90% interval [-0.917, 1.083]\nCustomer mean 0.750, 90% interval [-0.500, 2.000]\nTicket mean 0.750, 90% interval [0.083, 1.417]",
    task: "Replace every case difference by 0.5. What are the endpoints of the percentile interval?",
    taskAnswer: "Both endpoints equal 0.5 because every possible resampled mean equals 0.5. The example describes variability under the empirical resampling model.",
  },
  exercises: [
    { id: "paired-mean-difference", kind: "number", unit: "number", tolerance: 0, title: "Calculate the observed mean saving", prompt: "Three shared cases have baseline losses 4, 0, and 3, and candidate losses 1, 1, and 2 respectively. Find mean baseline-minus-candidate savings.", answer: 1, distractors: [{"value":3,"feedback":"Three is the sum of the paired differences. Divide by the three cases."}], hints: ["The paired differences are 3, −1, and 1.","Average those three values."], explanation: "The mean is (3 − 1 + 1)/3 = 1." },
    { id: "paired-resample-mean", kind: "number", unit: "number", tolerance: 0, title: "Score one bootstrap draw", prompt: "Case differences are −2, 1, and 4. One resample draws the third, third, and second cases. What mean does that draw produce?", answer: 3, distractors: [{"value":1,"feedback":"One is the original-sample mean. This draw repeats the third case."}], hints: ["Use the values 4, 4, and 1.","Divide their sum by three."], explanation: "The bootstrap mean is (4 + 4 + 1)/3 = 3." },
    { id: "paired-percentile-tail", kind: "number", unit: "number", tolerance: 0, title: "Find the lower quantile", prompt: "For a central 90% percentile interval, what probability is used for the lower quantile? Enter a decimal.", answer: 0.05, distractors: [{"value":0.1,"feedback":"Ten percent is excluded in total. Split it evenly across both tails."}], hints: ["The total outside mass is 1 − 0.9.","Divide the outside mass by two."], explanation: "The lower quantile is 0.05 and the upper quantile is 0.95." },
    { id: "paired-sampling-unit", kind: "choice", title: "Keep model outputs together", prompt: "Two classifiers score the same independently sampled records. What should a paired bootstrap draw?", answer: "pair", options: [{"id":"pair","text":"A record with both classifiers' scores."},{"id":"split","text":"Each classifier's scores separately.","feedback":"That loses the covariance between their scores on the same record."},{"id":"models","text":"One classifier and all of its records.","feedback":"That does not reproduce the record-sampling process."}], hints: ["The independently sampled object is the record.","Keep both outputs attached to that item."], explanation: "Resample the record as a pair, preserving the shared case." },
    { id: "paired-cluster-unit", kind: "choice", title: "Handle repeated observations", prompt: "Tickets from one customer share a strong customer effect and customers are independent. Which unit should be drawn?", answer: "customer", options: [{"id":"customer","text":"A customer and all of that customer's tickets."},{"id":"ticket","text":"Individual tickets as if they were independent.","feedback":"That breaks the shared customer variation."},{"id":"flag","text":"Only the tickets where both policies disagree.","feedback":"Those select a subset and change the estimand."}], hints: ["Find the level where observations can be considered independent.","Carry dependent rows with the sampled unit."], explanation: "Resample customer clusters to preserve within-customer dependence." },
    { id: "paired-zero-interpretation", kind: "choice", title: "Interpret an interval that crosses zero", prompt: "An estimated savings interval is [−0.4, 0.7]. What follows for the sign of savings?", answer: "uncertain", options: [{"id":"uncertain","text":"Both positive and negative savings remain plausible under this analysis."},{"id":"equal","text":"The policies are equivalent.","feedback":"An interval crossing zero does not establish a small enough difference for equivalence."},{"id":"positive","text":"Savings are definitely positive because the upper bound is positive.","feedback":"The range also includes negative values."}], hints: ["Look at both interval endpoints.","An interval that contains zero covers both signs here."], explanation: "The result leaves the direction unresolved on the stated uncertainty scale." },
  ],
  checklist: [
    { id: "paired-difference-align", text: "I can compute paired losses using a consistent sign and matched observations." },
    { id: "paired-resample", text: "I can specify a resampling draw and calculate its mean." },
    { id: "paired-ci-interpret", text: "I can interpret the interval's range and its relationship to zero." },
    { id: "paired-dependence", text: "I can explain when the resampling unit must be a cluster or time block." },
  ],
  formulas: [
    { id: "bootstrap-paired-observed-mean", title: "Observed mean of paired differences", tex: tex`\hat\Delta=\frac1n\sum_i(L_{0i}-L_{1i})`, plain: "Use both policy losses on each matched case.", meaning: "Changes in sampling design can change the uncertainty without changing the point estimate.", keywords: "paired model comparison matched losses difference" },
    { id: "bootstrap-paired-quantiles", title: "Paired bootstrap percentile interval", tex: tex`\begin{gathered}\bar d^*=\frac1n\sum_j d_{I_j}\\I=[q_{\alpha/2},q_{1-\alpha/2}]\end{gathered}`, plain: "Draw observed pairs with replacement and take quantiles of the resulting means.", meaning: "Choose the resampling unit to preserve relevant dependence.", keywords: "paired cluster bootstrap percentile interval resample" },
    { id: "bootstrap-difference-covariance", title: "Variance of a paired difference", tex: tex`\begin{gathered}\operatorname{Var}(X-Y)=v_X+v_Y-2c\\c=\operatorname{Cov}(X,Y)\end{gathered}`, plain: "Subtract twice the covariance from the sum of the two variances.", meaning: "A paired design must retain the within-pair covariance.", keywords: "paired variance covariance bootstrap dependence" },
  ],
};
