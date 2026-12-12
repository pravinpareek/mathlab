const tex = String.raw;

export const lesson = {
  id: "w19-l05",
  summary: "Separate variation inside a forecast model from disagreement between models, then stress-test a decision under explicit alternatives.",
  opening: "Two plausible demand models fit the same history. One forecasts a mean of 50 and the other forecasts 80. Each already includes uncertainty about individual outcomes. How should model disagreement affect the range you plan for and the stresses you test?",
  objectives: [
    "Distinguish within-model variation from uncertainty about which forecast model applies.",
    "Decompose the variance of an explicitly weighted model mixture.",
    "Stress-test a decision under plausible model and regime changes without inventing probabilities.",
  ],
  sections: [
    { id: "intuition", title: "Identify the uncertainty you are modeling", minutes: 6 },
    { id: "explore", title: "Compare model mixtures and stress capacity", minutes: 9 },
    { id: "derivations", title: "Decompose spread and map tested failures", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Reproduce a model and stress comparison in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Forecast noise can remain within any one model", text: "A chosen forecast model specifies a distribution of outcomes. It can account for day-to-day variation even if its parameters or regime are fixed. A second plausible model may use a different mean, different tail behavior, or a different response to a shock." },
    { title: "Disagreement can widen a mixture", text: "If you assign weights to alternative models, first select a model according to those weights, then imagine drawing its outcome. The resulting mixture can put mass near several values. A weighted average point forecast alone hides that shape." },
    { title: "Stress tests answer conditional questions", text: "A stress scenario asks what happens if specific unfavorable inputs or regimes occur. Choose plausible severities and which inputs move together. A stress table can expose failure conditions even when you cannot assign credible probabilities to its rows." },
  ],
  labs: ["compare-model-mixtures", "inspect-capacity-stress"],
  derivations: [
    { title: "Calculate the mean of a weighted mixture", steps: [
      { text: "Let M name the selected model. Its predictive mean and variance are μₘ and σₘ². If model m has nonnegative probability wₘ and the weights sum to one, average the conditional means with those weights. With means 50 and 80 and equal weights, the mixture mean is 65 even if neither model can produce that value.", math: tex`\begin{gathered}\mu=\sum_m w_m\mu_m\\\sum_m w_m=1\end{gathered}`, plain: "Average conditional means under the model weights. The mixture mean need not be one of the outcomes." },
    ] },
    { title: "Separate the two sources of spread", steps: [
      { text: "Write Y − μ as the sum of the deviation from the selected model’s mean and the deviation of that model’s mean from the overall mean. Square it. The cross term has conditional expectation zero because Y − μₘ has mean zero within each model.", math: tex`\begin{gathered}Y-\mu=(Y-\mu_M)+(\mu_M-\mu)\\
        \mathbb E[Y-\mu_M\mid M]=0\end{gathered}`, plain: "Separate the outcome's own deviation from the selected model's shift relative to the mixture mean." },
      { text: "Take the conditional expectation of each squared term and then average across models. The mixture variance is the weighted mean of within-model variances plus the weighted variance of the model means. In the lab with equal weights, each model has variance 100 and their means are both 15 units away from 65. The total is 100 + 225 = 325.", math: tex`\begin{gathered}\operatorname{Var}(Y)=\sum_m w_m\sigma_m^2\\
        {}+\sum_m w_m(\mu_m-\mu)^2\end{gathered}`, plain: "Total variance adds average conditional variance and the variance of conditional means." },
      { text: "If all models have the same mean, the between-model variance term is zero. Their tail probabilities can still differ. For an event, multiply each positive-weight model’s conditional event probability by its weight and add. Use probabilistic weights only when you can justify them.", math: tex`P(E)=\sum_{m:\,w_m>0} w_m P(E\mid M=m)`, plain: "Mix event probabilities by model weight. Equal conditional means do not imply equal tail risk." },
    ] },
    { title: "Stress-test the decision across specified cases", steps: [
      { text: "Compute available capacity after a scenario's loss of capacity, then subtract demand under each plausible model. A negative margin means failure in that model and scenario. At planned capacity 120 with a loss of 20 and a demand surge, available capacity is 100. Two model demands of 120 and 138 give margins −20 and −38.", math: tex`\begin{gathered}H_{m,s}=C_{\rm plan}-L_s-D_{m,s}\\
        H_{m,s}<0\ \Rightarrow\ \text{shortfall}\end{gathered}`, plain: "Calculate headroom by model and scenario. A negative value gives the shortage in target units." },
      { text: "A decision passes all named tests if the smallest tested margin is nonnegative. The result depends on the scenario set and test criterion. Passing four of four chosen scenarios does not imply any particular future success probability. With these particular cases, capacity 160 covers even the 138-unit surge after a loss of 20, leaving two units.", math: tex`H_{\min}=\min_{m,s}H_{m,s}`, plain: "Check the worst tested margin and state which cases it covers. Do not turn a count of unweighted stress cases into a probability." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compare two predictive distributions", scenario: "Equally weighted models have means 20 and 30 and each has predictive variance four.", steps: ["The mixture mean is 25.", "Within-model variance remains four. Between-model variance is the average of 5² and 5², which is 25.", "Total variance is 29. Averaging the point estimates and using variance four would miss the model disagreement."] },
    { domain: "Technology", title: "Check a service plan under a joint stress", scenario: "A service can process 150 jobs. One plausible stress removes capacity for 20 and a demand model predicts 138 jobs.", steps: ["Available capacity after the stress is 130.", "Headroom is 130 − 138 = −8 jobs.", "The plan fails this conditional test. Specify the capacity loss and demand assumption when reporting it."] },
    { domain: "Business", title: "Reweight a toy demand regime forecast", scenario: "Model A predicts a shortage probability of 0.1 and Model B predicts 0.4. Assign weights 0.75 and 0.25 in an illustrative mixture.", steps: ["The first adds 0.75 × 0.1 = 0.075.", "The second adds 0.25 × 0.4 = 0.1.", "The weighted shortage probability is 0.175. It is conditional on the chosen predictive distributions and model weights."] },
    { domain: "Finance", title: "Report a hypothetical balance stress without assigning odds", scenario: "Three named stresses give model balances of 12, −4, and −9 in thousands.", steps: ["The worst tested balance is −9.", "A zero floor is violated in two of the specified stresses.", "The count identifies failure conditions. The scenario selection provides no estimate of how often a failure occurs."] },
  ],
  python: {
    file: "assets/python/model_uncertainty.py",
    description: "Decompose forecast variance for two weighted models and compare their headroom in the compound stress.",
    output: "Mixture mean 65, within variance 100, between variance 225\nTotal variance 325, SD 18.0278\nCompound stress at capacity 120: model A -20, model B -38\nCompound stress at capacity 160: model A 20, model B 2",
    task: "Give Model B weight zero and Model A weight one. Predict the mixture mean and variance.",
    taskAnswer: "Only Model A contributes. The mean becomes 50, between-model variance is zero, and total variance is 100.",
  },
  exercises: [
    { id: "model-mixture-mean", kind: "number", unit: "number", tolerance: 0, title: "Compute a weighted forecast mean", prompt: "Two models receive equal weights and have means 50 and 80. What is the mixture mean?", answer: 65, distractors: [{ value: 130, feedback: "That adds the two means without weighting them." }, { value: 30, feedback: "Thirty is the difference between their means." }], hints: ["Multiply each mean by one half.", "Add 25 and 40."], explanation: "The weighted mean is 0.5 × 50 + 0.5 × 80 = 65." },
    { id: "model-between-variance", kind: "number", unit: "number", tolerance: 0, title: "Compute variance from model disagreement", prompt: "Equally weighted model means are 50 and 80. What is their between-model variance around mean 65?", answer: 225, distractors: [{ value: 15, feedback: "Fifteen is the absolute deviation. Variance uses squared deviations." }, { value: 450, feedback: "That sums the two squares. Each has weight one half." }], hints: ["Both means are 15 units from the mixture mean.", "Average their squared distances with equal weights."], explanation: "0.5(−15)² + 0.5(15)² = 225." },
    { id: "model-total-variance", kind: "number", unit: "number", tolerance: 0, title: "Combine within and between variation", prompt: "Average within-model variance is 100 and between-model variance is 225. What is total mixture variance?", answer: 325, distractors: [{ value: 225, feedback: "This keeps disagreement but omits the variability within each model." }, { value: 18.0278, feedback: "That is approximately the total standard deviation. The question asks for variance." }], hints: ["The two terms are already variances.", "Add 100 and 225."], explanation: "Total variance equals the sum of the two variance terms, 325." },
    { id: "model-mean-agreement", kind: "choice", title: "Interpret agreement on the mean", prompt: "Two models have identical means but different conditional variances. What is true of their mixture?", answer: "within", options: [{ id: "within", text: "Between-model variance is zero, and within-model variance can be positive." }, { id: "zero", text: "The total variance must be zero.", feedback: "Within-model fluctuations remain even if the two centers agree." }, { id: "same", text: "The models must have the same tail probabilities.", feedback: "Agreement on a mean does not require identical spreads or shapes." }], hints: ["Both model means equal the mixture mean.", "Conditional outcomes can still differ around that mean."], explanation: "Mean disagreement contributes nothing here, while the mixture retains the average spread of the models." },
    { id: "model-stress-failure", kind: "choice", title: "Interpret negative stress headroom", prompt: "A capacity stress test yields headroom of −8 in one scenario. What can be concluded?", answer: "conditional", options: [{ id: "conditional", text: "Capacity falls eight units short under the assumptions of that scenario." }, { id: "prob", text: "The probability of shortage is 8%.", feedback: "Headroom is measured in capacity units, not probability." }, { id: "every", text: "The plan fails in every plausible scenario.", feedback: "A negative margin describes the tested case. Other cases can have positive margins." }], hints: ["Headroom equals available capacity minus demand.", "Interpret the signed quantity within the selected scenario."], explanation: "A negative value means demand exceeds available capacity by eight units in that stress." },
    { id: "model-count-not-probability", kind: "choice", title: "Keep scenario counts conditional", prompt: "A plan passes three of four stress cases. No probabilities were specified. What should you report?", answer: "counts", options: [{ id: "counts", text: "It passes three named cases. Use the failing case to describe its vulnerability." }, { id: "chance", text: "It has a 75% probability of success.", feedback: "The four cases were chosen for testing, with unspecified probabilities." }, { id: "robust", text: "It is robust to every tested scenario.", feedback: "One of the four scenarios failed the test." }], hints: ["Check whether the case set has weights.", "Report what was observed in the chosen test set."], explanation: "The pass count describes the tested scenarios. It cannot establish a probability of success." },
  ],
  checklist: [
    { id: "distinguish-model-and-outcome-uncertainty", text: "I can distinguish a model's predictive variability from disagreement among potential models." },
    { id: "decompose-mixture-variance", text: "I can calculate the mixture mean and both sources of variance." },
    { id: "calculate-stress-headroom", text: "I can evaluate headroom by scenario and model and find the worst tested case." },
    { id: "report-weighted-and-unweighted-results", text: "I can state which conclusions depend on model weights and which are only conditional stress results." },
  ],
  formulas: [
    { id: "weighted-model-mixture-mean", title: "Mean of a forecast mixture", tex: tex`\mu=\sum_m w_m\mu_m`, plain: "Weight each model's conditional mean by its probability in the mixture.", meaning: "Weights must be nonnegative and sum to one. Outcome units and definitions must agree.", keywords: "model uncertainty forecast mixture weighted conditional mean ensembles" },
    { id: "within-between-predictive-variance", title: "Within-model and between-model variance", tex: tex`\begin{gathered}\operatorname{Var}(Y)=\sum_m w_m\sigma_m^2\\
        {}+\sum_m w_m(\mu_m-\mu)^2\end{gathered}`, plain: "Add weighted within-model variance and weighted squared disagreement between means.", meaning: "This is total variance under the stated mixture. It is not determined by the average within-model variance alone.", keywords: "law of total variance model uncertainty within between mixture predictive distribution" },
    { id: "capacity-stress-headroom", title: "Capacity stress-test headroom", tex: tex`\begin{gathered}H_{m,s}=C_{\rm plan}-L_s-D_{m,s}\\
        H_{\min}=\min_{m,s}H_{m,s}\end{gathered}`, plain: "Subtract the capacity loss and forecast demand from planned capacity, then inspect the worst tested margin.", meaning: "Negative headroom signals a shortfall in a tested case. The case set alone does not specify probabilities.", keywords: "stress test capacity shortfall headroom robustness plausible regimes uncertainty" },
  ],
};
