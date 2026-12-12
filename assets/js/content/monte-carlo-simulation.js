const tex = String.raw;

export const lesson = {
  id: "w19-l03",
  summary: "Sample outcomes from a stated model, estimate probabilities and mean costs, and quantify simulation error separately from outcome variability.",
  opening: "A workflow could fail at any of several stages. A warehouse could run short on a few high-demand days. When you simulate these situations, what does each run measure, and how many runs are enough for a useful estimate?",
  objectives: [
    "Turn a probability or an expected decision cost into an average over simulated trials.",
    "Use Monte Carlo standard error to compare estimates from different trial counts.",
    "Validate a simulation against an exact benchmark and interpret its assumptions.",
  ],
  sections: [
    { id: "intuition", title: "Make a model produce repeatable trials", minutes: 6 },
    { id: "explore", title: "Simulate failure events and expected cost", minutes: 9 },
    { id: "derivations", title: "Derive Monte Carlo estimates and their spread", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Run reproducible simulations in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "One trial generates one complete outcome", text: "Specify how the inputs are distributed and how they interact within a trial. Draw the inputs, run the model, and record the quantity you care about. Then repeat with new draws. A workflow trial, for example, contains all the stages needed to decide whether the workflow failed." },
    { title: "Simulation estimates fluctuate", text: "Another seed gives another sequence of trials. Estimates from independent runs can differ even with the same model. The spread of repeated Monte Carlo estimates differs from the spread of individual outcomes." },
    { title: "More trials refine the answer to the same question", text: "More simulation reduces sampling error under independent trials. It leaves your assumptions about probabilities, dependence, and the outcome rule in place. Start with a case where the answer can also be computed directly." },
  ],
  labs: ["simulate-compound-event", "simulate-decision-cost"],
  derivations: [
    { title: "Estimate an event with indicator values", steps: [
      { text: "For each trial set I to one when at least one stage fails and zero otherwise. The average is the fraction of simulated workflows that fail. In an independent k-stage workflow with identical stage failure probability p, the exact probability of any failure is one minus the probability of all stages succeeding.", math: tex`\begin{gathered}\hat p_N=N^{-1}\sum_{i=1}^N I_i\\
        P(\text{any failure})=1-(1-p)^k\end{gathered}`, plain: "Average the zero-one indicators. For independent stages, subtract the probability of no failures from one." },
    ] },
    { title: "Estimate nonlinear costs by averaging simulated costs", steps: [
      { text: "Each trial returns cost g(X) after simulating demand X. Average those costs. A nonlinear function generally changes the result if you first average the inputs and evaluate the function only once. At stock 100, demand 80, 100, and 160 costs 20, 0, and 180 with probabilities 0.25, 0.5, and 0.25. Exact mean cost is 50. The cost at mean demand 110 is 30.", math: tex`\begin{gathered}\hat\mu_N=\frac1N\sum_{i=1}^N g(X_i)\\
        \mathbb E[g(X)]\ne g(\mathbb E[X])\quad\text{in general}\end{gathered}`, plain: "Apply the cost rule on every draw first. The cost of the average demand need not give the average cost." },
    ] },
    { title: "Quantify precision after the model is fixed", steps: [
      { text: "If trials are independent and identically distributed and the per-trial quantity has variance σ², the variance of its average is σ²/N. The standard error is its standard deviation divided by the square root of the trial count. Use sample SD to estimate this quantity when the model's exact SD is unavailable.", math: tex`\begin{gathered}\operatorname{Var}(\hat\mu_N)=\sigma^2/N\\
        \widehat{\mathrm{SE}}=s/\sqrt N\end{gathered}`, plain: "Quadrupling the number of independent trials halves the standard error, assuming the per-trial variance is unchanged." },
      { text: "For an indicator with event probability q, the trial variance is q(1 − q). The first lab uses the exact q as a benchmark. A plug-in estimate based on zero observed events is zero, even though a rare event could still be possible. Record the event count and consider longer runs when rare outcomes matter.", math: tex`\mathrm{SE}(\hat q_N)=\sqrt{q(1-q)/N}`, plain: "Monte Carlo precision for an event depends on the trial count and the event probability." },
      { text: "Under independent trials with finite variance, the law of large numbers explains why the running average approaches the model expectation. It need not move closer on every step. Fix a seed to reproduce a result, use an additional run to inspect simulation variability, and test alternative model assumptions separately.", math: tex`\hat\mu_N\xrightarrow{P}\mathbb E[g(X)]`, plain: "Simulation converges to the chosen model quantity under the sampling assumptions." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Estimate a tail event over complete trials", scenario: "A simulated service request can time out in one of two linked components.", steps: ["Generate both component times in one trial with the assumed dependence.", "Record whether the completed request exceeds its timeout threshold.", "Average the flags across trials. Correlation within a request can change its timeout probability."] },
    { domain: "Technology", title: "Validate a two-stage simulator", scenario: "Two independent stages each fail with probability 0.1.", steps: ["The chance neither stage fails is 0.9² = 0.81.", "The probability of at least one failure is 0.19.", "Compare the simulated failure fraction to 0.19 using precision appropriate for the chosen trial count."] },
    { domain: "Business", title: "Quantify uncertainty in a simulation mean", scenario: "Per-trial inventory cost has estimated SD 40. You run 400 independent trials.", steps: ["The estimated SE of the average is 40/√400 = 2.", "With 1,600 trials and similar SD it would be approximately one.", "A typical individual cost still varies on the scale of forty units."] },
    { domain: "Finance", title: "Check rare outcomes in a hypothetical cash-flow model", scenario: "A toy simulation observes no shortfalls in 100 independent runs.", steps: ["The point estimate of the event rate is zero in that sample.", "Unobserved shortfalls could occur if the model probability is positive but small.", "Compare with an exact or larger-run benchmark before interpreting the absence of events."] },
  ],
  python: {
    file: "assets/python/monte_carlo.py",
    description: "Use a fixed seed to estimate workflow failure probability and nonlinear inventory cost, then compare both with exact benchmarks.",
    output: "Failure estimate: 97/800 = 0.1212, exact 0.1426\nMean cost estimate: 44.4750, estimated SE 2.5539, exact 50\nCost at mean demand: 30",
    task: "Use 3,200 trials instead of 800. What scale of change should you expect for the Monte Carlo standard error?",
    taskAnswer: "It should be about half as large for the same per-trial variance. The realized estimation error can still increase or decrease in a particular run.",
  },
  exercises: [
    { id: "mc-analytic-event", kind: "number", unit: "percent", tolerance: 0, title: "Check the exact workflow probability", prompt: "Two stages fail independently with probability 0.1 each. What is the probability of at least one failure, as a percentage?", answer: 19, distractors: [{ value: 20, feedback: "That sum counts workflows with two failures twice. Use the complement." }, { value: 81, feedback: "81% is the probability that both stages succeed." }], hints: ["The chance neither fails is 0.9 × 0.9.", "Subtract 0.81 from one."], explanation: "1 − 0.9² = 0.19, or 19%." },
    { id: "mc-event-estimate", kind: "number", unit: "percent", tolerance: 0, title: "Average simulation indicators", prompt: "Seven of 200 simulated workflows fail. What is the event estimate as a percentage?", answer: 3.5, distractors: [{ value: 7, feedback: "Seven is the number of events. Divide by the number of runs." }, { value: 0.035, feedback: "That is the probability as a fraction. Convert to percent." }], hints: ["Use event count divided by trial count.", "Convert 7/200 to a percent."], explanation: "7/200 = 0.035, or 3.5%." },
    { id: "mc-mean-standard-error", kind: "number", unit: "number", tolerance: 0, title: "Compute precision of the mean", prompt: "Per-trial SD is 12. You average 36 independent trials. What is the standard error of the average?", answer: 2, distractors: [{ value: 12, feedback: "Twelve is the spread of a single result. Average estimates vary less." }, { value: 4, feedback: "Four is the variance of the average. Its square root is the standard error." }], hints: ["Use SD divided by the square root of the number of trials.", "Divide 12 by 6."], explanation: "Standard error is 12/√36 = 2." },
    { id: "mc-average-nonlinearity", kind: "choice", title: "Keep the nonlinear cost inside the average", prompt: "You want mean shortage cost. Which quantity should the simulation average?", answer: "trial-costs", options: [{ id: "trial-costs", text: "The shortage cost calculated separately for each demand draw." }, { id: "mean-demand", text: "The cost of mean demand only.", feedback: "The cost can change nonlinearly with demand. Evaluating it after averaging answers a different question." }, { id: "rare-only", text: "Only the costs of trials with a shortage.", feedback: "That estimates a conditional mean among shortages. The overall mean must also include nonshortage trials." }], hints: ["Apply the decision rule to each draw.", "Keep zero-cost trials in the average."], explanation: "Apply the nonlinear cost within each trial and average over all trials." },
    { id: "mc-quadruple-budget", kind: "choice", title: "Scale the simulation budget", prompt: "How should the number of independent trials change to halve the Monte Carlo SE, with fixed per-trial variance?", answer: "four", options: [{ id: "four", text: "Multiply the number of trials by four." }, { id: "two", text: "Double the number of trials.", feedback: "Doubling the trial count reduces SE by a factor of √2." }, { id: "half", text: "Halve the number of trials.", feedback: "Fewer trials increase standard error." }], hints: ["SE scales with one over the square root of N.", "The square root has to double."], explanation: "Four times the number of trials halves the standard error." },
    { id: "mc-assumption-limits", kind: "choice", title: "Recognize an assumption error", prompt: "The simulator assumes stages fail independently, but an actual outage can break several stages at once. What does adding many trials accomplish?", answer: "precise-model", options: [{ id: "precise-model", text: "It improves precision for the assumed model while leaving the dependence mismatch." }, { id: "fix", text: "It fixes the dependence assumption automatically.", feedback: "Additional runs still follow the same assumptions." }, { id: "exact", text: "It makes model estimates equal to future observations.", feedback: "Precision under the model does not remove outcome variation or model error." }], hints: ["Check what changes when only the trial count changes.", "The procedure generating each workflow stays the same."], explanation: "More simulations refine the answer under the specified model. Fix the dependence assumption separately." },
  ],
  checklist: [
    { id: "design-monte-carlo-trial", text: "I can describe what one trial draws and what outcome it records." },
    { id: "estimate-mc-probability-and-cost", text: "I can estimate event probabilities and expected costs using simulated averages." },
    { id: "compute-monte-carlo-precision", text: "I can compute standard error and explain why it shrinks at rate one over the square root of N." },
    { id: "validate-simulation-assumptions", text: "I can compare with exact benchmarks and keep model assumptions separate from simulation error." },
  ],
  formulas: [
    { id: "monte-carlo-average", title: "Monte Carlo average", tex: tex`\hat\mu_N=N^{-1}\sum_{i=1}^N g(X_i)`, plain: "Evaluate the outcome function on every trial and average the resulting values.", meaning: "Use g as an event indicator to estimate a probability, or as a cost to estimate its mean.", keywords: "Monte Carlo simulation mean expectation indicator nonlinear payoff estimator" },
    { id: "monte-carlo-mean-se", title: "Monte Carlo standard error", tex: tex`\widehat{\mathrm{SE}}=s/\sqrt N`, plain: "Divide the sample SD of trial outcomes by the square root of the independent trial count.", meaning: "This estimates simulation uncertainty of the average under the assumed model.", keywords: "Monte Carlo standard error precision variance independent trials square root" },
    { id: "monte-carlo-event-se", title: "Monte Carlo event-rate standard error", tex: tex`\mathrm{SE}(\hat q_N)=\sqrt{q(1-q)/N}`, plain: "Use the variance of the event indicator to find the spread of its simulated fraction.", meaning: "Assumes independent trials with common event probability q. A boundary plug-in estimate can be misleading for small samples.", keywords: "Monte Carlo probability indicator Bernoulli event rate variance rare events" },
  ],
};
