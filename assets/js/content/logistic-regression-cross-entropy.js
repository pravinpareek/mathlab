const tex = String.raw;

export const lesson = {
  id: "w16-l04",
  summary: "Convert a linear score into a probability, derive the gradient of binary cross-entropy, and compare predictions with different confidence.",
  opening: "Two models predict the same class. One assigns it 55% probability and the other 99%. What should change in the training loss when both are right, or when both are wrong?",
  objectives: [
    "Connect a linear score to probability and odds.",
    "Evaluate binary cross-entropy from the probability assigned to the observed class.",
    "Derive the score, weight, and intercept gradients.",
  ],
  sections: [
    { id: "intuition", title: "Separate prediction from confidence", minutes: 6 },
    { id: "explore", title: "Move the sigmoid and flip the label", minutes: 9 },
    { id: "derivations", title: "Derive the log-loss gradient", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute stable log loss in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The linear part models log odds", text: "Compute a score from features and an intercept. The sigmoid maps any finite mathematical score to a probability strictly between zero and one. Adding one to the score multiplies the odds by e." },
    { title: "Confidence changes the cost of a mistake", text: "A class decision only records which side of a threshold the probability sits on. Binary cross-entropy uses the probability of the observed class. A very small probability for the observed class produces a large loss." },
    { title: "The gradient links an error to its input", text: "The derivative with respect to the score is prediction minus the label. Each weight changes the score in proportion to its feature value. A feature value of zero contributes nothing to that weight's gradient on the record." },
  ],
  labs: ["explore-logistic-curve", "inspect-cross-entropy"],
  derivations: [
    { title: "Connect probability, odds, and a linear score", steps: [
      { text: "Let z be an intercept plus a weighted sum of features. The model probability for label one is σ(z). Dividing p by 1 − p gives e to the power z, so the score is the natural logarithm of the odds. A decision threshold of 0.5 corresponds to z = 0.", math: tex`\begin{gathered}z=b+w^\top x,\quad p=\sigma(z)\\
        \sigma(z)=(1+e^{-z})^{-1}\\
        p/(1-p)=e^z\end{gathered}`, plain: "The sigmoid converts log odds into probability. A zero score gives probability one half." },
    ] },
    { title: "Measure the probability assigned to the observed outcome", steps: [
      { text: "For label one, the observed outcome has probability p. For label zero it has probability 1 − p. The negative natural logarithm of that probability gives loss in nats. Both cases fit in one binary expression.", math: tex`\begin{gathered}\ell(p,y)=-y\log p\\
        {}-(1-y)\log(1-p)\end{gathered}`, plain: "Use minus the log of p for label one and minus the log of one minus p for label zero." },
      { text: "The same loss can be written using the signed score s. This avoids taking a log of probabilities that rounded to zero or one. To compute log(1 + eˢ), factor eˢ out when s is positive. That leaves an exponential with a nonpositive argument. The implementation uses log1p to evaluate log of one plus the remaining exponential accurately.", math: tex`\begin{gathered}s=(1-2y)z\\
        \ell=\max(0,s)+\log(1+e^{-|s|})\end{gathered}`, plain: "The stable score form avoids exponentiating very large positive values and then taking their logarithm." },
    ] },
    { title: "Apply the chain rule to the model", steps: [
      { text: "Differentiate the sigmoid to get p(1 − p). Differentiating loss with respect to p gives −y/p + (1 − y)/(1 − p). Their product simplifies to −y(1 − p) + p(1 − y) = p − y.", math: tex`\begin{gathered}\frac{dp}{dz}=p(1-p)\\
        \frac{d\ell}{dz}=\frac{d\ell}{dp}\frac{dp}{dz}=p-y\end{gathered}`, plain: "The gradient of binary cross-entropy with respect to the score is predicted probability minus the observed binary label." },
      { text: "The derivative of the score with respect to w is x, and with respect to b it is one. Multiply the score gradient by those derivatives. For a mean training objective, average the resulting per-record gradients over the training records.", math: tex`\begin{gathered}\nabla_w\ell=(p-y)x\\
        \partial_b\ell=p-y\end{gathered}`, plain: "Scale the score gradient by the feature vector for the weights, and use it directly for the intercept." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compare two confident outcomes", scenario: "A binary classifier assigns p = 0.75 to class one.", steps: ["For label one the loss is −log(0.75) ≈ 0.28768.", "For label zero the loss is −log(0.25) ≈ 1.38629.", "The score gradients are −0.25 and +0.75. A descending step corrects the wrong prediction more strongly."] },
    { domain: "Technology", title: "Translate a coefficient into an odds change", scenario: "A diagnostic model has one feature with weight log 2.", steps: ["Increasing that feature by one keeps the other terms fixed and raises the score by log 2.", "The new odds are e^(log 2) = 2 times the old odds.", "Starting from probability one half, the probability becomes 2/3. The probability itself does not double."] },
    { domain: "Business", title: "Work out a parameter update from a record", scenario: "A toy demand classifier sees x = 2, b = 0, w = 0, and label y = 1.", steps: ["The score is zero and p = 0.5.", "The intercept gradient is −0.5 and the weight gradient is (−0.5)(2) = −1.", "A step of 0.2 gives b = 0.1 and w = 0.2, so that record's score increases to 0.5."] },
    { domain: "Finance", title: "Read two hypothetical risk scores", scenario: "An illustrative model gives scores log 3 and −log 3 for two scenarios.", steps: ["Their class-one odds are three and one third, respectively.", "The class-one probabilities are 0.75 and 0.25.", "If the event happens in both cases, the first forecast receives lower log loss because it assigned higher probability to the event."] },
  ],
  python: {
    file: "assets/python/logistic_regression.py",
    description: "Evaluate loss and gradient for two labels at the same score, then check extreme logits with the stable formula.",
    output: "Label 0: p 0.75, loss 1.386294, slope 0.75\nLabel 1: p 0.75, loss 0.287682, slope -0.25\nWrong at score 1000: loss 1000\nCorrect at score -1000: loss 0",
    task: "Replace log(3) with 0. Compare the loss and the gradient for the two labels.",
    taskAnswer: "Both losses are log(2). The derivatives with respect to the score are +0.5 for label zero and −0.5 for label one. The extreme example prints zero when a very small real loss underflows in floating-point arithmetic.",
  },
  exercises: [
    { id: "logistic-odds-probability", kind: "number", unit: "number", tolerance: 0, title: "Turn odds into probability", prompt: "The model score is log 3, using the natural log. What probability does it assign to class one? Give a value between zero and one.", answer: 0.75, distractors: [{ value: 3, feedback: "Three is the odds ratio. Probability divides that ratio by one plus itself." }, { value: 0.25, feedback: "0.25 is the probability of class zero. Class one receives the other 0.75." }], hints: ["Exponentiate the score to get odds of three to one.", "There are three class-one parts out of four total parts."], explanation: "p = 3/(1 + 3) = 0.75." },
    { id: "logistic-confidence", kind: "choice", title: "Compare two incorrect forecasts", prompt: "The label is zero. Forecast A says p = 0.6 and forecast B says p = 0.9. Which statement about log loss is true?", answer: "b-higher", options: [{ id: "b-higher", text: "Forecast B has higher loss." }, { id: "same", text: "The loss is identical because both predict class one at threshold 0.5.", feedback: "Cross-entropy depends on the probability of the observed class, even if the class decisions match." }, { id: "a-higher", text: "Forecast A has higher loss.", feedback: "A assigns 0.4 to the observed class and B assigns 0.1. Negative log loss grows as that probability shrinks." }], hints: ["Use the probability of label zero, 1 − p.", "Smaller assigned probability to the observed label gives higher loss."], explanation: "B pays −log(0.1), greater than A's −log(0.4)." },
    { id: "logistic-score-gradient", kind: "number", unit: "number", tolerance: 0, title: "Compute the score gradient", prompt: "A classifier gives p = 0.25 for a record labeled y = 1. What is the derivative of log loss with respect to its score?", answer: -0.75, distractors: [{ value: 0.75, feedback: "The derivative uses prediction minus label. Its sign is negative here." }, { value: 0.25, feedback: "Subtract the observed label from the predicted probability." }], hints: ["Use dℓ/dz = p − y.", "Compute 0.25 − 1."], explanation: "The derivative is −0.75. Increasing the score reduces loss on this positive example." },
    { id: "logistic-weight-gradient", kind: "number", unit: "number", tolerance: 0, title: "Apply the chain rule to a weight", prompt: "A record has x = −2, p = 0.75, and y = 1. Find the derivative of its loss with respect to the associated weight.", answer: 0.5, distractors: [{ value: -0.25, feedback: "That is the score derivative. Multiply by the feature value." }, { value: -0.5, feedback: "Both factors are negative, so their product is positive." }], hints: ["The score derivative is 0.75 − 1.", "Multiply −0.25 by −2."], explanation: "The weight gradient is (p − y)x = (−0.25)(−2) = 0.5." },
    { id: "logistic-flat-curve", kind: "choice", title: "Interpret a zero weight", prompt: "For z = b + wx, suppose w = 0 and b = log 3. What changes when x increases?", answer: "constant", options: [{ id: "constant", text: "The model keeps p = 0.75 for every x." }, { id: "half", text: "The model keeps p = 0.5 for every x.", feedback: "A zero slope makes the score constant at the intercept, which here is log 3." }, { id: "increase", text: "The odds increase with x.", feedback: "Multiplying x by zero removes its contribution to z." }], hints: ["Substitute zero for w in the score.", "The intercept equals log odds log 3."], explanation: "The feature has no effect and the intercept fixes the probability at 0.75." },
    { id: "logistic-stable-loss", kind: "choice", title: "Evaluate an extreme wrong score", prompt: "A record has z = 1000 and y = 0. Why compute the loss directly from z?", answer: "finite", options: [{ id: "finite", text: "It gives a finite loss near 1000 when the rounded probability would be exactly one." }, { id: "zero", text: "It sets the loss to zero for confident predictions.", feedback: "A confident prediction of class one is badly wrong on this record." }, { id: "clip", text: "It changes the label to whichever class has higher probability.", feedback: "The label stays zero. Only the expression used to compute loss changes." }], hints: ["For y = 0 the signed score is s = z.", "The log term in the stable expression is tiny at s = 1000."], explanation: "The stable loss is 1000 + log(1 + e⁻¹⁰⁰⁰). Computing −log(1 − p) with a rounded p of one would fail." },
  ],
  checklist: [
    { id: "convert-logistic-odds", text: "I can move between a score, odds, and a probability." },
    { id: "compute-binary-cross-entropy", text: "I can compare log loss on correct and incorrect predictions." },
    { id: "derive-logistic-gradients", text: "I can derive the score, weight, and intercept gradients." },
    { id: "use-stable-score-loss", text: "I can explain why a stable score-space expression handles extreme logits." },
  ],
  formulas: [
    { id: "logistic-sigmoid-odds", title: "Sigmoid and logistic odds", tex: tex`\begin{gathered}p=(1+e^{-z})^{-1}\\p/(1-p)=e^z\end{gathered}`, plain: "Convert an unbounded score into probability and positive odds.", meaning: "The score is the log odds of class one.", keywords: "sigmoid logistic regression logit odds binary probability" },
    { id: "binary-cross-entropy", title: "Binary cross-entropy", tex: tex`\begin{gathered}\ell(p,y)=-y\log p\\{}-(1-y)\log(1-p)\end{gathered}`, plain: "Take the negative log of the probability assigned to the observed label.", meaning: "Average over records to get mean binary log loss.", keywords: "binary cross entropy BCE Bernoulli negative log likelihood log loss classification" },
    { id: "binary-log-loss-gradient", title: "Binary log-loss gradient", tex: tex`\begin{gathered}\partial_z\ell=p-y\\\nabla_w\ell=(p-y)x,\quad\partial_b\ell=p-y\end{gathered}`, plain: "The probability error is the derivative with respect to the score. Multiply it by the features for the weight gradient.", meaning: "Use label zero or one and sigmoid probability p.", keywords: "binary cross entropy derivative logistic gradient score coefficient bias chain rule" },
  ],
};
