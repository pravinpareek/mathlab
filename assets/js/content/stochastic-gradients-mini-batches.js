const tex = String.raw;

export const lesson = {
  id: "w15-l03",
  summary: "Compare full and sampled gradients, derive the noise of a mini-batch, and count the work behind each update.",
  opening: "A million-example dataset gives a precise gradient if you process all million records. A quick estimate from a small batch may point in a slightly different direction each time. What do you gain as more records go into each update?",
  objectives: [
    "Compute a full gradient and a mini-batch estimate for a mean objective.",
    "Derive the expected gradient and variance under independent uniform draws.",
    "Compare batch sizes using both update count and record evaluations.",
  ],
  sections: [
    { id: "intuition", title: "Estimate a gradient from data", minutes: 6 },
    { id: "explore", title: "Measure gradient noise and work", minutes: 9 },
    { id: "derivations", title: "Derive the mean and variance", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Enumerate and sample batches in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A full gradient averages individual slopes", text: "When training loss is the mean of per-record losses, its gradient is the mean of the per-record gradients. A mini-batch averages only the records selected for that update. A one-record batch is the simplest stochastic gradient." },
    { title: "An unbiased direction still varies from batch to batch", text: "At a fixed parameter, every record has the same chance of being drawn in this lesson. The average over repeated batches agrees with the full gradient. An individual batch can give a different magnitude, the opposite sign, or a zero gradient." },
    { title: "A larger batch changes two budgets", text: "An average of more independent draws has less noise per update and requires more record evaluations. Track both quantities. In a real system, vectorization and parallelism also affect how much time a batch takes." },
  ],
  labs: ["inspect-gradient-distribution", "compare-sampled-updates"],
  derivations: [
    { title: "Differentiate the mean loss", steps: [
      { text: "Use a scalar prediction w for all n targets. The loss on record i is half its squared error. Its derivative is w − yᵢ, and differentiating the mean gives the average of those derivatives. The lab's four targets have mean zero.", math: tex`\begin{gathered}\ell_i(w)=\tfrac12(w-y_i)^2\\ F(w)=n^{-1}\sum_i\ell_i(w)\\g(w)=w-\bar y\end{gathered}`, plain: "On the mean half-squared loss, the full gradient is prediction minus mean target." },
    ] },
    { title: "Take an average over random draws", steps: [
      { text: "Fix w. Draw b indices independently and uniformly with replacement, and average their derivatives. Each draw has expectation g(w). Adding the expectations and dividing by b leaves exactly g(w). When drawing a fresh batch during training, this equality applies conditional on the current parameter.", math: tex`\begin{gathered}\hat g=\frac1b\sum_{j=1}^{b}G_j\\ \mathbb E[\hat g\mid w]=g(w)\end{gathered}`, plain: "The batch gradient is unbiased under uniform sampling at the current parameter." },
      { text: "At that fixed w, let σ² be the population variance of the individual gradients. Independence makes the covariance terms between draws zero. The variance of the sum is bσ², then dividing the sum by b divides the variance by b². The standard deviation shrinks with the square root of b.", math: tex`\begin{gathered}\operatorname{Var}(\hat g\mid w)=\sigma^2/b\\ \operatorname{SD}(\hat g\mid w)=\sigma/\sqrt b\end{gathered}`, plain: "Independent mini-batches have one over batch size times the individual gradient variance." },
    ] },
    { title: "Separate random batches from the full dataset", steps: [
      { text: "Here gradients differ from targets by a shift and a sign, so their population variance is (9 + 1 + 1 + 9)/4 = 5. Four draws with replacement have variance 5/4. Processing every record exactly once gives a deterministic gradient and zero sampling variance. Sampling without replacement introduces dependence, so the previous variance derivation needs a correction.", math: tex`\begin{gathered}\operatorname{Var}(\hat g\mid w,\ b=4)=5/4\\ \operatorname{Var}(g(w)\mid w)=0\end{gathered}`, plain: "With replacement, a batch as large as the dataset can still repeat and omit records." },
      { text: "For this quadratic and 0 < η < 2, the mean next iterate conditional on the current parameter is closer to the optimum whenever the current parameter is away from it. At the full-gradient minimizer, an individual batch can still move the iterate. A fixed step size can therefore leave stochastic fluctuations, as in the trace lab.", math: tex`\begin{gathered}w_{t+1}=w_t-\eta\hat g_t\\
        \mathbb E[w_{t+1}\mid w_t]\\=(1-\eta)w_t+\eta\bar y\end{gathered}`, plain: "The expected update uses the full gradient, even though an individual update can differ." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Average gradients in a prediction model", scenario: "Targets are 1, 5, and 9. Start with prediction 4 and draw targets 1 and 9.", steps: ["The full gradient is 4 − 5 = −1.", "The batch gradient is (3 − 5)/2 = −1 for this draw.", "A batch with two copies of 1 would give +3 and send the update in the opposite direction."] },
    { domain: "Technology", title: "Count record evaluations", scenario: "A training job has 8,000 gradient evaluations available.", steps: ["At batch size 20 the budget fits 400 updates.", "At batch size 80 it fits 100 updates.", "The larger batch has one quarter of the gradient variance at the same parameter under independent draws. Timing still depends on the hardware."] },
    { domain: "Business", title: "Notice the effect of uneven sampling", scenario: "For a toy forecast model, two equally weighted regions have mean gradients 0 and 4.", steps: ["The intended full gradient is (0 + 4)/2 = 2.", "Sampling from the second region with probability 0.75 produces expected gradient 3 when each draw is weighted equally.", "The selection rule changes the expectation. Increasing the batch size alone leaves that expectation at 3."] },
    { domain: "Finance", title: "Set a noise target in a stress simulation", scenario: "Independent, uniformly sampled scenarios give per-scenario gradient variance 36 for an illustrative penalty.", steps: ["At batch size 9 the variance is 36/9 = 4, giving standard deviation 2.", "At batch size 36 the variance is 1 and standard deviation is 1.", "Halving the standard deviation costs four times as many draws per update."] },
  ],
  python: {
    file: "assets/python/stochastic_gradients.py",
    description: "Enumerate all ordered batches to verify the gradient moments exactly for small sizes. Simulate two batch sizes and compare with full-gradient descent.",
    output: "Size 1: mean gradient 1, variance 5\nSize 2: mean gradient 1, variance 2.5\nSize 4: mean gradient 1, variance 1.25\nSize 1 after four updates: -0.621094\nSize 4 after four updates: 0.013672\nFull dataset after four updates: 0.632812",
    task: "Change the prediction from 1 to −2 in the enumeration. Predict the displayed mean and variance for each size.",
    taskAnswer: "The three mean gradients become −2. The variances stay 5, 2.5, and 1.25 because shifting a distribution preserves its variance.",
  },
  exercises: [
    { id: "batch-gradient-value", kind: "number", unit: "number", tolerance: 0, title: "Average the batch derivatives", prompt: "The prediction is 1. Two draws give targets −3 and 1. What is the mean gradient of half squared error?", answer: 2, distractors: [{ value: 4, feedback: "The sum of gradients is four. Divide by the two draws." }, { value: -2, feedback: "Differentiate with respect to the prediction, giving prediction minus target." }], hints: ["Each derivative is 1 minus its target.", "Average the derivatives 4 and 0."], explanation: "The batch gradient is (4 + 0)/2 = 2." },
    { id: "batch-variance", kind: "number", unit: "number", tolerance: 0, title: "Find batch variance", prompt: "Individual gradient variance at the current weight is 5. Find gradient variance for four independent draws.", answer: 1.25, distractors: [{ value: 0, feedback: "The question uses independent draws. The same record may appear more than once." }, { value: 2.5, feedback: "Divide the variance by four. The square-root rule applies to standard deviation." }], hints: ["The independent draws have zero covariance.", "Divide the individual variance by the batch size."], explanation: "The average has variance 4(5)/4² = 1.25." },
    { id: "batch-full-difference", kind: "choice", title: "Distinguish a full pass from repeated draws", prompt: "The four individual gradients differ. What happens when you draw four times independently and uniformly with replacement instead of processing every record once?", answer: "variable", options: [{ id: "variable", text: "The expected gradient is the same, and the sampled estimate can vary." }, { id: "exact", text: "The result equals the full gradient in every batch.", feedback: "Drawing with replacement can repeat one record and omit others." }, { id: "biased", text: "Repetition makes the estimate biased even with uniform draws.", feedback: "Each uniform draw has the right expected value. Averaging those expectations preserves it." }], hints: ["One record can be drawn several times.", "Check the average over all batches separately from a single draw."], explanation: "Uniform draws preserve the mean. Variation across batches stays positive when individual gradients differ." },
    { id: "batch-evaluation-budget", kind: "number", unit: "number", tolerance: 0, title: "Spend a fixed evaluation budget", prompt: "There are 9,600 evaluations budgeted and each update draws 32 records. How many full updates fit?", answer: 300, distractors: [{ value: 32, feedback: "32 is the number of draws in each update. Use the full budget to find how many updates fit." }, { value: 9600, feedback: "That counts records. Divide by 32 to count updates." }], hints: ["Each update costs 32 evaluations.", "Divide 9,600 by 32."], explanation: "300 × 32 = 9,600 evaluations." },
    { id: "batch-optimum-noise", kind: "choice", title: "Predict behavior at the optimum", prompt: "At the full-gradient minimizer, individual gradients still differ. What can a positive fixed step do when driven by one fresh uniform draw?", answer: "move", options: [{ id: "move", text: "It can move away from the optimum despite a zero expected update." }, { id: "stay", text: "It must stay at the optimum every time.", feedback: "The full gradient vanishes there. Individual gradients can still be nonzero." }, { id: "bias", text: "Its expected update must be nonzero.", feedback: "The uniform gradient estimate is unbiased and the full gradient is zero." }], hints: ["The mean of the individual gradients is zero.", "An individual nonzero gradient gives a nonzero move."], explanation: "At the minimizer the expected update is zero, and the random updates can move in either direction." },
    { id: "batch-standard-deviation", kind: "choice", title: "Halve the gradient noise scale", prompt: "How should you change the batch size to halve standard deviation under independent draws at fixed parameters?", answer: "quadruple", options: [{ id: "quadruple", text: "Multiply it by four." }, { id: "double", text: "Multiply it by two.", feedback: "Doubling the size halves the variance. Standard deviation falls by a factor of √2." }, { id: "half", text: "Divide it by two.", feedback: "Fewer draws make the sample mean more variable." }], hints: ["Standard deviation is the square root of variance.", "To halve standard deviation, divide variance by four."], explanation: "Since standard deviation scales as 1/√b, four times the batch size halves it." },
  ],
  checklist: [
    { id: "compute-mean-batch-gradient", text: "I can compute gradients using a full dataset or a mini-batch." },
    { id: "derive-unbiased-batch-gradient", text: "I can derive the expected gradient for independent uniform sampling." },
    { id: "scale-batch-gradient-noise", text: "I can compute how batch size changes variance and standard deviation." },
    { id: "count-batch-evaluations", text: "I can compare outcomes against record evaluations as well as update counts." },
  ],
  formulas: [
    { id: "mean-mini-batch-gradient", title: "Mini-batch gradient estimate", tex: tex`\hat g_t=b^{-1}\sum_{j=1}^{b}\nabla\ell_{I_j}(w_t)`, plain: "Average the gradients of the selected training records.", meaning: "Sampling uniformly gives the full-data mean in expectation. Here each batch is drawn afresh with replacement.", keywords: "mini batch minibatch stochastic gradient SGD unbiased gradient estimate" },
    { id: "variance-mini-batch-gradient", title: "Mini-batch gradient variance", tex: tex`\begin{gathered}\operatorname{Var}(\hat g\mid w)=\sigma^2/b\\\operatorname{SD}(\hat g\mid w)=\sigma/\sqrt b\end{gathered}`, plain: "For scalar gradients, independent averaging divides variance by the batch size.", meaning: "Hold the parameter fixed and use independent uniform draws with replacement.", keywords: "variance noise standard deviation batch size stochastic gradient independence" },
    { id: "mini-batch-computation", title: "Mini-batch evaluation count", tex: tex`\text{evaluations}=bT`, plain: "Multiply batch size by the number of updates.", meaning: "Counts per-record gradient evaluations when each update processes b records. Wall-clock cost also depends on implementation.", keywords: "work budget evaluations updates batches computation training cost" },
  ],
};
