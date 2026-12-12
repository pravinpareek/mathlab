const tex = String.raw;

export const lesson = {
  id: "w22-l02",
  summary: "Separate source uncertainty from the penalty for a mismatched probability model. Compare the two directions of KL divergence and handle missing support.",
  opening: "A monitoring service sees one event type three times in four, but its model treats two outcomes as equally likely. What extra average log loss comes from that mismatch?",
  objectives: [
    "Compute entropy, cross-entropy, and KL divergence in a common unit.",
    "Explain the direction of the expectation and the effect of zero model mass.",
    "Derive why cross-entropy is minimized at the source distribution.",
  ],
  sections: [
    { id: "intuition", title: "Price a model's uncertainty about real outcomes", minutes: 6 },
    { id: "explore", title: "Move source and model probabilities", minutes: 9 },
    { id: "derivations", title: "Derive and interpret the excess coding cost", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Check coding costs in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The source produces outcomes while the model prices them", text: "Think of assigning a code length to each possible outcome. An outcome the model expects can be assigned a short ideal length. In cross-entropy, lengths come from the model Q and their frequencies come from the source P." },
    { title: "Mismatch adds to irreducible source uncertainty", text: "Coding with P sets an entropy baseline. Using Q adds KL divergence, the expected excess ideal length. Base-two logarithms give bits. Natural logarithms give nats, as in the earlier log-loss lesson. Ideal lengths can be fractional and describe an average reference cost, while physical binary codewords have integer lengths." },
    { title: "Changing direction changes the cases you pay for", text: "KL from P to Q averages costs over outcomes produced by P. If Q assigns zero probability to any of them, the loss is infinite. An outcome absent from P contributes zero in this direction, even if Q assigns it positive mass." },
  ],
  labs: ["inspect-coding-penalty", "compare-divergence-direction"],
  derivations: [
    { title: "Average the model's lengths under the source", steps: [
      { text: "For a finite set of outcomes, use ideal model length −log₂ qᵢ and weight by source frequency pᵢ for each outcome with pᵢ > 0. That weighted average is cross-entropy. Using −log₂ pᵢ instead gives source entropy.", math: tex`\begin{gathered}H(P,Q)=-\sum_i p_i\log_2 q_i\\H(P)=-\sum_i p_i\log_2 p_i\end{gathered}`, plain: "Use P for the probability weights in both sums. Use Q inside the logarithm for cross-entropy." },
      { text: "Subtract entropy from cross-entropy. Combine the logs for each outcome with pᵢ > 0. The resulting log ratio compares how much probability the source and model assign to the same event. The average is KL divergence from P to Q.", math: tex`\begin{gathered}D(P\|Q)=\sum_{p_i>0}p_i\log_2\frac{p_i}{q_i}\\H(P,Q)=H(P)+D(P\|Q)\end{gathered}`, plain: "Cross-entropy is the sum of source uncertainty and the model's excess cost." },
    ] },
    { title: "Show why the aggregate penalty is nonnegative", steps: [
      { text: "If qᵢ is positive wherever pᵢ is positive, the KL sum is finite. For x > 0, the line tangent to ln(x) at x = 1 gives ln(x) ≤ x − 1. Apply this to qᵢ/pᵢ on the source's positive support. Multiply by pᵢ and sum. In nats, the lower bound on divergence is the mass Q places outside that support, which is nonnegative. Multiply by 1/ln(2) to express the result in bits.", math: tex`\begin{gathered}-p_i\ln(q_i/p_i)\ge p_i-q_i\\D_{\ln}(P\|Q)\ge 1-\sum_{i:p_i>0}q_i\end{gathered}`, plain: "Terms can be negative individually. The weighted sum is nonnegative." },
      { text: "The tangent touches only at x = 1. Equality therefore requires qᵢ = pᵢ for every outcome of positive source mass, with zero mass elsewhere because the probabilities sum to one. A missing model outcome with pᵢ > 0 gives infinite loss, which also cannot beat the matched model.", math: tex`D(P\|Q)=0\iff P=Q`, plain: "Among all probability distributions on these outcomes, the source distribution uniquely minimizes cross-entropy." },
    ] },
    { title: "Work a finite mismatch and an infinite reverse mismatch", steps: [
      { text: "With P = (0.75, 0.25) and Q = (0.5, 0.5), each outcome costs one bit under Q, so cross-entropy is one bit. Entropy of P is about 0.8113 bits. Their difference is about 0.1887 bits.", math: tex`\begin{gathered}H(P,Q)=0.75+0.25=1\\D(P\|Q)\approx 1-0.8113\end{gathered}`, plain: "The uniform code has a cost of one bit regardless of which binary outcome occurs." },
      { text: "Switch to P = (1, 0) and Q = (0.5, 0.5). P only produces the first outcome, so the forward penalty is one bit. Q produces both outcomes. The reverse direction includes its second outcome with positive weight and a zero model probability.", math: tex`\begin{gathered}D(P\|Q)=1\ \text{bit}\\D(Q\|P)=+\infty\end{gathered}`, plain: "The direction determines whose outcomes are possible and whose probabilities assign the costs." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Read classification training loss", scenario: "A labeled example has its model probability for the true class set to 1/8.", steps: ["A one-hot target has zero entropy.", "Cross-entropy is −log₂(1/8) = 3 bits on this example.", "Average such terms to evaluate the model's predicted probabilities on a cohort."] },
    { domain: "Technology", title: "Estimate a code penalty from event frequencies", scenario: "A stream has four equally likely message types, while the code model uses probabilities (1/2, 1/4, 1/8, 1/8).", steps: ["The ideal code lengths are 1, 2, 3, and 3 bits.", "Their source-weighted mean is 9/4 = 2.25 bits.", "The source entropy is 2 bits, giving a 0.25-bit penalty per message."] },
    { domain: "Business", title: "Compare models on the same distribution", scenario: "A held-out intent sample gives mean cross-entropies of 1.6 and 1.4 bits for two models.", steps: ["Both use the same source labels and source entropy.", "The second model's empirical mismatch penalty is lower by 0.2 bits.", "Keep the sample and units fixed for an interpretable comparison."] },
    { domain: "Finance", title: "Represent a rare event in a toy scenario model", scenario: "The source assigns 2% frequency to a rare scenario which the model assigns zero.", steps: ["That scenario has positive weight and infinite log cost.", "Giving it small positive mass makes log cost finite.", "Choose any smoothing with a stated model assumption and check calibration on held-out outcomes."] },
  ],
  python: {
    file: "assets/python/cross_entropy.py",
    description: "Evaluate two probability distributions in both directions, including a missing outcome.",
    output: "Source entropy: 0.811278 bits\nCross-entropy: 1.000000 bits\nKL P to Q: 0.188722 bits\nKL Q to P: 0.207519 bits\nMissing support in reverse direction: inf",
    task: "For P = (0.75, 0.25), change the model to Q = (0.25, 0.75). Compute the forward KL.",
    taskAnswer: "The first log ratio is log₂(3) and the second is −log₂(3). Their weighted sum is (0.75 − 0.25)log₂(3), about 0.792481 bits.",
  },
  exercises: [
    { id: "kl-uniform-cross-entropy", kind: "number", unit: "number", tolerance: 0, title: "Read the cost of a uniform code", prompt: "The model assigns 1/4 to each of four outcomes. The source distribution may be uneven. What is the cross-entropy in bits?", answer: 2, distractors: [{ value: 4, feedback: "Four is the number of outcomes. Convert the probability of each to a bit length." }], hints: ["Compute the ideal length of each outcome.", "Their source probabilities sum to one."], explanation: "Every outcome costs −log₂(1/4) = 2 bits, so the average is 2." },
    { id: "kl-excess-cost", kind: "number", unit: "number", tolerance: 0, title: "Subtract the source baseline", prompt: "Cross-entropy is 1.5 bits and source entropy is 1.25 bits. What is forward KL divergence?", answer: 0.25, distractors: [{ value: 2.75, feedback: "The cross-entropy already includes the source entropy. Subtract it." }], hints: ["Use cross-entropy = entropy + divergence.", "Compute 1.5 − 1.25."], explanation: "KL divergence is the 0.25-bit excess cost." },
    { id: "kl-one-hot-cost", kind: "number", unit: "number", tolerance: 0, title: "Score a one-hot example", prompt: "A model assigns probability 1/16 to the observed class. What is its cross-entropy for the one-hot label, in bits?", answer: 4, distractors: [{ value: 16, feedback: "The reciprocal is 16. Take its logarithm in base two." }], hints: ["Only the observed class has source weight one.", "16 is two raised to the fourth power."], explanation: "The single nonzero term is −log₂(1/16) = 4 bits." },
    { id: "kl-missing-support", kind: "choice", title: "Identify an infinite direction", prompt: "P = (1, 0) and Q = (0.5, 0.5). Which KL direction is infinite?", answer: "reverse", options: [{ id: "reverse", text: "Q to P, because Q produces an outcome P rules out." }, { id: "forward", text: "P to Q, because P contains a zero.", feedback: "In this direction P's zero contributes no probability weight." }, { id: "both", text: "Both directions, because one distribution contains a zero.", feedback: "The outcome must have positive source mass and zero model mass in that direction." }], hints: ["The first distribution supplies the weights.", "Only Q supplies positive weight to the second outcome."], explanation: "The reverse direction includes the loss for an outcome with Q mass 0.5 and P model mass zero." },
    { id: "kl-weight-source", kind: "choice", title: "Choose the weights in cross-entropy", prompt: "You evaluate cross-entropy from P to Q. Which distribution weights the lengths −log₂ qᵢ?", answer: "source", options: [{ id: "source", text: "P, because it supplies the observed outcomes." }, { id: "model", text: "Q, because the lengths use Q.", feedback: "Using Q as both the weights and the lengths gives entropy of Q." }, { id: "uniform", text: "Always use equal weights across outcomes.", feedback: "Use equal weights only if the source distribution is uniform." }], hints: ["Separate what produces observations from what assigns their model probabilities.", "The expectation is under the source."], explanation: "Each model length is weighted by its actual frequency under P." },
    { id: "kl-minimum-distribution", kind: "choice", title: "Find the unique minimum", prompt: "P = (0.7, 0.3). Among all valid Q over these outcomes, which model minimizes cross-entropy from P to Q?", answer: "same", options: [{ id: "same", text: "Q = (0.7, 0.3)." }, { id: "mode", text: "Q = (1, 0).", feedback: "Q gives zero probability to an event the source produces." }, { id: "flat", text: "Q = (0.5, 0.5).", feedback: "A uniform model gives finite cost, but incurs extra cost when the source is skewed." }], hints: ["Source entropy is fixed while Q changes.", "KL is smallest at zero, attained when Q matches P."], explanation: "Q = P removes the mismatch penalty and attains entropy, the minimum cross-entropy." },
  ],
  checklist: [
    { id: "separate-entropy-cross-entropy", text: "I can calculate entropy and cross-entropy using the right weights and code lengths." },
    { id: "derive-kl-gap", text: "I can explain why KL divergence is the difference between cross-entropy and entropy." },
    { id: "check-kl-support-and-direction", text: "I can tell which KL direction is infinite when support differs." },
    { id: "interpret-minimum-cross-entropy", text: "I can explain why matching the source uniquely minimizes cross-entropy." },
  ],
  formulas: [
    { id: "cross-entropy-bits", title: "Cross-entropy in bits", tex: tex`H(P,Q)=-\sum_i p_i\log_2 q_i`, plain: "Average model code lengths using source probabilities as weights.", meaning: "Changing the logarithm base changes the unit. A term with pᵢ = 0 contributes zero. If pᵢ > 0 and qᵢ = 0, the cross-entropy is infinite.", keywords: "cross entropy code length log loss bits nats" },
    { id: "kl-divergence-bits", title: "Kullback–Leibler divergence in bits", tex: tex`D(P\|Q)=\sum_{p_i>0}p_i\log_2\frac{p_i}{q_i}`, plain: "Average the log ratio from P to Q over positive source mass.", meaning: "The direction sets both the expectation and zero-probability conditions.", keywords: "KL divergence directional support Kullback Leibler probability" },
    { id: "cross-entropy-kl-decomposition", title: "Cross-entropy and its mismatch penalty", tex: tex`H(P,Q)=H(P)+D(P\|Q)`, plain: "Add source entropy and KL divergence to get model cross-entropy.", meaning: "A matched distribution gives zero excess ideal length.", keywords: "cross entropy decomposition KL information mismatch coding penalty" },
  ],
};
