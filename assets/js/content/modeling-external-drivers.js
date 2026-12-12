const tex = String.raw;

export const lesson = {
  id: "w18-l05",
  summary: "Audit which external features are available at the origin, combine them with lagged outcomes, and evaluate forecasts with realistic driver uncertainty.",
  opening: "Weather could improve a demand forecast. Tomorrow’s measured temperature is not available today. How can you test whether the weather forecast you actually receive improves a prediction of tomorrow’s demand?",
  objectives: [
    "Distinguish known schedules, lagged observations, forecast vintages, and realized future values.",
    "Compute a conditional autoregressive forecast along a specified driver path.",
    "Evaluate an external-driver model against a baseline on the same origins using available inputs.",
  ],
  sections: [
    { id: "intuition", title: "Decide what can be known in advance", minutes: 6 },
    { id: "explore", title: "Replay driver forecasts and compare scenarios", minutes: 9 },
    { id: "derivations", title: "Derive the driver contribution and its error", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Audit driver versions and paths in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A driver has an availability time as well as a target time", text: "Holiday flags may be known well in advance. A weather forecast is available only after it is issued. The corresponding measured weather becomes available later. On a historical replay, use the published version that was available at that forecast origin." },
    { title: "A driver can work through an immediate and a lagged effect", text: "An external driver can change the forecast at a target date. If demand also responds to its own recent levels, some of that predicted change carries forward. The fitted relationship describes a prediction model. It does not establish that intervening on the driver would produce the same change." },
    { title: "Forecasting the driver adds another source of error", text: "A model can look accurate when it uses realized temperatures and perform poorly when it uses actual weather forecasts. Test realistic issued inputs at the horizons that matter. If the driver is uncertain, use conditional scenarios or model its uncertainty explicitly." },
  ],
  labs: ["audit-driver-vintages", "compare-driver-scenarios"],
  derivations: [
    { title: "Select the latest eligible driver version", steps: [
      { text: "For a target day u, let each driver estimate have a release time v. At forecast origin t, keep versions with v ≤ t and choose the latest. In the first lab, target day five has driver estimates on days three and four. The measured value comes on day six. At origin three, only the estimate from day three is available.", math: tex`\begin{gathered}v^*=\max\{v:v\le t\}\\
        x_{u\mid t}=x_u^{(v^*)}\end{gathered}`, plain: "Replay the latest version that was already available. If there is no eligible version, record the missing input or apply a declared fallback." },
      { text: "A completely known calendar flag can be used for a future date because its value is already available. A recorded value from a past date can still be delayed. During replay, rebuild any estimated inputs and learned preprocessing inside the same information cutoff. Training that substitutes realized values for inputs that will be forecast can misrepresent deployment performance.", math: tex`\text{release time of input}\le t`, plain: "Test the input's availability rather than relying only on the event date." },
    ] },
    { title: "Propagate a conditional driver scenario", steps: [
      { text: "Use an AR(1) around reference level μ and add β times the driver deviation from its reference. At the first horizon the lag input is the current known outcome. At later horizons the lag input is the previous prediction from the same forecast origin. The scenario supplies a driver value for each future step.", math: tex`\begin{gathered}\hat y_{t+j\mid t}=\mu+\phi d_{j-1}
        +\beta x_{t+j\mid t}\\
        d_{j-1}=\hat y_{t+j-1\mid t}-\mu\end{gathered}`, plain: "Add the baseline level, the retained previous deviation, and the contribution from the assumed driver." },
      { text: "With reference and start both 40, φ = 0.5 and β = 2, set the next driver values to 3, 0, 0. The direct driver effect after the first horizon is zero. The lag term carries half the remaining effect forward each step, giving predictions 46, 43, and 41.5.", math: tex`\begin{gathered}d_1=2(3)=6\\
        d_2=0.5(6)=3\\
        d_3=0.5(3)=1.5\end{gathered}`, plain: "A temporary driver change can keep affecting forecasts after the driver itself returns to neutral." },
    ] },
    { title: "Measure the price of using a driver forecast", steps: [
      { text: "For one step ahead with the current outcome known, compare the forecast with the outcome equation using coefficient β and additive innovation ε. The error includes β times the difference between actual and forecast driver, plus the target innovation. The sign and size of β determine how the driver misprediction propagates.", math: tex`\begin{gathered}e_{t,1}=\beta(x_{t+1}-x_{t+1\mid t})\\
        {}+\varepsilon_{t+1}\end{gathered}`, plain: "The target error combines a driver-forecast miss with the residual innovation when the model coefficients are correct." },
      { text: "Compare available-driver and baseline forecasts using the same origins, horizons, and observed targets. In the lab the latest issued driver improves MAE at horizon one. The earlier driver estimate worsens MAE at horizon two. Scores computed with realized inputs describe a retrospective diagnostic. They cannot replace the model's deployable score.", math: tex`\begin{gathered}\mathrm{MAE}_{1}\approx 0.8333\\
        \mathrm{MAE}_{2}\approx 4.1667\end{gathered}`, plain: "Driver forecasts at different horizons can have different quality. Judge prospective improvement with inputs available at issue time." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Store the issue time for weather features", scenario: "The model forecasts a Friday workload at the end of Wednesday. Weather estimates are issued on Wednesday and Thursday, and the actual arrives Friday evening.", steps: ["Use the Wednesday release when building a Wednesday-origin feature.", "Keep the Thursday revision for forecasts issued after it arrives.", "Compare against a model using only prior workloads on the same target days."] },
    { domain: "Technology", title: "Calculate a capacity scenario after a planned change", scenario: "A system starts at reference level 40. Use φ = 0.5 and β = 2. A planned driver increase is 3 units for two periods.", steps: ["The first departure is 2 × 3 = 6, predicting 46.", "At the second period, half of the earlier six remains and another six enters.", "The second forecast is 40 + 3 + 6 = 49, conditional on the plan being delivered."] },
    { domain: "Business", title: "Use a schedule without using its outcome", scenario: "A promotion is scheduled for next Tuesday. At Friday’s origin a planner forecasts next Tuesday's sales.", steps: ["The planned promotion flag is available as of Friday.", "Actual promotion redemptions are only known after the promotion runs.", "If the campaign is later revised, retain the original schedule version for the Friday replay."] },
    { domain: "Finance", title: "Propagate an external scenario miss", scenario: "A hypothetical balance forecast uses driver coefficient −2. The realized driver is three units above the assumed value and the target innovation is zero.", steps: ["The driver error is actual minus assumed, or +3.", "Its contribution to the target error is −2 × 3 = −6.", "Under this model the actual balance finishes six units below the conditional prediction."] },
  ],
  python: {
    file: "assets/python/external_drivers.py",
    description: "Select a driver available at each cutoff and compute paths conditional on a temporary or sustained change.",
    output: "Origin 2, target 5: driver None, forecast None\nOrigin 3, target 5: driver (3, 11), forecast 62\nOrigin 4, target 5: driver (4, 13), forecast 66\nPulse: 46, 43, 41.5\nSustained: 46, 49, 50.5",
    task: "Set the scenario retention coefficient to zero. Compare the pulse and sustained forecasts.",
    taskAnswer: "The pulse path is 46, 40, 40. The sustained path is 46, 46, 46. With zero lag coefficient, earlier driver effects do not carry forward.",
  },
  exercises: [
    { id: "driver-version-choice", kind: "choice", title: "Select the version known at the origin", prompt: "Target day ten has driver forecasts issued on day seven and day nine. The driver is measured and released on day eleven. Which value may be used at origin day eight?", answer: "seven", options: [{ id: "seven", text: "The estimate issued on day seven." }, { id: "nine", text: "The revision issued on day nine.", feedback: "The revision appears after the forecast origin." }, { id: "eleven", text: "The measurement released on day eleven.", feedback: "A measured future value cannot be used at the day-eight origin." }], hints: ["Check publication time against the origin.", "Keep the latest version no later than day eight."], explanation: "Only the day-seven version among these inputs is known at the origin." },
    { id: "driver-next-forecast", kind: "number", unit: "number", tolerance: 0, title: "Combine a lag and external driver", prompt: "The reference level is 40, latest level is 46, φ = 0.5, β = 2, and the issued next-period driver deviation is 3. What is the next forecast?", answer: 49, distractors: [{ value: 46, feedback: "That includes the direct driver effect but omits the retained gap of three." }, { value: 43, feedback: "That includes the retained gap but omits the six units from the driver." }], hints: ["Half the previous gap of six remains.", "Add 40, the retained three, and the driver effect of six."], explanation: "The forecast is 40 + 0.5(46 − 40) + 2(3) = 49." },
    { id: "driver-scenario-lag", kind: "number", unit: "number", tolerance: 0, title: "Track the effect past the driver change", prompt: "The model starts at reference level 40 with φ = 0.5 and β = 2. Drivers at the next two horizons are 3 and then 0. What is the horizon-two forecast?", answer: 43, distractors: [{ value: 40, feedback: "The direct driver effect disappears in period two, but the lag term keeps part of the period-one increase." }, { value: 46, feedback: "46 is the immediate response. The six-unit gap is halved on the second step." }], hints: ["The first-period forecast is 46.", "Start from reference 40 and keep half of the first-period deviation."], explanation: "The horizon-two forecast is 40 + 0.5(46 − 40) + 2(0) = 43." },
    { id: "driver-forecast-error", kind: "number", unit: "number", tolerance: 0, title: "Propagate a miss in the driver forecast", prompt: "The realized driver is 4 and the assumed driver is 3. The driver coefficient is −2 and all other error contributions are zero. What is actual target minus its forecast?", answer: -2, distractors: [{ value: 2, feedback: "Use the signed coefficient of −2." }, { value: 1, feedback: "One is the driver miss. Multiply it by the coefficient to get the target miss." }], hints: ["The driver error is 4 − 3.", "Multiply by −2."], explanation: "The forecast error from the driver is −2 × 1 = −2." },
    { id: "driver-valid-evaluation", kind: "choice", title: "Evaluate the deployable model", prompt: "Which inputs are appropriate when replaying how a weather-based demand forecaster would have performed?", answer: "issued", options: [{ id: "issued", text: "The weather forecast for the target date that was available at each origin." }, { id: "actual", text: "The measured weather for the target day in every replay.", feedback: "That feature is unavailable at the origin. It gives a hindsight score." }, { id: "best", text: "Whichever forecast release happens to match the later weather most closely.", feedback: "Choosing release versions by looking at the realized outcome uses future information." }], hints: ["The replay should mimic the data pipeline at the origin.", "Freeze the driver version before measuring the forecast error."], explanation: "Historical weather estimates must be selected as of each origin, before the target is known." },
    { id: "driver-scenario-interpretation", kind: "choice", title: "Interpret a conditional forecast", prompt: "A forecast assumes a promotion runs as planned, but its execution is uncertain. What does the forecast represent?", answer: "conditional", options: [{ id: "conditional", text: "A prediction conditional on the specified promotion path." }, { id: "guaranteed", text: "A guarantee of the observed outcome because the schedule was known.", feedback: "Future execution and residual demand shocks can both differ from the assumptions." }, { id: "causal", text: "A proof that changing the promotion will cause the fitted effect.", feedback: "A predictive coefficient need not identify the effect of an intervention." }], hints: ["Identify what the scenario fixes.", "Separate the forecast given a scenario from the chance that scenario occurs."], explanation: "The forecast assumes one driver path. Other paths can be evaluated separately." },
  ],
  checklist: [
    { id: "audit-driver-vintage", text: "I can select external driver inputs using the correct origin and release time." },
    { id: "propagate-driver-scenario", text: "I can compute an AR forecast with immediate and retained driver contributions." },
    { id: "diagnose-driver-error", text: "I can explain how an error in an issued input affects the target prediction." },
    { id: "evaluate-external-model", text: "I can compare a deployable driver model with a baseline using matched targets." },
  ],
  formulas: [
    { id: "external-driver-vintage", title: "As-of external driver version", tex: tex`\begin{gathered}v^*=\max\{v:v\le t\}\\x_{u\mid t}=x_u^{(v^*)}\end{gathered}`, plain: "Use the latest issue for the target that was available by the forecast origin.", meaning: "Take the maximum over issue times for the target date u. Define a fallback or report missing coverage when there is no eligible issue.", keywords: "external driver release weather forecast vintage as-of future regressor leakage" },
    { id: "arx-conditional-forecast", title: "Autoregression with an external driver", tex: tex`\begin{gathered}\hat y_{t+j\mid t}=\mu+\phi d_{j-1}\\{}+\beta x_{t+j\mid t}\\
        d_{j-1}=\hat y_{t+j-1\mid t}-\mu\end{gathered}`, plain: "Add the baseline, the retained departure from it, and the specified driver effect.", meaning: "Use the observed starting level and a driver value available or specified at the origin for each future step.", keywords: "ARX conditional scenario dynamic regression external exogenous driver lag forecast" },
    { id: "external-driver-forecast-error", title: "Forecast error from a driver miss", tex: tex`\begin{gathered}e_{t,1}=\beta(x_{t+1}-x_{t+1\mid t})\\{}+\varepsilon_{t+1}\end{gathered}`, plain: "Scale the driver miss by its coefficient and add the target innovation.", meaning: "This one-step decomposition assumes the coefficients are correct and the current outcome is known.", keywords: "driver uncertainty forecast error propagation exogenous regression innovation contribution" },
  ],
};
