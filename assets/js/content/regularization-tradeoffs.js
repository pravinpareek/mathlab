const tex = String.raw;

export const lesson = {
  id: "w16-l03",
  summary: "Derive absolute and squared shrinkage, connect penalty strength to a coefficient budget, and account for feature units.",
  opening: "Two models predict almost the same thing on training data. One depends on several large weights. The other keeps weights small and sets some to zero. How does the shape of a regularization penalty reward these different solutions?",
  objectives: [
    "Derive the scalar solutions for L1 and L2 penalties.",
    "Relate a penalized optimizer to a constrained problem.",
    "Explain how a feature rescaling changes a fixed coefficient penalty.",
  ],
  sections: [
    { id: "intuition", title: "Decide what a model pays for", minutes: 6 },
    { id: "explore", title: "Compare shrinkage paths and feature units", minutes: 9 },
    { id: "derivations", title: "Derive shrinkage and the scale adjustment", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute the trade-offs in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Trade data fit for a preferred solution", text: "A penalized objective adds λ times a chosen cost to the data loss. Increase λ to pay more for large coefficients. A solution with lower penalized objective can have higher unpenalized training loss. Use validation data when choosing a penalty for prediction." },
    { title: "A corner can hold a coefficient at zero", text: "The absolute penalty has a corner at zero. Both one-sided slopes can point upward away from zero even when the data alone prefers a small nonzero coefficient. The squared penalty is smooth at zero and shrinks a scalar nonzero target continuously." },
    { title: "A coefficient depends on the unit of its feature", text: "Doubling a feature and halving its coefficient preserves each prediction. The coefficient penalty usually changes. Compare regularization strengths only under a fixed feature scaling and loss normalization, or transform the penalty to preserve its meaning." },
  ],
  labs: ["compare-penalty-paths", "compare-scaled-penalties"],
  derivations: [
    { title: "Derive two scalar shrinkage rules", steps: [
      { text: "Start with half squared data loss around target a. Add λw²/2, with λ ≥ 0. The derivative is w − a + λw. Its unique zero minimizes the strictly convex objective. For nonzero a, the solution keeps the sign of a and stays nonzero for every finite λ.", math: tex`\begin{gathered}J_2(w)=\tfrac12(w-a)^2+\tfrac\lambda2 w^2\\
        w_2^*=a/(1+\lambda)\end{gathered}`, plain: "Squared regularization divides the target by one plus the strength." },
      { text: "Add λ|w| instead. On the positive side the derivative is w − a + λ, so a positive solution requires a > λ. On the negative side it is w − a − λ, so a negative solution requires a < −λ. At zero the left and right derivatives are −a − λ and −a + λ. Zero minimizes the convex objective when the left derivative is nonpositive and the right derivative is nonnegative.", math: tex`\begin{gathered}|a|\le\lambda\Rightarrow w_1^*=0\\
        w_1^*=\operatorname{sign}(a)\max(|a|-\lambda,0)\end{gathered}`, plain: "The absolute penalty reduces the magnitude by lambda, stopping at zero. This is soft thresholding." },
    ] },
    { title: "Translate a penalty into a constraint at its solution", steps: [
      { text: "Let wλ minimize data loss D plus λP for any nonnegative λ. Set a budget B equal to P at this solution. If any candidate satisfying P ≤ B had strictly lower data loss, its penalized objective would also be strictly lower. This contradicts the definition of wλ.", math: tex`\begin{gathered}B=P(w_\lambda)\\
        P(w)\le B,\ D(w)<D(w_\lambda)\\
        \Rightarrow J(w)<J(w_\lambda)\end{gathered}`, plain: "The penalized optimizer also minimizes data loss within the budget given by its own penalty cost." },
      { text: "For scalar L1 with a = 4 and λ = 1, the solution is 3. The corresponding constrained problem minimizes half squared error to 4 among |w| ≤ 3. The value λ comes from the penalized objective, while 3 is the resulting cap on the coefficient magnitude.", math: tex`\begin{gathered}w_1^*=4-1=3\\
        B=|w_1^*|=3\end{gathered}`, plain: "A constraint budget and a penalty strength measure different quantities." },
    ] },
    { title: "Express the penalty in prediction units", steps: [
      { text: "Multiply the feature by s > 0. If w is its new coefficient, the prediction is equivalent to using p = sw on the original feature. Since w = p/s, a fixed strength λ on w²/2 becomes λ/s² on p²/2. To keep the effective strength equal to its value at s = 1, multiply the coefficient penalty strength by s². The same prediction then has the same training loss and penalty after a change of units.", math: tex`\begin{gathered}\frac{\lambda}{2}w^2=\frac{\lambda}{2s^2}p^2\\
        \lambda_{\rm adjusted}=s^2\lambda_{\rm base}\end{gathered}`, plain: "Rescaling a feature changes the effective squared penalty unless the strength on its coefficient is adjusted." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Remove a weak coefficient in a separable fit", scenario: "Two independent quadratic terms have unpenalized coefficients 0.8 and −3. Use L1 strength 1.", steps: ["The first magnitude is below the threshold, so it becomes zero.", "The second magnitude decreases from three to two and retains its sign.", "The solution is (0, −2). This coordinate-by-coordinate rule uses a separable objective."] },
    { domain: "Technology", title: "Keep a sensor calibration invariant to scaling", scenario: "The feature value becomes four times as large under a unit change. The original L2 strength is 0.5.", steps: ["The coefficient for the same prediction is divided by four.", "Its square is divided by sixteen.", "Use strength 0.5 × 16 = 8 on the new coefficient to preserve the penalty."] },
    { domain: "Business", title: "Track the cost of smoothing a planning coefficient", scenario: "A scalar fit targets 6 with half squared loss. Use L2 strength 2.", steps: ["The optimizer falls from 6 to 6/(1 + 2) = 2.", "The unpenalized loss is half of (2 − 6)² = 8.", "The squared penalty contributes 2(2²)/2 = 4. Report both terms when comparing settings."] },
    { domain: "Finance", title: "Relate a penalty to a hypothetical exposure cap", scenario: "A scalar scenario fit targets −5. Use half squared loss plus L1 strength 2.", steps: ["Soft thresholding gives coefficient −3.", "With a cap of three on magnitude, the closest feasible coefficient to −5 is also −3.", "The strength and the cap agree through the solution even though their numeric values are 2 and 3."] },
  ],
  python: {
    file: "assets/python/regularization_tradeoffs.py",
    description: "Check the shrinkage paths at three strengths and verify how adjusting for feature scale preserves predictions.",
    output: "Lambda 0: L1 4, L2 4\nLambda 2: L1 2, L2 1.33333\nLambda 4: L1 0, L2 0.8\nFixed at scale 2: coefficient 1.6, prediction 3.2\nAdjusted at scale 2: coefficient 1, prediction 2",
    task: "Change scale from 2 to 4 while preserving the effective strength of one.",
    taskAnswer: "The coefficient becomes 0.5, keeping the prediction at 2.",
  },
  exercises: [
    { id: "tradeoff-l1-negative", kind: "number", unit: "number", tolerance: 0, title: "Shrink a negative target", prompt: "Use half squared loss around a = −5 with L1 strength 2. What is the minimizing coefficient?", answer: -3, distractors: [{ value: -7, feedback: "Shrink the magnitude from five to three and keep the negative sign." }, { value: 3, feedback: "The magnitude is three, and the coefficient keeps the sign of the target." }], hints: ["Subtract two from the magnitude five.", "Restore the negative sign."], explanation: "Soft thresholding yields −max(5 − 2, 0) = −3." },
    { id: "tradeoff-kink", kind: "choice", title: "Read both slopes at zero", prompt: "For half squared loss around a = 2 with L1 strength 2, what is the optimizer?", answer: "zero", options: [{ id: "zero", text: "Zero, at the threshold." }, { id: "one", text: "One, halfway to the target.", feedback: "Soft thresholding subtracts the full strength from the magnitude." }, { id: "none", text: "The objective has no minimum because the penalty has a corner.", feedback: "A convex function can attain a minimum at a nondifferentiable corner." }], hints: ["Compare |a| with λ.", "At equality the soft thresholded magnitude is zero."], explanation: "The one-sided derivatives at zero are −4 and 0. This is the minimum." },
    { id: "tradeoff-l2", kind: "number", unit: "number", tolerance: 0, title: "Compute squared shrinkage", prompt: "For a = 6 with L2 penalty λw²/2 and λ = 2, give the minimizer of half squared loss plus the penalty.", answer: 2, distractors: [{ value: 4, feedback: "Subtracting λ from the magnitude is the L1 rule. L2 divides by 1 + λ." }, { value: 3, feedback: "The denominator includes one from the squared data loss and two from the penalty." }], hints: ["Set w − 6 + 2w to zero.", "Solve 3w = 6."], explanation: "The L2 coefficient is 6/(1 + 2) = 2." },
    { id: "tradeoff-budget", kind: "choice", title: "Recover the matching constrained solution", prompt: "A penalized fit D(w) + λP(w) with λ > 0 attains penalty P(w*) = 3. Which constraint makes w* a minimizer of D?", answer: "three", options: [{ id: "three", text: "P(w) ≤ 3." }, { id: "strength", text: "P(w) ≤ λ." , feedback: "The budget comes from the attained penalty value, not the coefficient multiplying P." }, { id: "at-least", text: "P(w) ≥ 3.", feedback: "A feasible candidate with bigger P could offset its lower D with a larger penalty." }], hints: ["Use the penalty attained at the optimizer as a cap.", "A better data fit with penalty no higher than that cap would contradict optimality."], explanation: "Among points with penalty at most three, no point can have lower data loss than w*." },
    { id: "tradeoff-scaled-strength", kind: "number", unit: "number", tolerance: 0, title: "Adjust L2 strength for different units", prompt: "The feature is tripled. To preserve the squared penalty for equivalent predictions, what new strength replaces λ = 2?", answer: 18, distractors: [{ value: 6, feedback: "The coefficient shrinks by three and its square shrinks by nine." }, { value: 2, feedback: "Keeping the same coefficient strength would reduce the penalty for the same prediction by a factor of nine." }], hints: ["The equivalent coefficient is divided by three.", "Multiply strength by 3²."], explanation: "The required strength is 2 × 9 = 18." },
    { id: "tradeoff-validation", kind: "choice", title: "Interpret a loss trade-off", prompt: "Adding a penalty increases training data loss and lowers validation data loss on a fixed split. Which conclusion follows?", answer: "split", options: [{ id: "split", text: "The penalized fit performed better on this validation split." }, { id: "certain", text: "Any stronger penalty will improve validation further.", feedback: "An overly strong penalty can shrink real signal. Compare the strengths directly." }, { id: "broken", text: "Training loss proves the optimizer malfunctioned.", feedback: "The optimizer trades off training loss against coefficient cost." }], hints: ["Compare the same data-only metric within each split.", "The evidence applies to the tested penalty on the observed split."], explanation: "The validation comparison supports this setting on that split. Final evaluation uses independent test data." },
  ],
  checklist: [
    { id: "derive-absolute-penalty", text: "I can derive soft thresholding and handle the corner at zero." },
    { id: "derive-squared-penalty", text: "I can derive smooth squared shrinkage and identify the data and penalty costs." },
    { id: "relate-penalty-budget", text: "I can recover a constrained budget from a penalized solution." },
    { id: "rescale-regularization", text: "I can adjust the L2 penalty after a feature changes units." },
  ],
  formulas: [
    { id: "soft-thresholding", title: "Scalar L1 soft thresholding", tex: tex`w^*=\operatorname{sign}(a)\max(|a|-\lambda,0)`, plain: "Take lambda off the target magnitude, clamp it at zero, and restore the target sign.", meaning: "Minimizes half squared error plus λ times absolute coefficient magnitude.", keywords: "L1 lasso soft threshold sparsity absolute regularization" },
    { id: "scalar-squared-shrinkage", title: "Scalar L2 shrinkage", tex: tex`w^*=a/(1+\lambda)`, plain: "Divide the unpenalized target by one plus the strength.", meaning: "Uses half squared error and a λw²/2 penalty.", keywords: "L2 ridge squared regularization coefficient shrinkage" },
    { id: "l2-penalty-rescaling", title: "L2 penalty under feature rescaling", tex: tex`\begin{gathered}p=sw,\quad \lambda_{\rm effective}=\lambda/s^2\\
        \lambda_{\rm adjusted}=s^2\lambda_{\rm base}\end{gathered}`, plain: "Using a feature s times larger divides the effective squared-coefficient penalty on a fixed prediction by s squared.", meaning: "Multiply the strength by s² to preserve the penalty for equivalent predictions.", keywords: "feature scaling units ridge L2 adjustment effective penalty regularization" },
  ],
};
