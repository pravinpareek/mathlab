const tex = String.raw;

export const lesson = {
  id: "w22-l03",
  summary: "Map logits to probabilities, derive shift invariance, and compute cross-entropy in log space even when tiny probabilities underflow.",
  opening: "A classifier gives three scores. Adding 1,000 to every score should give identical probabilities. The direct calculation crashes anyway. How do you preserve the math in floating point?",
  objectives: [
    "Explain how logit differences determine softmax probability ratios.",
    "Derive max shifting and connect it to overflow and underflow.",
    "Compute target log loss using stable log-softmax.",
  ],
  sections: [
    { id: "intuition", title: "Turn relative scores into probabilities", minutes: 6 },
    { id: "explore", title: "Stress-test exponentiation and log loss", minutes: 9 },
    { id: "derivations", title: "Derive shift invariance and the log-space rule", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Write a stable calculation in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A logit is a relative class score", text: "Exponentiating makes each score positive in exact arithmetic. Dividing by the sum makes the results add to one. Equal scores get equal shares. A difference of one in favor of A over B multiplies A's share relative to B's by e." },
    { title: "The best origin for the scores is the largest score", text: "Adding a constant to every score leaves their differences unchanged. Subtract the maximum before exponentiating so the greatest exponential is one. Tiny other exponentials may underflow to zero, but the normalized denominator always includes that one." },
    { title: "Log probabilities carry information below the probability scale", text: "Log loss uses the log probability of the class that happened. Forming a very small probability and then taking its log can turn a finite loss into infinity. Keeping the calculation in log space preserves a large but finite penalty." },
  ],
  labs: ["compare-softmax-computations", "inspect-stable-log-loss"],
  derivations: [
    { title: "Normalize exponentials and read pairwise odds", steps: [
      { text: "For one finite score zᵢ per class, exponentiate each and divide by their sum. All resulting probabilities are positive in exact arithmetic and their sum is one. Taking the ratio for two classes cancels the shared denominator.", math: tex`\begin{gathered}p_i=\frac{e^{z_i}}{\sum_j e^{z_j}}\\p_i/p_j=e^{z_i-z_j}\end{gathered}`, plain: "The result is a probability distribution. Pairwise odds depend on score differences." },
      { text: "For scores (2, 1, 0), subtract 2 so the weights before normalization are 1, e⁻¹, and e⁻². Their sum is about 1.5032, leading to probabilities about (0.6652, 0.2447, 0.0900).", math: tex`\begin{gathered}S=1+e^{-1}+e^{-2}\\p_A=1/S\approx 0.6652\end{gathered}`, plain: "Divide each shifted exponential by the same sum." },
    ] },
    { title: "Derive a stable denominator", steps: [
      { text: "After subtracting any common c, numerator and denominator share a factor e⁻ᶜ. Cancel it. Choose c as the maximum m. Then each exponent has input at most zero, at least one has input zero, and the denominator sits between 1 and the number of classes K.", math: tex`\begin{gathered}p_i=\frac{e^{z_i-m}}{\sum_j e^{z_j-m}}\\1\le\sum_j e^{z_j-m}\le K\end{gathered}`, plain: "Max shifting upper-bounds every exponential by one and guarantees a positive denominator." },
      { text: "With logits (1000, 1001), the raw exponentials exceed ordinary double-precision range. Max shifting gives (−1, 0), with stable probabilities about (0.2689, 0.7311). A large negative common offset can instead make all direct exponentials round to zero.", math: tex`(1000,1001)-1001=(-1,0)`, plain: "Use the shifted differences before calculating exponentials." },
    ] },
    { title: "Stay in log space for loss", steps: [
      { text: "Write the shifted normalizer as S. Taking logs of the normalized probability gives the shifted class score minus ln(S). For a one-hot label t, negate that class's log probability. Here the natural logarithm gives the loss in nats.", math: tex`\begin{gathered}S=\sum_j e^{z_j-m}\\\ln p_i=(z_i-m)-\ln S\\L_t=\ln S-(z_t-m)\end{gathered}`, plain: "Use the shifted score and log of its normalization sum without taking the logarithm of a tiny computed probability." },
      { text: "For logits (400, 0, −400), the shifted score of the last class is −800. Its float probability underflows, but its log probability is about −800 and target loss is about 800 nats. To soften a distribution without changing class order, first divide each score by the same temperature T > 0. Larger T shrinks differences.", math: tex`\begin{gathered}p_i(T)=\operatorname{softmax}(z/T)_i\\
        \ln(p_i/p_j)=(z_i-z_j)/T\end{gathered}`, plain: "Temperature controls relative gaps. A common offset leaves the gaps unchanged." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Score a difficult multiclass target", scenario: "A model outputs logits (0, −1000) and the second class is observed.", steps: ["The maximum is already zero.", "The shifted denominator rounds to 1, so log probability of the observed class is about −1000.", "The stable target loss is about 1000 nats."] },
    { domain: "Technology", title: "Check a normalizer after a score-system migration", scenario: "A service transforms class scores from (1, 3) to (101, 103).", steps: ["Both score pairs differ by two.", "The log odds in favor of the second class remain two.", "Test that stabilized outputs are unchanged across the common shift."] },
    { domain: "Business", title: "Soften a toy ranking distribution", scenario: "Two recommendation scores differ by four. A dashboard applies temperature two.", steps: ["The new log odds are four divided by two, or two.", "Odds shrink from e⁴ to e² while the order is preserved.", "Use held-out outcomes to choose and evaluate a calibration temperature."] },
    { domain: "Finance", title: "Build consistent weights for a toy scenario mixture", scenario: "Three scenarios are given equal scores before exponential weighting.", steps: ["Their shifted scores are all zero.", "The denominator is three, so each mixture weight is 1/3.", "Document that normalized weights came from a scoring rule and evaluate any probability claims separately."] },
  ],
  python: {
    file: "assets/python/stable_softmax.py",
    description: "Compare raw exponentiation with stable probabilities and log loss on scores that exceed the raw exponential range.",
    output: "Softmax [2, 1, 0]: [0.665241, 0.244728, 0.090031]\nSoftmax [1002, 1001, 1000]: [0.665241, 0.244728, 0.090031]\nDirect exp(1000): overflow\nLast-class numeric probability: 0.0\nStable last-class log loss: 800.0 nats",
    task: "For logits (400, 0, −400), divide each by temperature two before computing the last class's log loss.",
    taskAnswer: "The shifted last score becomes −400. The shifted normalizer is very close to one, giving a finite loss of approximately 400 nats.",
  },
  exercises: [
    { id: "softmax-equal-probability", kind: "number", unit: "number", tolerance: 0, title: "Normalize equal logits", prompt: "Four classes have equal finite scores. Enter the softmax probability of one class.", answer: 0.25, distractors: [{ value: 1, feedback: "Each shifted exponential is one. Divide it by the sum of all four." }], hints: ["The classes get equal positive shares.", "All four probabilities must add to one."], explanation: "Each share is 1/4 = 0.25." },
    { id: "softmax-max-shift", kind: "number", unit: "number", tolerance: 0, title: "Compute a shifted logit", prompt: "Logits are (1000, 1003, 1001). What is the third shifted score after subtracting the maximum?", answer: -2, distractors: [{ value: 2, feedback: "Subtract the maximum from the third score, in that order." }], hints: ["The maximum is 1003.", "Compute 1001 − 1003."], explanation: "The third shifted score is −2." },
    { id: "softmax-log-space-target", kind: "number", unit: "number", tolerance: 0, title: "Recover loss from a log probability", prompt: "Stable log-softmax gives log probability −750 for the observed class. What is the one-hot log loss in nats?", answer: 750, distractors: [{ value: 0, feedback: "The corresponding linear probability is extremely small. The loss is the negative log probability." }], hints: ["Stay in log space.", "Take the negative of −750."], explanation: "The one-hot target loss is 750 nats." },
    { id: "softmax-common-offset", kind: "choice", title: "Recognize an invariant transformation", prompt: "You add 100 to every logit and evaluate softmax stably. What happens?", answer: "same", options: [{ id: "same", text: "Every probability stays the same in exact arithmetic." }, { id: "sharp", text: "The largest class becomes more probable.", feedback: "The gap between the largest and other logits is unchanged." }, { id: "uniform", text: "The distribution becomes uniform.", feedback: "A common shift preserves all relative differences." }], hints: ["Factor the shared exponential from the numerator and denominator.", "The factors cancel."], explanation: "Softmax depends on differences between logits, which a common offset preserves." },
    { id: "softmax-denominator-safety", kind: "choice", title: "Explain why subtracting the maximum works", prompt: "Why is the shifted denominator safe for nonempty finite logits?", answer: "one", options: [{ id: "one", text: "Each exponential is at most one, and at least one equals one." }, { id: "min", text: "The smallest logit has exponentially large weight.", feedback: "The smallest shifted score is nonpositive, giving a weight at most one." }, { id: "all", text: "Every shifted exponential is always exactly one.", feedback: "Only the maximum-scoring classes give exponent zero." }], hints: ["The largest shifted logit is zero.", "The exponential of zero equals one."], explanation: "The denominator includes at least one 1 and cannot exceed the number of classes." },
    { id: "softmax-temperature-effect", kind: "choice", title: "Interpret a larger temperature", prompt: "A's score exceeds B's. You divide all logits by a larger positive temperature. What happens to their softmax odds?", answer: "flatter", options: [{ id: "flatter", text: "A remains ahead and its odds relative to B move closer to one." }, { id: "flip", text: "B moves ahead of A.", feedback: "Dividing by a positive number preserves order." }, { id: "offset", text: "The odds stay fixed, as with a common shift.", feedback: "Temperature scales score differences, whereas a shift preserves them." }], hints: ["Write the log odds as the score difference divided by T.", "A larger T makes that positive log odds smaller."], explanation: "The new ratio is still above one, with a smaller positive log ratio." },
  ],
  checklist: [
    { id: "normalize-relative-logits", text: "I can compute softmax probabilities and interpret their pairwise odds." },
    { id: "justify-max-shift", text: "I can derive shift invariance and explain the bound on shifted exponentials." },
    { id: "calculate-stable-target-loss", text: "I can compute a one-hot target loss in log space." },
    { id: "interpret-softmax-temperature", text: "I can explain how temperature scales the odds without changing order." },
  ],
  formulas: [
    { id: "stable-softmax-normalization", title: "Stable softmax normalization", tex: tex`\begin{gathered}m=\max_j z_j\\p_i=\frac{e^{z_i-m}}{\sum_j e^{z_j-m}}\end{gathered}`, plain: "Subtract the largest score, exponentiate, and divide by the sum.", meaning: "Shifting keeps the probability distribution while ensuring at least one exponential equals one.", keywords: "softmax logits stable normalization overflow max shift" },
    { id: "stable-log-sum-exp", title: "Stable log-sum-exp and log-softmax", tex: tex`\begin{gathered}S=\sum_j e^{z_j-m}\\\operatorname{LSE}(z)=m+\ln S\\\ln p_i=(z_i-m)-\ln S\end{gathered}`, plain: "Compute the logarithm of the normalizing sum from shifted scores. Use it to express each log probability directly.", meaning: "Use negative log probability of the target for one-hot cross-entropy.", keywords: "logsumexp log-softmax categorical cross entropy numerical stability" },
    { id: "softmax-temperature-odds", title: "Softmax odds with temperature", tex: tex`\ln(p_i/p_j)=(z_i-z_j)/T`, plain: "Divide the logit difference by the positive temperature to get the log odds.", meaning: "Increasing temperature shrinks differences in log odds and preserves class ordering.", keywords: "softmax temperature probability ratio calibration" },
  ],
};
