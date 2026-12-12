const tex = String.raw;

export const lesson = {
  id: "w21-l05",
  summary: "Check reliability on held-out predictions, compare Brier and logarithmic penalties, and explain why both scores favor honest probabilities.",
  opening: "Two models rank cases in exactly the same order. One estimates 80% for a group that has an event four times in five. The other reports 95%. How can you detect the difference?",
  objectives: [
    "Read a reliability diagram using bin means, observed rates, and counts.",
    "Compute binary Brier score and log loss, including certain outcomes.",
    "Explain why both expected losses are minimized by the true probability.",
  ],
  sections: [
    { id: "intuition", title: "Give probability estimates a testable meaning", minutes: 6 },
    { id: "explore", title: "Compare reliability and probability penalties", minutes: 9 },
    { id: "derivations", title: "Derive the scores and their minima", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Build a reliability report in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A calibrated score describes a frequency", text: "For forecasts near 0.8, look for about 80% events over repeated comparable predictions. The reliability diagram compares average predicted probability with observed frequency in each bin. Keep the sample counts beside the dots because small bins have noisy event rates." },
    { title: "Good ordering can coexist with confident mistakes", text: "A positive rescaling of distances from 50% keeps the ranking and all attainable score-based threshold queues when it preserves valid probabilities. It can push estimates too far toward zero and one. A constant forecast equal to the deployment rate can be calibrated overall while providing no ranking signal." },
    { title: "Brier and log loss score probability magnitude", text: "Both penalize assigning low probability to what happened. Brier loss is bounded between zero and one for binary events. Log loss grows without bound when the probability assigned to the observed outcome approaches zero. Use the mean of the row-level losses to score the cohort." },
  ],
  labs: ["inspect-reliability-bins", "compare-probability-penalties"],
  derivations: [
    { title: "Read probability predictions by bin", steps: [
      { text: "Let B contain all held-out predictions in a probability interval. Compute the mean predicted probability and the observed fraction of positive labels separately. Empty bins have no dot. Put mean prediction on the horizontal axis and observed event rate on the vertical axis.", math: tex`\begin{gathered}\bar p_B=|B|^{-1}\sum_{i\in B}p_i\\
        \bar y_B=|B|^{-1}\sum_{i\in B}y_i\end{gathered}`, plain: "Compare the mean score and the observed event rate using the same examples." },
      { text: "The lab's three original groups have 1/5, 5/10, and 4/5 events, matching probabilities 0.2, 0.5, and 0.8. A multiplier of 1.5 changes the endpoints to 0.05 and 0.95 while keeping the middle at 0.5. With one bin covering all these groups, overprediction and underprediction cancel. Change the bin resolution and check the counts.", math: tex`p'=0.5+1.5(p-0.5)`, plain: "A stronger confidence multiplier preserves ordering here and changes which magnitudes agree with observed rates." },
    ] },
    { title: "Derive why Brier loss favors the true probability", steps: [
      { text: "For binary outcome Y, Brier loss is the squared difference between prediction p and observed y. Suppose the true probability is q. Average Brier loss over the event and no-event cases. Expand the two squares to get a constant q(1 − q) plus the square of p − q.", math: tex`\begin{gathered}\mathbb E[B]=q(1-p)^2+(1-q)p^2\\
        \mathbb E[B]=q(1-q)+(p-q)^2\end{gathered}`, plain: "The excess expected Brier loss for forecasting p is the squared distance from the true q." },
      { text: "For a group with a true event rate of 25%, predict 0.25 to get expected Brier loss 0.25 × 0.75 = 0.1875. A prediction of 0.75 adds (0.75 − 0.25)² = 0.25, bringing expected loss to 0.4375. Perfect calibration still leaves uncertainty about each individual outcome.", math: tex`\begin{gathered}R_B(0.25)=0.1875\\
        R_B(0.75)=0.1875+0.25\end{gathered}`, plain: "The first term is unavoidable variation. The second comes from giving the wrong probability." },
    ] },
    { title: "Derive the logarithmic penalty and its minimum", steps: [
      { text: "Use the probability a assigned to the observed outcome. Log loss is the negative natural log of a. If you say 90% and the event fails to occur, a = 0.1 and loss is about 2.303. If a is exactly zero, the limiting loss is infinite. Certainty assigned to the outcome that occurs has loss zero.", math: tex`\begin{gathered}a=\begin{cases}p&y=1\\1-p&y=0\end{cases}\\
        L=-\ln(a)\end{gathered}`, plain: "Apply the log to the probability of what actually happened." },
      { text: "For p between zero and one, the event's penalty L₁ is −ln(p) and the no-event penalty L₀ is −ln(1 − p). At event rate q, average them with weights q and 1 − q. Differentiating the two terms gives −q/p and (1 − q)/(1 − p). Their sum is negative below q and positive above q, so the unique minimum is p = q. For q equal to zero or one, the optimum is the corresponding endpoint.", math: tex`\begin{gathered}R=qL_1+(1-q)L_0\\
        R'(p)=\frac{p-q}{p(1-p)}\end{gathered}`, plain: "Expected log loss decreases toward the true probability and increases after passing it." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Separate ordering from probability quality", scenario: "A toy evaluator gives a group with 8 successes out of 10 either p = 0.8 or p = 0.95.", steps: ["Using q = 8/10 in the Brier identity, the first estimate has a sample mean loss of 0.16.", "The second has sample mean 0.16 + 0.15² = 0.1825.", "Compare the forecasts on fresh outcomes before adopting a recalibration."] },
    { domain: "Technology", title: "Audit a rare alert probability", scenario: "A model reports 0.99 for an incident that fails to occur.", steps: ["The row's Brier loss is 0.99² = 0.9801.", "Its log loss is −ln(0.01) ≈ 4.605.", "Inspect such misses alongside the average and investigate whether the extreme estimate had good evidence."] },
    { domain: "Business", title: "Combine bins with unequal sample sizes", scenario: "Forecasts averaging 30% yield 6 events in 20 cases. Another group with a 60% average forecast yields 42 events in 80 cases.", steps: ["The first bin is on the diagonal at 30%. The second has an observed rate of 52.5%.", "The observed event rate over both bins is (6 + 42)/100 = 48%.", "Report the bins separately. Overall agreement can mask errors within a group."] },
    { domain: "Finance", title: "Compare a toy cash shortfall forecast with a constant baseline", scenario: "A previously estimated 10% event baseline is scored on one shortfall and one non-shortfall of equal weight.", steps: ["Brier loss on the shortfall is 0.9² = 0.81 and on the other period it is 0.1² = 0.01.", "The sample mean is 0.41.", "Score any alternative on the same periods and use more held-out periods to assess reliability."] },
  ],
  python: {
    file: "assets/python/probability_calibration.py",
    description: "Build a binned reliability report and compare probability losses before and after changing confidence.",
    output: "Original: Brier 0.20500, log loss 0.59677\nHigher confidence: Brier 0.21625, log loss 0.66666\nOriginal occupied bins: 20% -> 1/5, 50% -> 5/10, 80% -> 4/5\np=0.90, outcome 0: Brier 0.81, log loss 2.30259",
    task: "Set the multiplier to 0.5. Compare the Brier and log loss with multiplier 1.5.",
    taskAnswer: "Brier is 0.21625 with either multiplier because both move the outer probabilities by 0.15. Log loss is about 0.62387 with multiplier 0.5 versus 0.66666 with 1.5.",
  },
  exercises: [
    { id: "calibration-bin-frequency", kind: "number", unit: "number", tolerance: 0, title: "Read the event rate in a bin", prompt: "A bin contains 40 predictions with mean probability 0.60. There are 12 positive labels. Enter the observed event rate as a decimal.", answer: 0.3, distractors: [{ value: 0.6, feedback: "That is the mean prediction. The observed rate uses the actual event count." }], hints: ["Use the 12 positives as the numerator.", "Divide by all 40 observations in the bin."], explanation: "The observed rate is 12/40 = 0.30." },
    { id: "calibration-brier-miss", kind: "number", unit: "number", tolerance: 0, title: "Compute Brier loss for a miss", prompt: "The event probability was 0.8 and the actual outcome was zero. Find the Brier loss.", answer: 0.64, distractors: [{ value: 0.04, feedback: "That would be the Brier loss for an actual outcome of one." }], hints: ["Subtract the observed label from 0.8.", "Square the difference."], explanation: "Brier loss is (0.8 − 0)² = 0.64." },
    { id: "calibration-log-actual", kind: "number", unit: "number", tolerance: 0.0005, title: "Score the probability of what happened", prompt: "The event probability is 0.25 and the event fails to occur. Calculate negative natural log loss rounded to three decimals.", answer: 0.288, distractors: [{ value: 1.386, feedback: "You used the event probability. The actual outcome has probability 0.75." }], hints: ["The no-event probability is 1 − 0.25.", "Compute −ln(0.75)."], explanation: "The loss is about 0.287682, which rounds to 0.288." },
    { id: "calibration-wrong-certainty", kind: "choice", title: "Understand a certain forecast that fails", prompt: "A forecast gives probability one to the event. It does not occur. What are the losses?", answer: "oneinf", options: [{ id: "oneinf", text: "Brier loss is one and log loss is infinite." }, { id: "zeros", text: "Both losses are zero.", feedback: "The forecast assigns all probability to the opposite outcome." }, { id: "bothone", text: "Both losses are one.", feedback: "Brier is bounded, but negative log of the assigned zero probability is infinite." }], hints: ["Compute the squared error for y = 0 and p = 1.", "The observed outcome had probability zero."], explanation: "The squared miss is one. The log penalty approaches infinity as the assigned probability approaches zero." },
    { id: "calibration-rank-vs-probability", kind: "choice", title: "Preserve the ranking while changing reliability", prompt: "Scores 0.20, 0.50, and 0.80 change to 0.05, 0.50, and 0.95 for the same outcomes. What follows?", answer: "sameordering", options: [{ id: "sameordering", text: "The ordering stays the same. Reliability and probability losses can change." }, { id: "sameeverything", text: "Both the ranking and every probability loss stay the same.", feedback: "Brier and log losses use the numerical probabilities themselves." }, { id: "rankmustchange", text: "The ranking must change because the probabilities moved.", feedback: "The three scores are in the same order before and after the change." }], hints: ["Sort the original and revised scores.", "Then ask whether the distances from the observed labels stay the same."], explanation: "The transform is strictly increasing. The predictions move in magnitude, which affects probability quality." },
    { id: "calibration-best-expected", kind: "choice", title: "Minimize both expected losses", prompt: "The true event rate for a group is 0.25. What constant minimizes both expected Brier and expected log loss?", answer: "quarter", options: [{ id: "quarter", text: "0.25, the true event rate." }, { id: "zero", text: "0, since most cases have no event.", feedback: "Prediction zero assigns no probability to the positive cases that do occur." }, { id: "half", text: "0.50, since it treats the outcomes equally.", feedback: "The outcomes have different probabilities, so equal weights incur extra loss." }], hints: ["Use q = 0.25 in each expected loss.", "Brier adds the squared distance from q. The log loss derivative changes sign at q."], explanation: "Both rules are minimized uniquely at the true event probability 0.25." },
  ],
  checklist: [
    { id: "read-reliability-bins", text: "I can read predicted rates, event rates, and sample sizes in a reliability diagram." },
    { id: "score-probability-outcomes", text: "I can compute Brier and log loss, including the penalty for wrong certainty." },
    { id: "explain-proper-probability-scores", text: "I can explain why both expected scores are minimized at the true probability." },
    { id: "compare-ranking-and-reliability", text: "I can tell when a score transformation changes reliability while preserving rank." },
  ],
  formulas: [
    { id: "reliability-bin-means", title: "Reliability bin means and event rates", tex: tex`\begin{gathered}\bar p_B=|B|^{-1}\sum_{i\in B}p_i\\
      \bar y_B=|B|^{-1}\sum_{i\in B}y_i\end{gathered}`, plain: "Average predicted probabilities and observed labels within the same nonempty bin.", meaning: "Check bin counts and widths when interpreting a reliability plot.", keywords: "probability calibration reliability bins observed frequency" },
    { id: "binary-brier-loss", title: "Binary Brier loss and its expected value", tex: tex`\begin{gathered}B=(p-y)^2\\
      \mathbb E[B]=q(1-q)+(p-q)^2\end{gathered}`, plain: "Brier loss is squared error for a binary label. Expected Brier adds squared distance from the true rate q to the Bernoulli variance.", meaning: "Average the row-level Brier losses to compare forecasts.", keywords: "Brier score squared probability loss proper scoring rule" },
    { id: "binary-log-loss", title: "Binary logarithmic loss", tex: tex`\begin{gathered}L=-\ln(a)\\
      a=\begin{cases}p&y=1\\1-p&y=0\end{cases}\end{gathered}`, plain: "a is the predicted probability assigned to the outcome that occurred.", meaning: "The penalty is zero at a = 1 and infinite at a = 0.", keywords: "log loss binary cross entropy probabilities calibration proper scoring" },
  ],
};
