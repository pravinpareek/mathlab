const tex = String.raw;

export const lesson = {
  id: "w21-l01",
  summary: "Choose a loss that reflects a decision, compare training and population risk, and derive the best constant for squared and absolute error.",
  opening: "A service team must publish one default resolution-time estimate. What does a good estimate mean when most tickets are quick and a few take much longer?",
  objectives: [
    "Distinguish one outcome's loss, population risk, and empirical training risk.",
    "Derive the optimal constant for squared loss and explain the median rule for absolute loss.",
    "Explain why a training winner can lose under the deployment distribution.",
  ],
  sections: [
    { id: "intuition", title: "Decide what counts as a costly miss", minutes: 6 },
    { id: "explore", title: "Connect losses and fitted risk curves", minutes: 9 },
    { id: "derivations", title: "Derive the rules for fitting a constant", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Reproduce both risk calculations", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Loss puts a price on an individual mistake", text: "If a prediction misses by 2, absolute loss is 2 and squared loss is 4. At a miss of 4, the losses become 4 and 16. The choice of loss changes how strongly rare, large misses pull the fitted model. Absolute loss retains the outcome's units. Squared loss uses squared units." },
    { title: "The sample gives everyone an equal vote", text: "Empirical risk averages the losses of observed training examples. Population risk averages over the actual deployment distribution. In the toy labs, that distribution is given. In practice, the relevant population risk usually has to be estimated on data the fitting process did not use." },
    { title: "An estimate changes when you fit to it", text: "A representative independent sample gives an unbiased average loss for a fixed model with finite expected loss. Selecting the winner on the same data favors models helped by this sample's noise. A low training score can therefore be optimistic even if the data were drawn from the right distribution." },
  ],
  labs: ["inspect-point-loss", "compare-empirical-risk"],
  derivations: [
    { title: "Go from one loss to an average", steps: [
      { text: "A model f turns input X into a prediction. Fix the model, the loss, and the target distribution. Averaging the prediction's loss over the random deployment pair (X, Y) defines population risk.", math: tex`R(f)=\mathbb E[\ell(f(X),Y)]`, plain: "Population risk is the expected loss of a fixed rule." },
      { text: "In a sample of n observed pairs, compute the same loss once per pair and divide by n. Empirical risk minimization chooses a model from the candidate family with the smallest such mean. Duplicating one observation changes its influence in the mean.", math: tex`\widehat R(f)=\frac1n\sum_{i=1}^n\ell(f(x_i),y_i)`, plain: "Average the individual sample losses before comparing candidate models." },
    ] },
    { title: "Find the squared-loss minimum", steps: [
      { text: "For a constant prediction a and a variable Y with a finite second moment, expand Y − a as (Y − μ) + (μ − a), where μ is the mean. The cross term vanishes because E[Y − μ] = 0. The remaining square in a is minimized at μ. The argument also works with the sample distribution, where μ is the sample mean.", math: tex`\begin{gathered}R(a)=\mathbb E[(Y-a)^2]\\
        R(a)=\mathrm{Var}(Y)+(a-\mu)^2\end{gathered}`, plain: "Moving away from the mean increases mean squared error by the square of the displacement." },
      { text: "The population mean is 0.6 × 0 + 0.3 × 4 + 0.1 × 10 = 2.2 and its variance is 9.96. The first four observations have training mean 4.5 and training risk 12.75 there. The population risk of that fitted constant is 15.25.", math: tex`\begin{gathered}R(4.5)=9.96+2.3^2\\
        R(4.5)=15.25\end{gathered}`, plain: "The difference between population and sample weights moves their squared-loss minima." },
    ] },
    { title: "Find the absolute-loss minimum", steps: [
      { text: "Suppose the mean absolute outcome is finite. Where no probability mass sits exactly at the prediction, moving it right increases the loss from outcomes on its left and decreases the loss from outcomes on its right. The slope is left probability minus right probability. At an outcome, use the slope on each side. A convex curve is minimized where its slopes span zero. This is the median condition, which can hold across a whole interval.", math: tex`\begin{gathered}P(Y<a)\le 1/2\\
        P(Y>a)\le 1/2\end{gathered}`, plain: "A median has at most half the mass strictly on either side." },
      { text: "For training outcomes 0, 4, 4, 10 the median is 4. For the population, the mass of 0 alone exceeds half, so the median is 0. The population absolute risk at 0 is 2.2. At 4 it is 0.6 × 4 + 0.1 × 6 = 3.", math: tex`R(4)-R(0)=3-2.2=0.8`, plain: "The training absolute-loss winner has higher population absolute loss in this example." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Set a constant baseline for a regression model", scenario: "A baseline for three labeled times 2, 2, and 8 is scored with squared error.", steps: ["Minimize training MSE with the mean prediction 4.", "Its MSE is (4 + 4 + 16)/3 = 8.", "Evaluate that frozen baseline and the learned model using the same separate rows and loss."] },
    { domain: "Technology", title: "Limit the influence of a latency spike", scenario: "Observed latencies are 20, 21, and 100 milliseconds.", steps: ["The median 21 minimizes average absolute loss, which is (1 + 0 + 79)/3 = 80/3 milliseconds.", "The squared-error minimizer is the mean 47 milliseconds.", "Choose the loss before fitting based on how much a large miss affects the service."] },
    { domain: "Business", title: "Change the mix of incoming requests", scenario: "Routine cases have loss 1 and escalation cases loss 9 for a fixed forecast.", steps: ["At 10% escalation the population risk is 0.90 × 1 + 0.10 × 9 = 1.8.", "At 25% escalation it is 0.75 × 1 + 0.25 × 9 = 3.", "Document the intended deployment mix with the reported risk."] },
    { domain: "Finance", title: "Compare budgeting rules under the same penalty", scenario: "Cash-flow misses are 1 and −3 thousand dollars for one fixed planning rule.", steps: ["Average absolute loss is (1 + 3)/2 = 2 thousand dollars.", "Average squared loss is (1 + 9)/2 = 5 squared thousands of dollars.", "Use the same loss and units when comparing another rule."] },
  ],
  python: {
    file: "assets/python/empirical_risk.py",
    description: "Use probability-weighted and sample-average losses to evaluate both minimizers.",
    output: "Squared loss: training optimum 4.5, population optimum 2.2\nAt the training optimum: training risk 12.75, population risk 15.25\nAbsolute loss: training optimum 4, population optimum 0\nPopulation absolute risks at 4 and 0: 3 and 2.2",
    task: "Replace the training observations with [0, 4, 10, 10]. Compute the squared-loss optimum and find the absolute-loss minimizing range.",
    taskAnswer: "The mean is 6. Both center observations bound the flat absolute-loss minimum, so every value from 4 to 10 is optimal.",
  },
  exercises: [
    { id: "risk-single-square", kind: "number", unit: "number", tolerance: 0, title: "Score one squared miss", prompt: "The model predicts 3 and the outcome is 7. What is the squared loss?", answer: 16, distractors: [{ value: 4, feedback: "Four is the absolute error. Square that error for this loss." }, { value: -4, feedback: "Square the signed prediction error." }], hints: ["The signed prediction error is 3 − 7.", "Multiply the signed error by itself."], explanation: "Squared loss is (3 − 7)² = 16." },
    { id: "risk-pop-weighted", kind: "number", unit: "number", tolerance: 0, title: "Weight by the deployment mix", prompt: "A fixed model incurs loss 2 in 75% of cases and loss 10 in the remaining cases. Find population risk.", answer: 4, distractors: [{ value: 6, feedback: "Six weights both cases equally. Use 75% and 25% here." }], hints: ["Use probabilities 0.75 and 0.25.", "Add 0.75 × 2 and 0.25 × 10."], explanation: "The probability-weighted average is 1.5 + 2.5 = 4." },
    { id: "risk-training-mean", kind: "number", unit: "number", tolerance: 0, title: "Compute an empirical risk", prompt: "On three equally weighted training examples the losses are 1, 2, and 9. What is their empirical risk?", answer: 4, distractors: [{ value: 12, feedback: "Twelve is the sum. Divide by the number of examples." }], hints: ["Add the three losses.", "Divide the sum by 3."], explanation: "Empirical risk is the mean (1 + 2 + 9)/3 = 4." },
    { id: "risk-squared-center", kind: "choice", title: "Pick a squared-loss constant", prompt: "You may choose any real constant. Which prediction minimizes squared loss on 0, 0, and 9?", answer: "mean", options: [{ id: "mean", text: "3, the sample mean." }, { id: "median", text: "0, the sample median.", feedback: "The median minimizes absolute loss. Squared loss puts more pressure on the large miss." }, { id: "max", text: "9, the largest outcome.", feedback: "At 9 both zero outcomes incur squared loss 81." }], hints: ["The squared-loss decomposition contains a nonnegative distance from the sample mean.", "Find (0 + 0 + 9)/3."], explanation: "The mean 3 gives MSE (9 + 9 + 36)/3 = 18, compared with 27 at 0." },
    { id: "risk-flat-absolute", kind: "choice", title: "Identify a flat absolute-loss minimum", prompt: "For observations 0, 4, 10, 10, which constants minimize average absolute loss?", answer: "range", options: [{ id: "range", text: "Every value from 4 through 10." }, { id: "middle", text: "Only 7.", feedback: "Seven is a valid median. Across the range, gains and losses cancel." }, { id: "wide", text: "Every value from 0 through 10.", feedback: "Between 0 and 4, three observations pull right and one pulls left." }], hints: ["Put the four observations in order.", "Any point between the second and third observations satisfies the median conditions."], explanation: "A prediction from 4 to 10 has half the mass or less strictly on each side." },
    { id: "risk-winner-evidence", kind: "choice", title: "Interpret the training winner", prompt: "You selected the lowest training risk from 20 candidate models. What supports a claim about deployment risk?", answer: "holdout", options: [{ id: "holdout", text: "Assess the frozen winner on fresh examples that represent deployment." }, { id: "reuse", text: "Report its minimum training risk as an unbiased deployment estimate.", feedback: "The winner was selected using those same outcomes." }, { id: "size", text: "Add more candidates and report the new minimum training loss.", feedback: "More chances to fit the training data do not give independent evidence." }], hints: ["Ask which outcomes were used to select the winner.", "Reuse the same loss on representative data the selection process never saw."], explanation: "A representative held-out evaluation scores the selected model without reusing losses that chose it." },
  ],
  checklist: [
    { id: "explain-unit-loss", text: "I can compute and interpret absolute and squared loss for one prediction." },
    { id: "distinguish-risk-averages", text: "I can distinguish a probability-weighted deployment average from a training average." },
    { id: "choose-constant", text: "I can justify when to use the mean or the median as a constant baseline." },
    { id: "explain-training-optimism", text: "I can explain why the training winner needs independent evaluation." },
  ],
  formulas: [
    { id: "population-and-empirical-risk", title: "Population and empirical risk", tex: tex`\begin{gathered}R(f)=\mathbb E[\ell(f(X),Y)]\\
      \widehat R(f)=\frac1n\sum_i\ell(f(x_i),y_i)\end{gathered}`, plain: "Expected loss over deployment and average loss on observed examples.", meaning: "Use the same loss for both. Keep selection data separate from evaluation data.", keywords: "empirical risk minimization ERM loss population training" },
    { id: "constant-squared-loss", title: "Squared risk of a constant", tex: tex`R(a)=\mathrm{Var}(Y)+(a-\mu)^2`, plain: "For squared loss, population risk is the variance plus squared distance from the mean.", meaning: "The minimizing constant is the mean when the second moment is finite.", keywords: "mean squared error squared loss constant baseline" },
    { id: "constant-absolute-loss", title: "Median conditions for absolute loss", tex: tex`\begin{gathered}P(Y<a)\le 1/2\\P(Y>a)\le 1/2\end{gathered}`, plain: "A median has at most half the probability strictly on either side.", meaning: "These conditions describe all absolute-loss minimizing constants when the mean absolute outcome is finite.", keywords: "absolute loss median MAE constant baseline" },
  ],
};
