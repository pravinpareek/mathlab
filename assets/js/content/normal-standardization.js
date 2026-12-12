const tex = String.raw;

export const lesson = {
  id: "w06-l05",
  summary: "Convert a raw cutoff to a z-score, read the corresponding normal probability, and check whether a bell curve describes the data.",
  opening: "A score of 130 is 30 points above an average of 100. If the standard deviation is 15, how unusual is that score? If the spread is 25 instead, should the same score be equally unusual?",
  objectives: [
    "Interpret the mean and standard deviation of a normal distribution and read probabilities as areas.",
    "Convert a cutoff to standard normal units and calculate one-sided and two-sided probabilities.",
    "Compare a fitted model with observed shape and tail frequencies.",
  ],
  sections: [
    { id: "intuition", title: "Measure distance in standard deviations", minutes: 6 },
    { id: "explore", title: "Explore tail areas and model fit", minutes: 9 },
    { id: "derivations", title: "Standardize and calculate probabilities", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Calculate normal probabilities in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Read a continuous probability as an area", text: "A normal distribution is a smooth, symmetric bell-shaped model. The mean μ is its center and the standard deviation σ controls its width. In a continuous distribution the curve’s height is a density. A probability is an area over a range. A single exact point has area and probability zero." },
    { title: "Put raw measurements on a common scale", text: "Subtract the mean to measure the signed distance from the center. Divide by the standard deviation to express that distance in standard deviations. So z = 2 means two standard deviations above the mean. The same raw distance gives a smaller z-score when the distribution has more spread." },
    { title: "Fit the shape as well as the center and spread", text: "Any finite sample with positive spread can be standardized. Whether a normal curve provides reasonable probabilities depends on the data’s shape. A long right tail, two clusters, or a hard boundary near the center can make a normal tail probability differ from the observed fraction." },
  ],
  labs: ["explore-normal-tail", "compare-normal-fit"],
  derivations: [
    { title: "Center and scale the original variable", steps: [
      { text: "For a normal X with mean μ and standard deviation σ > 0, define Z as the centered and scaled value. Subtracting μ puts the mean at zero. Multiplying by 1/σ divides its variance by σ², so the new variance and standard deviation are both one. The transformed normal is called the standard normal.", math: tex`\begin{gathered}Z=\frac{X-\mu}{\sigma}\\ E[Z]=0,\quad \operatorname{Var}(Z)=1\end{gathered}`, plain: "Subtract the mean and divide by the standard deviation. A normal variable then has mean zero and variance one." },
      { text: "A 130-point cutoff is 30 points above the mean 100. At σ = 15, that distance is two standard deviations. If σ = 25, it is 1.2 standard deviations even though the raw cutoff did not move.", math: tex`\begin{gathered}z=(130-100)/15=2\\ z=(130-100)/25=1.2\end{gathered}`, plain: "A larger spread pushes the same cutoff closer to the center when measured in standard deviations." },
    ] },
    { title: "Carry the event through the transformation", steps: [
      { text: "Subtract μ and divide by the positive σ on both sides of X ≤ x. This preserves the inequality. Define Φ(z) as the area to the left of z under the standard normal curve. The left-side probability at the raw cutoff x equals that standard-normal area.", math: tex`\begin{gathered}P(X\le x)=P\left(Z\le\frac{x-\mu}{\sigma}\right)\\ =\Phi\left(\frac{x-\mu}{\sigma}\right)\end{gathered}`, plain: "For a probability below a cutoff, standardize it and read the standard normal cumulative area." },
      { text: "For the opposite side, subtract the cumulative area from one. At a cutoff of two standard deviations above the mean, the standard normal left area is about 0.97725. Its complement is about 0.02275.", math: tex`\begin{gathered}P(Z>2)=1-\Phi(2)\\ \approx1-0.97725=0.02275\end{gathered}`, plain: "The right tail above z equals one minus the cumulative area at z." },
    ] },
    { title: "Use symmetry and check the fitted tail", steps: [
      { text: "The normal curve is symmetric about zero in standard units. The left tail below −2 has the same area as the right tail above 2. The region between −2 and 2 excludes both of these disjoint tails.", math: tex`\begin{gathered}P(-2\le Z\le2)\\ =1-2P(Z>2)\\ \approx1-2(0.02275)=0.95450\end{gathered}`, plain: "Subtract both symmetric tails to find the probability within two standard deviations." },
      { text: "Use a common cutoff to compare observed and fitted tails. Suppose 6 of 100 sample measurements exceed a cutoff where the fitted normal assigns 2.28%. The observed fraction is 6%, giving an observed-minus-fitted gap of 3.72 percentage points. Check the distribution shape and sampling variability before relying on that model in the tail.", math: tex`\begin{gathered}6/100=0.06\\ 0.0600-0.0228=0.0372\end{gathered}`, plain: "The observed proportion exceeds the modeled one by 3.72 percentage points." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Check the high-score tail of an evaluation", scenario: "A toy evaluator produces scores centered at 70 with standard deviation 5. A normal fit predicts how often a score exceeds 80.", steps: ["The cutoff is (80 − 70)/5 = 2 standard deviations above the mean.", "A standard normal puts about 2.28% above z = 2.", "If an evaluation dataset shows a materially different fraction, inspect the distribution and the sample size before using the fitted percentile."] },
    { domain: "Technology", title: "Estimate the share exceeding a latency target", scenario: "A controlled service test is modeled as normal with mean 100 ms and standard deviation 10 ms. The target is 120 ms.", steps: ["Standardize the target: (120 − 100)/10 = 2.", "The modeled share exceeding the target is one minus Φ(2), about 2.28%.", "If real latency data show a long right tail or multiple modes, compare actual exceedances with that estimate."] },
    { domain: "Business", title: "Size a symmetric forecast-error band", scenario: "A planning model assumes normally distributed forecast errors with zero mean and standard deviation 20 units. The team wants the share of forecasts within 20 units of actual demand.", steps: ["The lower and upper cutoffs correspond to z = −1 and z = 1.", "Each excluded tail is about 15.87%.", "The probability inside the band is about 68.27%. This probability is a property of the stated model."] },
    { domain: "Finance", title: "Read a scenario-model downside threshold", scenario: "An illustrative return model has normal mean 0% and standard deviation 2 percentage points. The cutoff is a return of −3%.", steps: ["Standardize using the same units in the numerator and denominator: z = (−3 − 0)/2 = −1.5.", "The left-tail area Φ(−1.5) is about 6.68%.", "If observed returns give substantially more mass to both extremes, the normal approximation may understate tail risk."] },
  ],
  python: {
    file: "assets/python/normal_standardization.py",
    description: "Use Python’s standard-library complementary error function to evaluate both normal tails, then calculate the area between two z-scores.",
    output: "z(130) = 2.00\nP(X > 130) = 0.022750\nP(85 <= X <= 115) = 0.682689",
    task: "Use a mean of 120 and standard deviation of 20. Compute the chance of exceeding 150 and compare it with the chance of being below 90.",
    taskAnswer: "The z-scores are 1.5 and −1.5. The right tail above 150 and left tail below 90 are equal by symmetry, each about 6.68%.",
  },
  exercises: [
    { id: "standardize-below-mean", kind: "number", tolerance: 0, title: "Read a signed distance", prompt: "A score distribution has mean 100 and standard deviation 15. What is the z-score for a value of 85?", answer: -1, distractors: [{ value: 1, feedback: "The distance has magnitude one standard deviation. Because 85 is below the mean, its z-score is negative." }, { value: -15, feedback: "That is the raw distance in score units. Divide by the standard deviation to express it in standard units." }], hints: ["Subtract the mean first.", "Divide the resulting −15 by 15."], explanation: "The standard score is (85 − 100)/15 = −1." },
    { id: "normal-right-tail", kind: "number", unit: "percent", tolerance: 0.005, title: "Compute a right-tail area", prompt: "A normal model has mean 100 and standard deviation 15. What percent of values are above 130? Use Φ(2) ≈ 0.97724987 and give two decimal places.", answer: 2.2750131948, distractors: [{ value: 97.7249868052, feedback: "That is the area to the left. Subtract it from 100% for above the cutoff." }, { value: 4.5500263896, feedback: "That is the combined area of both symmetric tails at ±2. Only the right tail is requested." }], hints: ["The cutoff 130 has z-score 2.", "Use 1 − Φ(2) and convert to percent."], explanation: "The right-tail area is about 0.0227501, which is about 2.28% to two decimal places." },
    { id: "normal-between", kind: "number", unit: "percent", tolerance: 0.005, title: "Find a central probability", prompt: "For a normal model with mean 100 and standard deviation 15, what percent of values lie between 85 and 115? Use Φ(1) ≈ 0.841345 and give two decimal places.", answer: 68.2689492137, distractors: [{ value: 84.1345, feedback: "That gives all values at or below the upper cutoff. Subtract the left-tail area below the lower cutoff." }, { value: 31.73105, feedback: "That is the combined area outside the interval. Subtract it from 100%." }], hints: ["The standardized interval is from −1 to 1.", "Use Φ(1) − Φ(−1), where Φ(−1) = 1 − Φ(1)."], explanation: "The area is about 0.841345 − 0.158655 = 0.682690, or 68.27%." },
    { id: "recover-raw-cutoff", kind: "number", tolerance: 0, title: "Return to the original units", prompt: "A normal scale has mean 50 and standard deviation 8. What raw value has z-score 1.5?", answer: 62, distractors: [{ value: 12, feedback: "That is the distance above the mean. Add 50 to get the raw value." }, { value: 51.5, feedback: "The z-score is measured in standard deviations. Multiply by eight before adding the mean." }], hints: ["Solve z = (x − mean)/standard deviation for x.", "Add 1.5 × 8 to the mean."], explanation: "The raw cutoff is 50 + 1.5 × 8 = 62." },
    { id: "density-is-area", kind: "choice", title: "Distinguish density from point probability", prompt: "A continuously modeled measurement is normal. What is the probability that the exact, unrounded measurement equals its mean?", answer: "zero", options: [{ id: "peak", text: "It equals the height of the curve at the mean.", feedback: "Curve height is density. Use area over an interval to obtain a probability." }, { id: "half", text: "It is 50%, because the curve is symmetric.", feedback: "Half the area lies on either side of the mean. A single point contributes zero area." }, { id: "zero", text: "It is zero, because the area at a single point is zero." }], hints: ["Probability on the curve is area rather than height.", "A single point has no width."], explanation: "A continuous model gives probability only through area over a range. The area at exactly the mean is zero." },
    { id: "normal-fit-shape", kind: "choice", title: "Check the model where the decision depends on it", prompt: "A normal fit matches the mean and standard deviation of measurements that show two distinct clusters. What can you conclude about its tail probability?", answer: "check-tail", options: [{ id: "matched", text: "Matching the mean and standard deviation guarantees a matching tail.", feedback: "Those two summaries constrain center and spread. They do not determine the shape of arbitrary data." }, { id: "check-tail", text: "Compare the raw tail frequencies and the fitted tail before relying on the model." }, { id: "fix-z", text: "Converting the data to z-scores removes the two clusters.", feedback: "Centering and scaling preserve the relative shape of the data." }], hints: ["Imagine shifting and stretching a plot with two peaks.", "Check whether those operations remove the two peaks or only move their positions."], explanation: "Standardization changes location and scale. A data set with two clusters can remain visibly different from a single normal curve." },
  ],
  checklist: [
    { id: "density-area", text: "I can distinguish curve height from probability area." },
    { id: "standardize-cutoff", text: "I can move between raw values and z-scores using the mean and standard deviation." },
    { id: "normal-one-two-tails", text: "I can compute normal left tails, right tails, and central intervals using the CDF." },
    { id: "check-normal-shape", text: "I can compare observed shape and tail frequencies with a fitted normal model." },
  ],
  formulas: [
    { id: "normal-z-score", title: "Standardization with a z-score", tex: tex`z=\frac{x-\mu}{\sigma}`, plain: "Subtract the mean and divide by the positive standard deviation.", meaning: "The result is a signed distance in units of standard deviation.", keywords: "normal z score standardization mean sigma scaling" },
    { id: "normal-right-and-left-tail", title: "Normal left and right tails", tex: tex`\begin{gathered}P(X\le x)=\Phi(z)\\ P(X>x)=1-\Phi(z)\end{gathered}`, plain: "Read the standard normal CDF for the left tail and take its complement for the right tail.", meaning: "Compute the z-score for the original cutoff first.", keywords: "normal Gaussian CDF Phi right tail left tail area" },
    { id: "normal-interval-probability", title: "Normal interval probability", tex: tex`P(a\le Z\le b)=\Phi(b)-\Phi(a)`, plain: "Subtract the cumulative area at the lower standardized cutoff from the cumulative area at the upper cutoff.", meaning: "Standardize both raw cutoffs before using this formula. Endpoints have zero probability under the continuous model.", keywords: "normal Gaussian central interval two tails CDF area coverage" },
  ],
};
