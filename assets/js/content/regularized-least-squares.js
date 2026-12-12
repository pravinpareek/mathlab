const tex = String.raw;

export const lesson = {
  id: "w12-l02",
  summary: "Add a squared-coefficient penalty to least squares and see why poorly observed directions shrink the most relative to an unpenalized fit.",
  opening: "Two nearly duplicate features let a model trade a large positive coefficient against a large negative one with little change in its predictions. A small change in the data can then produce a large change in the coefficients. Ridge changes the fitting objective to discourage that behavior.",
  objectives: [
    "Separate training squared error from the squared-coefficient penalty in ridge.",
    "Derive the ridge equations and the shrinkage of each singular direction.",
    "Use an intercept and a held-out comparison to explain a benefit and a cost of shrinkage.",
  ],
  sections: [
    { id: "intuition", title: "Balance fit against coefficient size", minutes: 6 },
    { id: "explore", title: "Shrink weak directions and compare error curves", minutes: 9 },
    { id: "derivations", title: "Derive the ridge solve", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute ridge shrinkage in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Ridge adds a cost for large weights", text: "Use the ordinary sum of squared residuals, plus λ times the sum of squared coefficients. Larger λ makes large weights more expensive. Here λ is attached to the sum of losses with no sample-size normalization, and an intercept is handled separately." },
    { title: "Weak directions have little effect on predictions", text: "In a direction with small singular value, even a large coefficient changes predictions only a little. Ordinary least squares can therefore fit a small output fluctuation with a large coefficient. Ridge pushes back hardest against such coefficients in relative terms." },
    { title: "A better training fit need not transfer", text: "Shrinkage sometimes helps a prediction for new data by reducing sensitivity to noise. It can also shrink real signal and increase error. Hold-out evidence is about the data and penalty actually tested." },
  ],
  labs: ["compare-ridge-directions", "compare-ridge-errors"],
  derivations: [
    { title: "Turn the penalty into an augmented fit", steps: [
      { text: "Stack the observed residual vector above a penalty residual equal to minus √λ times β. The squared length of the combined residual adds the two costs. Each penalty row encourages one coefficient to stay near zero.", math: tex`\begin{gathered}J(\boldsymbol\beta)=\|\mathbf y-X\boldsymbol\beta\|_2^2\\
        {}+\lambda\|\boldsymbol\beta\|_2^2,\quad \lambda\ge0\end{gathered}`, plain: "Fit the real observations while adding a cost proportional to the squared coefficients." },
      { text: "The extra design rows are √λ I with zero targets. Their contribution to the Gram matrix is λI and to the right-hand side is zero. For λ positive, the augmented matrix has independent columns. Equivalently, the quadratic form of X transpose X plus λI is positive for every nonzero coefficient direction.", math: tex`(X^\top X+\lambda I)\widehat{\boldsymbol\beta}=X^\top\mathbf y`, plain: "Compared with the ordinary normal equations, add lambda to every penalized diagonal entry." },
    ] },
    { title: "Resolve the fit in singular directions", steps: [
      { text: "Use X = UΣVᵀ. The i-th right singular direction has eigenvalue σᵢ² in XᵀX. Dot the ridge equations with that direction, and call the corresponding data coordinate zᵢ = uᵢᵀy. The equation becomes a single scalar solve when σᵢ² + λ is positive. When both σᵢ and λ are zero, it imposes no constraint on that coefficient.", math: tex`\begin{gathered}(\sigma_i^2+\lambda)b_i=\sigma_i z_i\\
        b_i=\frac{\sigma_i z_i}{\sigma_i^2+\lambda}\end{gathered}`, plain: "For each direction multiply its data coordinate by the singular value and divide by its square plus lambda." },
      { text: "When σᵢ is positive, the unpenalized coefficient is zᵢ/σᵢ. Ridge keeps the fraction below. With σ = 2 and 0.5 at λ = 1, the kept fractions are 4/5 and 1/5. At σ = 0 the coefficient cannot change the fit, and any positive penalty sets it to zero.", math: tex`f_i=\frac{\sigma_i^2}{\sigma_i^2+\lambda}`, plain: "The retention factor grows with the squared singular value at a fixed positive penalty." },
    ] },
    { title: "Keep the level separate from the penalized slope", steps: [
      { text: "For a line with an unpenalized intercept, the residual sum still vanishes. This gives intercept equal to the mean target minus slope times the mean input. If inputs are centered, the intercept is the mean target regardless of λ.", math: tex`\widehat\beta_0=\bar y-\widehat\beta_1\bar x`, plain: "An unpenalized intercept adjusts so predicted and observed means agree." },
      { text: "In the lab the inputs are −1 and 1, the target mean is 3, and the observed slope is 4. The centered design column has squared norm 2. At λ = 2 the fitted slope is 8/(2 + 2) = 2. The training error rises from zero to eight, while the error at held-out input 2 falls from sixteen to zero. With error-free training slope 2, the same λ instead shrinks it to 1 and creates held-out error four.", math: tex`\begin{gathered}\widehat\beta_1=\frac{\sum_i x_i(y_i-\bar y)}{\sum_i x_i^2+\lambda}\\
        \bar x=0\end{gathered}`, plain: "For a centered feature, the penalty changes the slope denominator while the intercept stays fixed at the target mean." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Reduce sensitivity in a weak feature direction", scenario: "After rotating a two-feature predictor into singular coordinates, one direction has singular value 2 and the other 0.5. Both data coordinates are one. Use λ = 1.", steps: ["The unpenalized coefficients are 0.5 and 2.", "Ridge gives 2/5 = 0.4 and 0.5/1.25 = 0.4.", "The first direction keeps 80% of its original coefficient. The weak direction keeps 20%."] },
    { domain: "Technology", title: "Check a near-flat sensor direction", scenario: "A sensor direction has singular value 0.1 and a measured coordinate of 1. Use λ = 0.09.", steps: ["Without a penalty, its coefficient is 10.", "The ridge denominator is 0.01 + 0.09 = 0.10.", "Its coefficient falls to 1. This keeps only one tenth of the original value."] },
    { domain: "Business", title: "Keep the level of a workload forecast", scenario: "Centered planning inputs pair with measured workloads (1, 5), with mean 3. The unpenalized slope is 2.", steps: ["A penalty of two halves the slope in the lab’s two-input design.", "The intercept remains 3.", "At input 2 the prediction changes from 7 to 5. Whether that helps depends on the new observation."] },
    { domain: "Finance", title: "Handle an unobserved factor combination", scenario: "In a toy historical exposure fit, a factor direction has singular value zero because the design never varies in that direction.", steps: ["Changing its coefficient has no effect on the historical fitted values.", "A positive ridge penalty chooses coefficient zero in that direction.", "That choice expresses the penalty, while the historical observations supply no evidence about the direction."] },
  ],
  python: {
    file: "assets/python/ridge.py",
    description: "Calculate singular-direction coefficients and compare training and held-out errors for a centered line.",
    output: "Coefficients at lambda 0 = (2, 2)\nCoefficients at lambda 1 = (1.6, 0.4)\nLine at lambda 0: slope 4, train 0, held-out 16\nLine at lambda 2: slope 2, train 8, held-out 0",
    task: "In the line example, use observed slope 2 instead of 4.",
    taskAnswer: "At λ = 0 the slope is 2 and both errors are zero. At λ = 2 the slope is 1, with training error 2 and held-out error 4.",
  },
  exercises: [
    { id: "ridge-weak-retention", kind: "number", unit: "number", tolerance: 1e-9, title: "Compute the weak retention factor", prompt: "A singular value is 0.5 and λ = 1. What fraction of its unpenalized coefficient does ridge keep?", answer: 0.2, distractors: [{ value: 0.4, feedback: "That is the ridge coefficient when the data coordinate is one. The retention factor uses σ squared in the numerator." }, { value: 0.25, feedback: "That is σ squared. Divide by σ squared plus the penalty." }], hints: ["Square 0.5 to get 0.25.", "Divide 0.25 by 1.25."], explanation: "The kept fraction is 0.25/(0.25 + 1) = 0.2." },
    { id: "ridge-diagonal-penalty", kind: "choice", title: "Locate the penalty in the equations", prompt: "What does λ add to the normal equations when all coefficients are penalized?", answer: "diagonal", options: [{ id: "diagonal", text: "λ times the identity on the left." }, { id: "rhs", text: "λ times the coefficient vector on the right with a positive sign.", feedback: "The penalty supplies extra left-side curvature. Its augmented targets are zero." }, { id: "all", text: "λ to every entry of the coefficient matrix.", feedback: "The extra rows are scaled unit vectors, so they only affect diagonal entries." }], hints: ["The added design rows are √λ times the identity.", "Compute their Gram matrix."], explanation: "The added rows supply λI to XᵀX." },
    { id: "ridge-mode-coefficient", kind: "number", unit: "number", tolerance: 1e-9, title: "Find the penalized coefficient", prompt: "For σ = 2, data coordinate z = 4, and λ = 1, what is the ridge coefficient?", answer: 1.6, distractors: [{ value: 2, feedback: "Two would be the unpenalized coefficient." }, { value: 0.8, feedback: "That is the retention fraction. Multiply it by the unpenalized coefficient two." }], hints: ["The numerator is 2 × 4.", "Divide by 2² + 1."], explanation: "The coefficient is 8/5 = 1.6." },
    { id: "ridge-zero-mode", kind: "choice", title: "Handle a direction the data cannot identify", prompt: "A coefficient direction has σ = 0. What does ridge with λ > 0 choose in that direction?", answer: "zero", options: [{ id: "zero", text: "A coefficient of zero." }, { id: "free", text: "Any coefficient, since the fit is unchanged.", feedback: "The fit is unchanged, but a nonzero coefficient still pays the penalty." }, { id: "one", text: "A coefficient of one." , feedback: "A nonzero coefficient incurs a cost without improving the residual." }], hints: ["The data term does not change in this direction.", "Minimize the squared penalty alone."], explanation: "Only zero achieves the smallest penalty in a direction that cannot change predictions." },
    { id: "ridge-centered-line", kind: "number", unit: "number", tolerance: 0, title: "Read a shrunken slope", prompt: "A centered feature has squared length 2 and unpenalized slope 4. What slope does λ = 2 give?", answer: 2, distractors: [{ value: 4, feedback: "That is the original slope. The penalty adds two to its denominator." }, { value: 1, feedback: "The kept fraction is one half, applied to slope four." }], hints: ["The original denominator is two and the new denominator is four.", "Multiply four by 2/4."], explanation: "The slope is halved, from four to two." },
    { id: "ridge-holdout-vs-train", kind: "choice", title: "Read a training and held-out comparison", prompt: "In a particular fit, adding a positive ridge penalty raises training squared error. What does that establish about held-out squared error?", answer: "unknown", options: [{ id: "unknown", text: "Held-out error could improve or worsen." }, { id: "worse", text: "Held-out error must rise as well.", feedback: "Shrinkage can reduce overfitting to noise in the training data." }, { id: "better", text: "Held-out error must fall.", feedback: "If training already reflects the signal accurately, shrinkage can move a prediction away from the truth." }], hints: ["Training observations may include noise.", "A smaller slope can either move toward or away from the unseen target."], explanation: "The training comparison alone does not determine the held-out result." },
  ],
  checklist: [
    { id: "write-ridge-objective", text: "I can write the training error and squared-coefficient penalty separately." },
    { id: "derive-ridge-equations", text: "I can use the augmented fit to derive the ridge equations." },
    { id: "compute-ridge-shrinkage", text: "I can compare the retention of strong, weak, and unobserved directions." },
    { id: "compare-ridge-errors", text: "I can explain how shrinkage affects training and held-out errors and what happens to an unpenalized intercept." },
  ],
  formulas: [
    { id: "ridge-objective", title: "Ridge squared-error objective", tex: tex`\|\mathbf y-X\boldsymbol\beta\|_2^2+\lambda\|\boldsymbol\beta\|_2^2`, plain: "Add lambda times squared coefficient length to the residual loss.", meaning: "Here no penalty acts on a separately fitted intercept.", keywords: "ridge objective L2 penalty coefficient regularization least squares" },
    { id: "ridge-equations", title: "Ridge normal equations", tex: tex`(X^\top X+\lambda I)\widehat{\boldsymbol\beta}=X^\top\mathbf y`, plain: "Add lambda to each penalized diagonal entry.", meaning: "With all coefficients penalized and positive lambda the solution is unique.", keywords: "ridge normal equation diagonal penalty solve" },
    { id: "ridge-singular-retention", title: "Ridge retention in a singular direction", tex: tex`f_i=\frac{\sigma_i^2}{\sigma_i^2+\lambda}`, plain: "This is the share of the unpenalized coefficient retained in a nonzero singular direction.", meaning: "At a fixed positive penalty, a smaller singular value retains a smaller share.", keywords: "ridge spectral shrinkage weak direction singular value retention" },
  ],
};
