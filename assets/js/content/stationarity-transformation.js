const tex = String.raw;

export const lesson = {
  id: "w18-l01",
  summary: "Distinguish stable time series behavior from changing levels, then use differences and log changes with the right interpretation.",
  opening: "Orders rise by five per day while another series rises by five percent per day. Both plots climb. What would make the changing behavior comparable from the start of a series to its end?",
  objectives: [
    "Explain weak stationarity in terms of mean, variance, and lag covariance.",
    "Apply first and seasonal differences and interpret the remaining variation.",
    "Compute log changes, convert them back to rates, and recognize where they are undefined.",
  ],
  sections: [
    { id: "intuition", title: "Look for stable behavior through time", minutes: 6 },
    { id: "explore", title: "Compare differencing and log transforms", minutes: 9 },
    { id: "derivations", title: "Derive what the transformations remove", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Transform series in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Weak stationarity is about the process", text: "A weakly stationary process has a constant mean and finite constant variance. Its covariance across two times depends on their separation. A single path can still show apparent runs, and equal sample averages from two windows are insufficient to establish stationarity." },
    { title: "Different transformations address different patterns", text: "A first difference measures change over one step. A seasonal difference compares the same phase in consecutive cycles. A log difference measures multiplicative change for strictly positive values. A level shift may become one large difference at the change point and still call for separate modeling." },
    { title: "Your units change with the transformation", text: "First differences retain the original units but describe a change. Log changes are dimensionless. To forecast a level, anchor predicted changes to the last available level and reverse the transformation." },
  ],
  labs: ["compare-difference-transforms", "inspect-growth-transforms"],
  derivations: [
    { title: "State the moments a weakly stationary process preserves", steps: [
      { text: "For weak stationarity, the distribution need not be specified in full. Its mean and variance must remain the same as time advances. The covariance at lag k must also be unchanged when both dates shift by the same amount.", math: tex`\begin{gathered}\mathbb E[Y_t]=\mu\\
        \operatorname{Var}(Y_t)=\sigma^2<\infty\\
        \operatorname{Cov}(Y_t,Y_{t-k})=\gamma_k\end{gathered}`, plain: "Mean and variance are constant, and covariance depends on lag rather than the calendar date." },
      { text: "A fixed schedule or a changing expected level can break this property in the raw series. Comparing windows is useful for spotting possible changes, but sampling variation and dependence affect the comparison. After a transform, check the modeled behavior again.", math: tex`\mathbb E[a+bt+U_t]=a+bt+\mathbb E[U_t]`, plain: "A deterministic trend changes the mean of a series built from a stationary disturbance." },
    ] },
    { title: "Remove a linear level trend or a repeating offset", steps: [
      { text: "Subtract the previous observation. If the level is a + bt plus a disturbance, the intercept cancels and the trend becomes a fixed change b. The differenced disturbance remains. When the original disturbance was already independent with variance σ², the first difference has variance 2σ², so unnecessary differencing can add variability.", math: tex`\begin{gathered}\Delta y_t=y_t-y_{t-1}\\
        =b+u_t-u_{t-1}\end{gathered}`, plain: "A first difference converts a linear trend in level into a constant trend contribution in changes." },
      { text: "For an additive cycle of length m, the value of its seasonal component at t is the same as at t − m. Subtracting cancels that component. A linear trend of slope b leaves mb in each seasonal difference, and the first m observations have no same-phase comparison.", math: tex`\begin{gathered}\Delta_m y_t=y_t-y_{t-m}\\
        S_t-S_{t-m}=0\end{gathered}`, plain: "Compare the same phase one cycle ago to cancel a fixed additive seasonal effect." },
    ] },
    { title: "Measure multiplicative changes and reconstruct levels", steps: [
      { text: "For positive levels, subtracting the two logs gives the log of their ratio. If the simple growth rate is g, the log change is log(1 + g). For small g the two are close. A 25% increase has log change about 0.22314 and the exact simple rate is recovered by exponentiating and subtracting one.", math: tex`\begin{gathered}r_t=\log y_t-\log y_{t-1}\\
        g_t=e^{r_t}-1\end{gathered}`, plain: "Take the log of the ratio of positive values. Convert a log change back by exponentiating and subtracting one." },
      { text: "Add predicted one-step differences to the current level to rebuild an additive path. For a predicted log-change path, add the changes on the log scale and exponentiate. An exponentiated mean log prediction is not generally the mean on the original scale because exponentiation is nonlinear.", math: tex`\begin{gathered}y_{t+h}=y_t+\sum_{j=1}^h\Delta y_{t+j}\\
        y_{t+h}=y_t\exp\Big(\sum_{j=1}^h r_{t+j}\Big)\end{gathered}`, plain: "Levels accumulate additive changes or multiply the growth factors implied by log changes." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Use a same-phase feature in a monitoring model", scenario: "Today's count is 130. Yesterday's was 90 and the comparable weekday one week ago was 118.", steps: ["A first difference is 130 − 90 = 40.", "The seven-day difference is 130 − 118 = 12.", "The comparison dates answer different questions. Use seven calendar days for a weekly cycle and check availability at the issue time."] },
    { domain: "Technology", title: "Recognize a deployment-induced level shift", scenario: "Latency is 40, 40, 60, and 60 across four releases.", steps: ["First differences are 0, 20, and 0.", "The spike in differences identifies the transition interval.", "Record the deployment and investigate whether the new latency level persists."] },
    { domain: "Business", title: "Compare growth at different scales", scenario: "A product increases from 20 to 25 orders, while another increases from 200 to 250.", steps: ["Their increases are 5 and 50 orders.", "Both ratios equal 1.25, so each simple increase is 25%.", "Each log change is log 1.25, approximately 0.22314."] },
    { domain: "Finance", title: "Reconstruct a hypothetical balance path", scenario: "A positive model balance starts at 100 and the next two growth factors are 1.1 and 1.2.", steps: ["The next two levels are 110 and 132.", "The log changes add to log(1.1) + log(1.2) = log(1.32).", "Exponentiating their sum gives the total growth factor 1.32, corresponding to 32% growth."] },
  ],
  python: {
    file: "assets/python/stationarity.py",
    description: "Compare first differences, same-phase differences, and log changes. Keep an explicit missing result when a pair includes a zero.",
    output: "Differences of a linear level: [2, 2, 2]\nFour-day differences of a cycle: [0, 0, 0, 0]\nLog changes: [0.223144, 0.223144]\nLog changes with a zero: [None, None]",
    task: "Use the levels 100, 125, and 100. Predict the changes on the log scale and their sum.",
    taskAnswer: "The changes are log(1.25) and −log(1.25), with sum zero. The two endpoints are both 100.",
  },
  exercises: [
    { id: "stationarity-first-diff", kind: "number", unit: "number", tolerance: 0, title: "Compute a first difference", prompt: "The latest reading is 31 and the previous reading is 27. What is the latest first difference?", answer: 4, distractors: [{ value: -4, feedback: "Subtract the earlier value from the later one." }, { value: 31, feedback: "31 is the level. Find the change from the previous reading." }], hints: ["Use latest minus previous.", "Compute 31 − 27."], explanation: "The difference is +4 in the original units." },
    { id: "stationarity-weak-property", kind: "choice", title: "Recognize weak stationarity", prompt: "A process has a constant finite mean and a constant finite variance. Which additional condition is needed for weak stationarity?", answer: "lag", options: [{ id: "lag", text: "The covariance at a given lag is the same at every time." }, { id: "equal", text: "Every observed value equals the mean.", feedback: "A stationary process can have substantial variability around a fixed mean." }, { id: "normal", text: "Every observation has a normal distribution.", feedback: "Weak stationarity makes a statement about moments. Normality is unnecessary." }], hints: ["Think about pairs of observations.", "The calendar position of a pair should not change its covariance when the lag stays fixed."], explanation: "Covariance must depend on lag alone. Constant mean and variance by themselves are insufficient." },
    { id: "stationarity-seasonal-diff", kind: "number", unit: "number", tolerance: 0, title: "Compare the same seasonal phase", prompt: "Today's value is 45, yesterday's is 38, and the value four days ago is 41. What is today's four-day difference?", answer: 4, distractors: [{ value: 7, feedback: "Seven is the one-day difference. Use the observation from four days ago." }, { value: 41, feedback: "41 is the older value. Subtract it from today's value." }], hints: ["Use the value at t − 4.", "Compute 45 − 41."], explanation: "The seasonal difference is 4 in the original units." },
    { id: "stationarity-log-to-percent", kind: "number", unit: "percent", tolerance: 0, title: "Convert log growth to a simple rate", prompt: "A log change equals log(1.25). What is the equivalent simple percentage change?", answer: 25, distractors: [{ value: 22.314, feedback: "That is roughly the log change times 100. Exponentiate first for the exact simple change." }, { value: 125, feedback: "125% is the ratio expressed as a percent. Subtract the starting 100% to get the increase." }], hints: ["Exponentiate log(1.25) to recover the growth factor.", "Subtract one and convert to a percentage."], explanation: "The simple rate is exp(log(1.25)) − 1 = 0.25, or 25%." },
    { id: "stationarity-log-domain", kind: "choice", title: "Check whether both logs exist", prompt: "Values go from 20 to 0. Which transformation is defined on this pair?", answer: "simple", options: [{ id: "simple", text: "The simple percentage change is −100%; the log change is undefined." }, { id: "both", text: "Both changes are −100%.", feedback: "The log transformation requires log(0), which is undefined as a real number." }, { id: "none", text: "Neither change is defined because the new value is zero.", feedback: "The simple percent formula divides by the old value, 20." }], hints: ["A simple percent change uses the old value as its denominator.", "A log difference needs positive values at both ends."], explanation: "(0 − 20)/20 = −1, while log(0) has no finite real value." },
    { id: "stationarity-shift-check", kind: "choice", title: "Interpret what a transformation leaves", prompt: "Levels jump from 10 to 20 and then remain at 20. First differences show zeros except for one +10. What is supported by this observation?", answer: "transition", options: [{ id: "transition", text: "Differencing turns the level change into a one-time spike in changes." }, { id: "proof", text: "The plot proves the series of changes is weakly stationary.", feedback: "A small path and its sample summaries do not establish the moments of a process." }, { id: "step", text: "Every difference after the shift remains +10.", feedback: "After the transition, the difference between adjacent 20s is zero." }], hints: ["Compare adjacent values before and after the transition.", "A constant new level produces zero changes after the jump."], explanation: "The +10 difference occurs in the transition period only." },
  ],
  checklist: [
    { id: "state-weak-stationarity", text: "I can state the moment conditions for weak stationarity." },
    { id: "select-difference-lag", text: "I can compute first and seasonal differences and explain the patterns they remove." },
    { id: "compute-log-growth", text: "I can compute and invert a log change and check the positive-domain requirement." },
    { id: "interpret-transformed-series", text: "I can interpret changes in their new units and reconstruct a level using an available anchor." },
  ],
  formulas: [
    { id: "weak-stationarity-moments", title: "Weak stationarity conditions", tex: tex`\begin{gathered}\mathbb E[Y_t]=\mu\\
        \operatorname{Var}(Y_t)=\sigma^2<\infty\\
        \operatorname{Cov}(Y_t,Y_{t-k})=\gamma_k\end{gathered}`, plain: "Mean and finite variance are constant, and lag covariance does not change across time.", meaning: "This is a property of the process. Sample windows provide diagnostics.", keywords: "weak covariance stationarity constant mean variance autocovariance lag" },
    { id: "first-seasonal-difference", title: "First and seasonal differences", tex: tex`\begin{gathered}\Delta y_t=y_t-y_{t-1}\\
        \Delta_m y_t=y_t-y_{t-m}\end{gathered}`, plain: "Compare adjacent observations or repeat phases one season apart.", meaning: "A seasonal lag m uses the defined clock, such as seven calendar days.", keywords: "differencing transformation detrend seasonal lag first difference" },
    { id: "log-change-simple-growth", title: "Log change and simple growth", tex: tex`\begin{gathered}r_t=\log(y_t/y_{t-1})\\
        g_t=\exp(r_t)-1\end{gathered}`, plain: "Compute the log of the positive ratio and convert back to the simple growth rate.", meaning: "Both levels must be strictly positive to use their log difference.", keywords: "log difference simple percentage growth return multiplicative change" },
  ],
};
