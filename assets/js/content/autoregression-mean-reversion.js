const tex = String.raw;

export const lesson = {
  id: "w18-l03",
  summary: "Fit a one-lag autoregression, derive its multi-step point forecast, and distinguish gradual reversion, oscillation, and instability.",
  opening: "A workload is above normal. Tomorrow's workload might retain some of that excess. Repeating the prediction several days ahead reveals whether the excess fades, persists, or grows.",
  objectives: [
    "Read the intercept and lag coefficient in an AR(1) model.",
    "Derive the multi-step forecast and identify the stability condition.",
    "Fit an AR(1) from lagged pairs using least squares and evaluate later forecasts.",
  ],
  sections: [
    { id: "intuition", title: "Predict from the previous observation", minutes: 6 },
    { id: "explore", title: "Inspect forecast paths and fit lagged pairs", minutes: 9 },
    { id: "derivations", title: "Derive the forecast and stability rule", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Fit and predict an AR(1) in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Use the most recent value as a predictor", text: "An AR(1) regresses the current observation on the observation exactly one period before it. The unexplained innovation can move the next actual value even if the point forecast has already been computed." },
    { title: "The coefficient tells you how much of a deviation remains", text: "A positive coefficient between zero and one preserves the sign of the expected deviation and shrinks it. A negative coefficient of magnitude less than one alternates the sign while shrinking it. The actual series can cross or move away from its mean because innovations continue to arrive." },
    { title: "Long horizons expose the model’s assumptions", text: "Iterating a fitted model exposes whether it reverts to an implied mean or extrapolates growth. A fitted coefficient estimated from a short history is uncertain. Inspect the training cutoff and evaluate at the horizons you intend to use." },
  ],
  labs: ["inspect-ar-forecast", "fit-ar-history"],
  derivations: [
    { title: "Translate the intercept to a reference level", steps: [
      { text: "Model today's value as an intercept c plus φ times yesterday's value and an innovation. Assume the future innovation has mean zero conditional on the information known before it. A fixed point μ of the expected update satisfies μ = c + φμ. If φ is different from one, solve for μ.", math: tex`\begin{gathered}Y_t=c+\phi Y_{t-1}+\varepsilon_t\\
        \mu=c/(1-\phi)\quad(\phi\ne 1)\end{gathered}`, plain: "Solve the fixed-point equation. When the AR is stable, that fixed point is the long-run mean." },
      { text: "Subtract μ from both sides and use c = (1 − φ)μ. The deviation at the next step is φ times the current deviation plus the next innovation. Taking a conditional expectation removes the future innovation, leaving a multiplication by φ.", math: tex`Y_t-\mu=\phi(Y_{t-1}-\mu)+\varepsilon_t`, plain: "The coefficient multiplies the centered deviation and the innovation adds new information." },
    ] },
    { title: "Iterate the forecast and inspect convergence", steps: [
      { text: "The one-step expected gap is φ(yₜ − μ). The following step multiplies that predicted gap by φ again. Repeating h times gives the h-step point forecast. For latest value 14, reference 10, and φ = 0.5, the next three forecasts are 12, 11, and 10.5.", math: tex`\hat y_{t+h\mid t}=\mu+\phi^h(y_t-\mu)`, plain: "Apply one factor of phi per forecast step to the current gap, then add the reference level." },
      { text: "The expected gap shrinks to zero for every starting gap when |φ| < 1. A coefficient of −1 gives persistent alternation. At φ = 1 in the centered model, the intercept is zero and the forecast stays at the latest value. More generally, intercept c at φ = 1 gives drift hc. For |φ| > 1, nonzero gaps grow. With uncorrelated innovations of fixed positive variance, a stationary causal AR(1) has variance given below.", math: tex`\begin{gathered}|\phi|<1\\
        \sigma_Y^2=\phi^2\sigma_Y^2+\sigma_\varepsilon^2\\
        \sigma_Y^2=\sigma_\varepsilon^2/(1-\phi^2)\end{gathered}`, plain: "Stability requires the coefficient magnitude below one. The stationary variance equation uses innovations uncorrelated with past values." },
    ] },
    { title: "Fit consecutive pairs before the forecast cutoff", steps: [
      { text: "With n training observations there are n − 1 pairs (x, z), with x the earlier value and z the later value. Fit z on x with an intercept. Least squares gives covariance over variance for the slope because the common covariance and variance divisors cancel. A constant lagged input cannot identify a unique slope. Forecast later observations without using them in the fit.", math: tex`\begin{gathered}\hat\phi=
        \frac{\sum_i(x_i-\bar x)(z_i-\bar z)}
        {\sum_i(x_i-\bar x)^2}\\
        \hat c=\bar z-\hat\phi\,\bar x\end{gathered}`, plain: "Fit a line to past-current pairs. Use both fitted coefficients to forecast recursively." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Forecast a residual feature three periods ahead", scenario: "A fitted residual stays around zero and has φ = 0.5. The latest residual is +8.", steps: ["The next conditional residual forecast is 4.", "At two and three periods ahead it is 2 and 1.", "Add these residual forecasts to any separately modeled baseline for their corresponding target times."] },
    { domain: "Technology", title: "Model damped overshoot", scenario: "A control signal is currently 14 with reference level 10 and has φ = −0.5.", steps: ["The starting gap is +4.", "The expected gaps for the next three steps are −2, +1, and −0.5.", "The implied forecasts are 8, 11, and 9.5. Their alternating signs reflect overshoot."] },
    { domain: "Business", title: "Read a fitted intercept in demand units", scenario: "A model has c = 12 and φ = 0.6 for daily orders.", steps: ["The reference level solves μ = 12 + 0.6μ.", "It equals 30 orders.", "With current demand 40, tomorrow's forecast is 12 + 0.6(40) = 36, six orders above the mean."] },
    { domain: "Finance", title: "Avoid reading a growing toy forecast as reversion", scenario: "An illustrative model centers a spread at 5 with current spread 7 and φ = 1.2.", steps: ["The starting gap is two.", "The gaps after one and two steps are 2.4 and 2.88.", "Positive growth in the gap shows this coefficient does not describe a stable mean-reverting forecast."] },
  ],
  python: {
    file: "assets/python/ar_one.py",
    description: "Fit an intercept and lag coefficient from a short path, then compute forecasts for positive, negative, and unit coefficients.",
    output: "Intercept 5, coefficient 0.5, implied mean 10\nCoefficient 0.5: 12, 11, 10.5\nCoefficient -0.5: 8, 11, 9.5\nCoefficient 1: 14, 14, 14\nConstant fit: None",
    task: "With coefficient −0.5, change the starting level from 14 to 6. Predict the first two forecasts.",
    taskAnswer: "The initial gap becomes −4. Subsequent gaps are +2 and −1, giving forecasts 12 and 9.",
  },
  exercises: [
    { id: "ar-implied-mean", kind: "number", unit: "number", tolerance: 0, title: "Recover the long-run mean", prompt: "A stable AR(1) has intercept 5 and coefficient 0.5. What is its implied mean?", answer: 10, distractors: [{ value: 5, feedback: "Five is the intercept. The stable mean solves μ = 5 + 0.5μ." }, { value: 2.5, feedback: "Multiplying by the lag coefficient does not solve the fixed point." }], hints: ["Use c/(1 − φ).", "Divide 5 by 0.5."], explanation: "The implied mean is 5/(1 − 0.5) = 10." },
    { id: "ar-two-step", kind: "number", unit: "number", tolerance: 0, title: "Forecast two periods ahead", prompt: "The latest value is 18, the mean is 10, and φ = 0.5. What is the two-step point forecast?", answer: 12, distractors: [{ value: 14, feedback: "14 is the one-step forecast. Apply the gap multiplier again." }, { value: 4.5, feedback: "The coefficient compounds on the deviation from 10, not the full level 18." }], hints: ["The initial gap is 8.", "Keep one quarter of that gap and add 10."], explanation: "10 + 0.5² × 8 = 12." },
    { id: "ar-negative-coefficient", kind: "choice", title: "Interpret a stable negative coefficient", prompt: "The latest value is above the reference and φ = −0.5. What happens to the expected gap over the next few periods?", answer: "damped", options: [{ id: "damped", text: "It alternates sign and shrinks in magnitude." }, { id: "steady", text: "It stays positive and shrinks in magnitude.", feedback: "A negative coefficient reverses the sign at each step." }, { id: "grows", text: "It alternates sign and grows in magnitude.", feedback: "The absolute coefficient is less than one, so each multiplication shrinks the magnitude." }], hints: ["Multiplication by a negative number changes sign.", "The absolute value 0.5 is below one."], explanation: "The factor −0.5 flips the gap and halves its magnitude at each step." },
    { id: "ar-stable-region", kind: "choice", title: "Recognize the stability boundary", prompt: "Which lag coefficient yields a mean-reverting forecast for any nonzero starting gap?", answer: "stable", options: [{ id: "stable", text: "−0.8." }, { id: "unit", text: "1.", feedback: "Multiplying by one leaves the gap unchanged." }, { id: "explosive", text: "−1.2.", feedback: "The gap alternates and its magnitude grows by a factor of 1.2 each step." }], hints: ["Use the magnitude of the coefficient.", "Require a value strictly between −1 and 1."], explanation: "The magnitude of −0.8 is below one. The unit case preserves the gap and −1.2 grows it while alternating." },
    { id: "ar-from-intercept", kind: "number", unit: "number", tolerance: 0, title: "Use the intercept form for the next prediction", prompt: "An AR(1) has intercept 3, lag coefficient 0.75, and latest value 20. What is its one-step forecast?", answer: 18, distractors: [{ value: 15, feedback: "You multiplied the lag by 0.75 but still need to add the intercept." }, { value: 12, feedback: "That is the long-run mean, not the next conditional value." }], hints: ["Use c + φ times the latest value.", "Compute 3 + 0.75 × 20."], explanation: "The next forecast is 3 + 15 = 18." },
    { id: "ar-singular-fit", kind: "choice", title: "Interpret an unidentifiable slope", prompt: "Every lagged predictor in a training window equals 10. What can you conclude about fitting an intercept and an AR(1) slope?", answer: "undefined", options: [{ id: "undefined", text: "The training pairs cannot identify a unique slope." }, { id: "zero", text: "The unique slope must be zero.", feedback: "Zero is one possible slope, but changing the intercept can offset a change in slope." }, { id: "one", text: "The unique slope must be one because the series repeats.", feedback: "A slope of one is one possible parameter choice. The lag input with no variation cannot establish a unique slope." }], hints: ["Check the sum of squared deviations in the lagged input.", "A constant predictor cannot separate its effect from the intercept."], explanation: "Only the combined prediction c + 10φ is determined by the constant column. Different intercepts and slopes can give the same value." },
  ],
  checklist: [
    { id: "interpret-ar-coefficients", text: "I can connect the intercept, lag coefficient, and implied mean of a stable AR(1)." },
    { id: "derive-ar-forecasts", text: "I can compute a multi-step forecast by propagating the centered gap." },
    { id: "classify-ar-stability", text: "I can explain positive, negative, unit, and unstable lag coefficients." },
    { id: "fit-ar-asof", text: "I can fit lagged pairs before a cutoff and evaluate unused outcomes afterward." },
  ],
  formulas: [
    { id: "ar-one-intercept-mean", title: "AR(1) intercept and implied mean", tex: tex`\begin{gathered}Y_t=c+\phi Y_{t-1}+\varepsilon_t\\
        \mu=c/(1-\phi),\quad|\phi|<1\end{gathered}`, plain: "Write the current value as an intercept, a lag term, and an innovation. The stable mean solves the fixed-point equation.", meaning: "Use mean-zero innovations and a stable coefficient to interpret the fixed point as a long-run mean.", keywords: "AR1 autoregression intercept mean reversion fixed point coefficient stability" },
    { id: "ar-one-point-forecast", title: "AR(1) multi-step point forecast", tex: tex`\hat y_{t+h\mid t}=\mu+\phi^h(y_t-\mu)`, plain: "Apply the lag coefficient repeatedly to the starting gap, then add back the mean level.", meaning: "Use mean-zero future innovations conditional on the origin information, a known current value, and a fixed point μ. If φ = 1, use the separate drift formula yₜ + hc.", keywords: "autoregression horizon conditional forecast AR1 phi mean reversion recursion" },
    { id: "ar-one-stationary-variance", title: "Stationary AR(1) variance", tex: tex`\sigma_Y^2=\sigma_\varepsilon^2/(1-\phi^2)`, plain: "Divide the innovation variance by one minus the squared coefficient.", meaning: "Use a stable AR(1) with innovations of constant variance uncorrelated with past values.", keywords: "AR1 variance stability stationary geometric shocks innovations" },
  ],
};
