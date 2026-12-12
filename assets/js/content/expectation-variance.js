const tex = String.raw;

export const lesson = {
  id: "w06-l02",
  summary: "Compute a distribution’s balance point and spread, then predict how both change when you rescale or shift a payoff.",
  opening: "A payoff loses $20 in three cases out of four and gains $40 otherwise. A colleague calls the average payoff $10, the midpoint of the two outcomes. Where should the average sit when the loss is three times as likely?",
  objectives: [
    "Compute and interpret a probability-weighted mean for a discrete random variable.",
    "Calculate variance and standard deviation and give each quantity the correct units.",
    "Predict the effect of any scale factor and shift on the mean and spread.",
  ],
  sections: [
    { id: "intuition", title: "Find the center and measure the spread", minutes: 6 },
    { id: "explore", title: "Explore payoffs and transformations", minutes: 9 },
    { id: "derivations", title: "Derive the moment rules", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Calculate moments with exact weights", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The mean is a balance point", text: "Imagine each outcome sitting on a number line with a weight equal to its probability. The mean is where the number line balances. Increasing the probability of one outcome pulls the mean towards it. The mean can lie between outcomes even if no single trial can achieve it." },
    { title: "Signed deviations cancel", text: "Adding signed deviations from the mean with their probabilities gives zero. To measure spread, square the deviations before averaging. Variance is that average squared distance. Its square root, standard deviation, measures spread in the original units." },
    { title: "A shift moves every point together", text: "Adding the same amount to every outcome moves the mean by that amount. The distances from the mean stay the same. Multiplication stretches those distances by the absolute scale factor. Multiplication by a negative number also reverses order." },
  ],
  labs: ["explore-expected-payoff", "explore-payoff-transform"],
  derivations: [
    { title: "Build the mean from weighted contributions", steps: [
      { text: "If a finite model uses N equally likely tickets and nₓ tickets give value x, the total value across tickets is the sum of x times nₓ. Dividing by N yields a sum of x times nₓ/N. Replace nₓ/N with the probability pₓ to express the mean of the distribution.", math: tex`\begin{gathered}\frac{\sum_x n_x x}{N}\\ =\sum_x x p_X(x)=\mu\end{gathered}`, plain: "Divide total ticket value by the number of tickets. Equivalently, multiply each value by its probability and add." },
      { text: "Three quarters of the probability lies at −20 and one quarter at 40. The contributions are −15 and 10 dollars. The mean is −5 dollars, which is closer to the more likely loss.", math: tex`\begin{gathered}\mu=(-20)(3/4)+(40)(1/4)\\ =-15+10=-5\end{gathered}`, plain: "The weighted loss and gain contributions add to negative five dollars." },
    ] },
    { title: "Square each deviation before averaging", steps: [
      { text: "For the payoff model, subtract the mean −5 from each possible payoff. The deviations are −15 and 45. The weighted signed deviations cancel. Square the two deviations, then weight them to get variance. Its square root is approximately $25.98.", math: tex`\begin{gathered}\sigma^2=\sum_x (x-\mu)^2 p_X(x)\\ =225(3/4)+2025(1/4)\\ =675\end{gathered}`, plain: "The weighted squared deviations give 675 dollars squared. Standard deviation is its positive square root in dollars." },
      { text: "Expand (X − μ)². In the resulting average, the middle term is −2μ times the mean μ. The constant term is μ² times the sum of probabilities, which is one. Combine the last two terms to get the equivalent variance identity. Computing from centered deviations avoids subtracting two large, nearly equal quantities when values cluster far from zero.", math: tex`\begin{gathered}\operatorname{Var}(X)\\ =E[X^2]-2\mu^2+\mu^2\\ =E[X^2]-\mu^2\end{gathered}`, plain: "Variance equals the mean of the squares minus the square of the mean." },
    ] },
    { title: "Track center and spread after a transformation", steps: [
      { text: "For Y = aX + b, multiply each value by a and add b. In the weighted sum, the a terms give a times the old mean. The b terms give b times the total probability, which is one.", math: tex`E[Y]=aE[X]+b`, plain: "The new mean is the scaled old mean plus the shift." },
      { text: "Subtract the new mean from a transformed value. The two shifts cancel, leaving a times the old deviation. Squaring gives a² times the old squared deviation. Thus the variance is multiplied by a², and the standard deviation by the magnitude of a.", math: tex`\begin{gathered}Y-E[Y]=a(X-E[X])\\ \operatorname{Var}(Y)=a^2\operatorname{Var}(X)\\ \sigma_Y=|a|\sigma_X\end{gathered}`, plain: "A shift cancels from deviations. Scaling multiplies variance by a squared and standard deviation by the absolute scale factor." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Estimate review time per response", scenario: "An audit assigns 0, 2, or 8 additional review minutes to a response with probabilities 0.60, 0.30, and 0.10.", steps: ["The expected extra time is 0 × 0.60 + 2 × 0.30 + 8 × 0.10 = 1.4 minutes.", "The expected squared time is 0 + 4 × 0.30 + 64 × 0.10 = 7.6 minutes squared.", "Variance is 7.6 − 1.4² = 5.64 minutes squared. The standard deviation is about 2.37 minutes."] },
    { domain: "Technology", title: "Separate mean latency from its spread", scenario: "In a two-outcome service model, latency is 60 ms for 75% of requests and 140 ms for the other 25%.", steps: ["The mean is 60 × 0.75 + 140 × 0.25 = 80 ms.", "The gaps from the mean are −20 and 60 ms. Squaring and weighting gives 400 × 0.75 + 3,600 × 0.25 = 1,200 ms².", "A fixed 10 ms transport delay moves the mean to 90 ms. The variance stays 1,200 ms²."] },
    { domain: "Business", title: "Compare offers with the same expected saving", scenario: "One contract saves $20 with certainty. Another saves $0 or $40, each with probability 1/2.", steps: ["The first contract’s mean is $20. The second has mean (0 + 40)/2 = $20.", "The certain saving has zero variance. The other contract deviates by −20 or 20, giving variance 400 dollars squared.", "The second contract’s standard deviation is $20, and its realized saving can differ from the common mean."] },
    { domain: "Finance", title: "Summarize an illustrative payoff distribution", scenario: "In a toy payoff model, a position loses $100 with probability 1/4 and gains $100 with probability 3/4.", steps: ["The expected payoff is −100 × 0.25 + 100 × 0.75 = $50.", "Both squared payoffs are 10,000 dollars squared. Variance is 10,000 − 50² = 7,500 dollars squared.", "Standard deviation is about $86.60. The chance of the negative payoff remains 25%, a separate feature of the distribution."] },
  ],
  python: {
    file: "assets/python/expectation_variance.py",
    description: "Use exact fractions for the mean and centered variance. Convert to a decimal only when taking and printing the square root.",
    output: "Mean = -5 dollars\nVariance = 675 dollars squared\nStandard deviation = 25.98 dollars\nAfter adding 10: mean = 5, variance = 675",
    task: "Replace each payoff X with Y = −2X + 10. Predict the new mean, variance, and standard deviation before running the code.",
    taskAnswer: "The new mean is (−2)(−5) + 10 = 20 dollars. Variance is 4 × 675 = 2,700 dollars squared. Standard deviation doubles to about $51.96.",
  },
  exercises: [
    { id: "weighted-payoff", kind: "number", tolerance: 0, title: "Find the expected payoff", prompt: "A payoff loses $20 with probability 3/4 and gains $40 otherwise. Enter its mean as a signed number in dollars.", answer: -5, distractors: [{ value: 10, feedback: "Ten is the midpoint. The loss has three times the probability of the gain." }, { value: 5, feedback: "The loss contributes −15 dollars and the gain contributes 10 dollars. Keep the sign of the loss." }], hints: ["Multiply each payoff by its own probability.", "Add −20 × 3/4 and 40 × 1/4."], explanation: "The contributions add to −15 + 10 = −5 dollars." },
    { id: "square-deviations", kind: "number", tolerance: 0, title: "Calculate variance by centering", prompt: "X is equally likely to be 0 or 10 minutes. What is its variance, in minutes squared?", answer: 25, distractors: [{ value: 5, feedback: "Five is the distance from the mean. Variance is the average of the squared distances." }, { value: 50, feedback: "That is the mean of X². Subtract the square of the mean or center before squaring." }], hints: ["Find the mean, then subtract it from both values.", "Each deviation has magnitude five, so each squared deviation equals 25."], explanation: "The mean is 5. Both squared deviations equal 25, so their weighted average is 25 minutes squared." },
    { id: "return-to-units", kind: "number", tolerance: 0, title: "Return to the original units", prompt: "A delivery time distribution has variance 144 seconds squared. What is its standard deviation in seconds?", answer: 12, distractors: [{ value: 144, feedback: "That is variance in seconds squared. Take a square root to recover seconds." }, { value: 72, feedback: "Halving does not change squared units to seconds. Use the square root." }], hints: ["Standard deviation is defined as the square root of variance.", "Find the nonnegative number whose square is 144."], explanation: "The square root of 144 seconds squared is 12 seconds." },
    { id: "variance-after-shift", kind: "number", tolerance: 0, title: "Shift the variable without changing spread", prompt: "A variable has mean 8 and variance 25. What is the variance of Y = X + 5?", answer: 25, distractors: [{ value: 30, feedback: "The shift changes the mean by five. The distances from the mean stay the same." }, { value: 13, feedback: "Thirteen is the new mean. The question asks for the variance." }], hints: ["Shift both an outcome and its mean by five.", "Check what happens when you subtract the shifted mean from the shifted outcome."], explanation: "Both the value and the mean move by five, so every centered deviation is unchanged and variance stays 25." },
    { id: "variance-after-scale", kind: "number", tolerance: 0, title: "Scale the squared deviations", prompt: "A variable has variance 4. What is the variance of Y = −3X + 5?", answer: 36, distractors: [{ value: 12, feedback: "Each distance grows by a factor of three. Each squared distance grows by a factor of nine." }, { value: 41, feedback: "The factor of nine is right. The shift of five changes the mean and leaves the variance unchanged." }], hints: ["The shift cancels from each deviation.", "Multiply variance by (−3)²."], explanation: "Scaling by −3 multiplies variance by 9. The shift does not alter it, so 9 × 4 = 36." },
    { id: "equal-means-spread", kind: "choice", title: "Interpret equal means with different spreads", prompt: "Offer A always saves $20. Offer B saves either $0 or $40 with equal probability. What do their moments say?", answer: "same-center", options: [{ id: "same-all", text: "The two offers have the same mean and variance.", feedback: "The means match. Only B has payoffs that vary around the mean." }, { id: "same-center", text: "The means are equal, and offer B has greater variance." }, { id: "higher-mean", text: "Offer B has a higher mean because $40 is possible.", feedback: "The possible zero saving offsets the $40 saving at the same probability." }], hints: ["Compute each offer’s mean first.", "Compare the distances from that common mean."], explanation: "Both have mean $20. Offer A has zero variance and offer B has variance 400 dollars squared." },
  ],
  checklist: [
    { id: "weighted-expectation", text: "I can compute an expectation as a weighted sum and interpret it in the variable’s units." },
    { id: "center-square-average", text: "I can center, square, and average to compute variance." },
    { id: "standard-deviation-units", text: "I can recover a spread in original units from standard deviation." },
    { id: "affine-moments", text: "I can predict how multiplying and shifting a variable affect its mean and variance." },
  ],
  formulas: [
    { id: "discrete-expected-value", title: "Expected value of a discrete variable", tex: tex`E[X]=\sum_x x\,p_X(x)`, plain: "Multiply each value by its probability and sum.", meaning: "The mean is a probability-weighted balance point.", keywords: "expectation mean expected value discrete payoff probability weighted" },
    { id: "centered-variance", title: "Variance and standard deviation", tex: tex`\begin{gathered}\sigma^2=\sum_x (x-\mu)^2p_X(x)\\ \sigma=\sqrt{\sigma^2}\end{gathered}`, plain: "Average the squared distances from the mean, then take a square root for standard deviation.", meaning: "Variance uses squared units. Standard deviation uses the same units as the variable.", keywords: "variance standard deviation spread centered dispersion moments" },
    { id: "variance-second-moment", title: "Second-moment identity for variance", tex: tex`\operatorname{Var}(X)=E[X^2]-E[X]^2`, plain: "Subtract the square of the mean from the mean of the squared values.", meaning: "The identity assumes the second moment is finite.", keywords: "variance identity second moment expectation square" },
    { id: "moments-under-scale-and-shift", title: "Mean and variance after scaling and shifting", tex: tex`\begin{gathered}E[aX+b]=aE[X]+b\\ \operatorname{Var}(aX+b)\\ =a^2\operatorname{Var}(X)\end{gathered}`, plain: "Scale and shift the mean. Multiply the variance by the square of the scale.", meaning: "Adding a constant moves all outcomes together and leaves their spread unchanged.", keywords: "linearity affine transformation scale shift variance expected value" },
  ],
};
