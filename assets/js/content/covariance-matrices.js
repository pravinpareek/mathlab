const tex = String.raw;

export const lesson = {
  id: "w11-l03",
  summary: "Measure how centered variables move together and read the variance of a weighted sum from their covariance matrix.",
  opening: "Two service queues have identical day-to-day variability. Their combined demand can still be steady or volatile depending on whether their busy days coincide. The pairing of observations supplies information that neither variance contains by itself.",
  objectives: [
    "Compute covariance from paired centered observations and identify its sign and units.",
    "Form a symmetric covariance matrix and interpret its diagonal and off-diagonal entries.",
    "Compute the variance of a weighted combination and explain the covariance contribution.",
  ],
  sections: [
    { id: "intuition", title: "Watch which deviations occur together", minutes: 6 },
    { id: "explore", title: "Rearrange pairs and vary combination weights", minutes: 9 },
    { id: "derivations", title: "Derive the covariance matrix and combination variance", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Build a covariance matrix in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Subtract the mean before comparing a pair", text: "A pair of deviations contributes positively when both values are above their means or both are below. It contributes negatively when their deviations have opposite signs. Covariance sums those signed products and applies a chosen denominator." },
    { title: "The matrix keeps all pairwise covariances", text: "On the diagonal a variable is paired with itself, giving its variance. Off-diagonal entries measure paired movement between different variables. The order of multiplication inside each product gives the same value when the pair is reversed, so the matrix is symmetric." },
    { title: "Units and weights both matter", text: "Covariance has the product of the variables’ units. Correlation divides by both standard deviations to remove those units, provided both are positive. When adding weighted variables, a positive covariance raises variance for positive weights. Reversing one weight reverses the sign of its cross-term." },
  ],
  labs: ["explore-paired-covariance", "explore-combination-variance"],
  derivations: [
    { title: "Multiply centered pairs", steps: [
      { text: "Subtract the mean of each variable, then multiply paired deviations. For the complete set of n equally weighted cases, divide by n. For the usual sample estimate of population covariance with n ≥ 2 paired, independent and identically distributed observations with finite variances, divide by n − 1. Use the same convention for variances and covariances.", math: tex`\begin{gathered}\widetilde x_i=x_i-\bar x,\quad \widetilde y_i=y_i-\bar y\\
        s_{xy}=\frac{\sum_i\widetilde x_i\widetilde y_i}{n-1}\end{gathered}`, plain: "Multiply corresponding centered values. Divide by n minus one for sample covariance." },
      { text: "For paired values (−2, −2), (−1, −1), (0, 0), (1, 1), and (2, 2), the means are zero and the product sum is 10. Sample covariance is 2.5. Reversing y gives −2.5. Adding the same constant to every y also adds it to the mean and leaves centered values unchanged.", math: tex`(y_i+c)-(\bar y+c)=y_i-\bar y`, plain: "Shifting a whole variable changes its mean and raw values by the same amount, leaving the covariance unchanged." },
    ] },
    { title: "Collect the products into one matrix", steps: [
      { text: "With observations in rows, center each column to form C. Entry i, j of C transpose C is the dot product of the centered columns i and j. Divide the whole matrix by the chosen denominator.", math: tex`S=\frac{C^\top C}{n-1}`, plain: "Sample covariance is the centered Gram matrix divided by n minus one." },
      { text: "The dot product is symmetric. When i = j, its terms are squared deviations. For example, combining variances 4 and 9 with covariance 3 gives the matrix shown. The correlation is 3 divided by 2 × 3, or 0.5.", math: tex`\begin{gathered}S=\begin{bmatrix}4&3\\3&9\end{bmatrix}\\
        \operatorname{corr}(X,Y)=\frac{3}{\sqrt4\sqrt9}\end{gathered}`, plain: "The diagonal stores the two variances. Both off-diagonal entries store the same covariance." },
    ] },
    { title: "Expand the variance of a weighted sum", steps: [
      { text: "The centered combination for weights w is the vector Cw. Its squared length divided by the covariance denominator is the variance. Regrouping the matrix products gives w transpose S w.", math: tex`\begin{gathered}\operatorname{Var}(C\mathbf w)
        =\frac{\|C\mathbf w\|_2^2}{n-1}\\
        =\mathbf w^\top S\mathbf w\end{gathered}`, plain: "The variance of the combination equals its quadratic form with the covariance matrix, using the same sample denominator." },
      { text: "For two coordinates, expand the quadratic form. The covariance appears twice because there are two matching off-diagonal entries. With equal weights and variances 4 and 9, covariance 3 contributes 1.5 on top of the variance terms 1 and 2.25. The total is 4.75.", math: tex`\begin{gathered}\operatorname{Var}(aX+bY)=a^2s_X^2+b^2s_Y^2\\
        {}+2ab\,s_{XY}\end{gathered}`, plain: "Square each weight for its variance term and multiply the two weights with twice the covariance for the cross-term." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Recognize nonlinear structure with zero covariance", scenario: "A feature takes values −1, 0, and 1. A second feature is its square, with values 1, 0, and 1.", steps: ["The first feature has mean zero and the second has mean 2/3.", "The centered cross-products are −1/3, 0, and 1/3, giving covariance zero.", "The second feature is still determined by the first. Zero covariance alone does not establish independence."] },
    { domain: "Technology", title: "Combine two noisy measurements", scenario: "Two comparable sensors have variances 4 and 9 in squared sensor units and covariance 3. Their readings receive equal weights.", steps: ["The separate variance terms are 1 and 2.25.", "The covariance contribution is 2 × 0.5 × 0.5 × 3 = 1.5.", "The combined reading has variance 4.75 in squared sensor units."] },
    { domain: "Business", title: "Aggregate two demand streams", scenario: "Two queues have daily demand variances 4 and 9, with covariance −2. The staffing model uses total demand.", steps: ["The total uses weights (1, 1).", "The separate contributions are 4 and 9 with a covariance contribution of −4.", "Total variance is 9. Demand in one queue tends to offset part of the other queue’s variation."] },
    { domain: "Finance", title: "Compare hypothetical return combinations", scenario: "Two toy return series each have variance 1 in squared percentage points. Use weights (0.5, 0.5).", steps: ["The diagonal terms total 0.5.", "If their covariance is 1, the cross-term adds 0.5, making variance 1.", "If covariance is −1, the cross-term subtracts 0.5, making variance zero in this toy model."] },
  ],
  python: {
    file: "assets/python/covariance_matrix.py",
    description: "Center paired data, compute both normalizations, and apply weights to a supplied covariance matrix.",
    output: "Sample covariance = ((2.5, 2.5), (2.5, 2.5))\nPopulation covariance = ((2.0, 2.0), (2.0, 2.0))\nWeighted variance from matrix = 4.75",
    task: "Multiply each y value by −1 before computing the two covariance matrices.",
    taskAnswer: "The diagonals stay the same. The sample off-diagonals become −2.5 and the population off-diagonals become −2.",
  },
  exercises: [
    { id: "sample-cov-pairs", kind: "number", unit: "number", tolerance: 0, title: "Compute sample covariance", prompt: "The paired observations are (−1, −2), (0, 0), and (1, 2). What is their sample covariance?", answer: 2, distractors: [{ value: 4, feedback: "Four is the sum of centered products. Divide by n − 1." }, { value: -2, feedback: "Each nonzero pair shares the same sign, so the covariance is positive." }], hints: ["Both means are zero. Sum the three products.", "Divide the sum of four by two."], explanation: "The sample covariance is (2 + 0 + 2)/(3 − 1) = 2." },
    { id: "covariance-shift-rule", kind: "choice", title: "Shift every observation of one variable", prompt: "What happens to covariance when 4 is added to every y measurement?", answer: "same", options: [{ id: "same", text: "It stays the same." }, { id: "up", text: "It increases by 4.", feedback: "The y mean also increases by four, leaving deviations unchanged." }, { id: "zero", text: "It becomes zero.", feedback: "The pairing and all centered products are unchanged." }], hints: ["The y mean shifts by the same amount.", "Compare each value minus its mean before and after."], explanation: "The added constant cancels during centering." },
    { id: "covariance-off-diagonal", kind: "number", unit: "number", tolerance: 0, title: "Use matrix symmetry", prompt: "The upper-right entry of a two-variable covariance matrix is −3. What is the lower-left entry?", answer: -3, distractors: [{ value: 3, feedback: "Reversing the order of the variables does not change the product or its sign." }, { value: 0, feedback: "The two entries represent the same paired covariance." }], hints: ["Each entry uses the same paired deviations.", "The order of multiplication does not change the product."], explanation: "The matrix is symmetric, so both entries equal −3." },
    { id: "uncorrelated-dependence", kind: "choice", title: "Interpret zero covariance", prompt: "What can zero sample covariance establish on its own?", answer: "cancel", options: [{ id: "cancel", text: "The centered cross-products sum to zero." }, { id: "independent", text: "The variables must be independent.", feedback: "A variable and its square can have zero covariance while one determines the other." }, { id: "constant", text: "Both variables must be constant.", feedback: "Nonconstant variables can have canceling centered products." }], hints: ["Read the numerator of the covariance formula.", "Positive and negative products can cancel."], explanation: "Zero sample covariance means the centered cross-products in the sample sum to zero. It can occur with nonlinear dependence." },
    { id: "weighted-variance-with-cov", kind: "number", unit: "number", tolerance: 0, title: "Include both covariance entries", prompt: "Two variables have variances 4 and 9 and covariance 3. What is the variance of their equally weighted average?", answer: 4.75, distractors: [{ value: 3.25, feedback: "That is the sum of the diagonal terms. Include the cross-term from both covariance entries." }, { value: 4, feedback: "The cross-term is 2 × 0.5 × 0.5 × 3 = 1.5." }], hints: ["The diagonal terms are 1 and 2.25.", "Add 2 × 0.5 × 0.5 × 3."], explanation: "Add 1 + 2.25 + 1.5 to get 4.75." },
    { id: "covariance-correlation-zero-variance", kind: "choice", title: "Handle a constant variable", prompt: "X has positive variance and Y is constant. What is the correlation of X and Y?", answer: "undefined", options: [{ id: "undefined", text: "Undefined" }, { id: "zero", text: "Zero", feedback: "Covariance is zero, but the correlation formula would divide by a zero standard deviation." }, { id: "one", text: "One", feedback: "A constant variable has zero deviation in every row, so there is no direction to normalize." }], hints: ["The standard deviation of Y is zero.", "Correlation divides by both standard deviations."], explanation: "Correlation requires positive standard deviation in each variable." },
  ],
  checklist: [
    { id: "center-paired-covariance", text: "I can center paired observations and compute covariance with a stated denominator." },
    { id: "read-covariance-matrix", text: "I can identify variances and covariances in a symmetric matrix." },
    { id: "interpret-covariance-units", text: "I can state covariance units and decide when correlation is defined." },
    { id: "combine-variances", text: "I can calculate a combination variance and interpret its cross-term." },
  ],
  formulas: [
    { id: "sample-covariance-matrix", title: "Covariance matrix from centered data", tex: tex`S=\frac{C^\top C}{n-1}`, plain: "Compute dot products of centered columns, using n minus one for a sample estimate.", meaning: "Using n gives the covariance of the observed rows treated as an equally weighted population.", keywords: "sample population covariance centered data gram matrix" },
    { id: "covariance-correlation-normalization", title: "Correlation from covariance", tex: tex`\rho_{XY}=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}`, plain: "Divide covariance by the product of the standard deviations.", meaning: "Use the same moment convention throughout. Both standard deviations must be positive.", keywords: "correlation standardized covariance normalization units" },
    { id: "variance-weighted-combination", title: "Variance of a weighted combination", tex: tex`\operatorname{Var}(\mathbf w^\top\mathbf X)=\mathbf w^\top S\mathbf w`, plain: "Apply the covariance matrix to the weights and take the dot product with the same weights.", meaning: "Off-diagonal covariances contribute alongside the separate variance terms.", keywords: "quadratic form variance weighted sum covariance portfolio aggregation" },
  ],
};
