const tex = String.raw;

export const lesson = {
  id: "w11-l02",
  summary: "Find the closest prediction in the design’s column space, derive the normal equations, and check a fit using residual dot products.",
  opening: "A line fitted to three measured points can miss all three. What makes one imperfect fit better than the others? Compare their prediction vectors in observation space, where the residual is the direct displacement from prediction to data.",
  objectives: [
    "Distinguish a residual vector from the squared loss used to judge a fit.",
    "Derive the normal equations from perpendicularity to every design column.",
    "Solve a small line fit and check its residuals, including the mean rule for an intercept.",
  ],
  sections: [
    { id: "intuition", title: "Work in observation space", minutes: 6 },
    { id: "explore", title: "Move a trial fit and check orthogonality", minutes: 9 },
    { id: "derivations", title: "Derive and solve the normal equations", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Check a least-squares line in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Every coefficient vector produces a prediction vector", text: "For n observations and p model coefficients, the design X has n rows and p columns. Each coefficient weights one design column. The set of predictions is the column space, which can be smaller than the full n-dimensional observation space." },
    { title: "The residual keeps a sign for each observation", text: "Subtract predictions from observations. A positive residual means a prediction was low. Squaring every residual and summing gives the squared Euclidean distance, which prevents positive and negative errors from canceling." },
    { title: "Any leftover along the model space can be removed", text: "If the residual contains a component in a design direction, changing the relevant coefficient can improve the prediction. At the closest fit, the remaining residual is perpendicular to all design columns." },
  ],
  labs: ["explore-constant-projection", "explore-residual-checks"],
  derivations: [
    { title: "Translate the right-angle condition into equations", steps: [
      { text: "A model prediction takes the form Xβ. Let β̂ produce a closest prediction. Its residual r must have zero dot product with each column of X. Stacking the dot products gives one equation for each coefficient.", math: tex`\begin{gathered}\mathbf r=\mathbf y-X\widehat{\boldsymbol\beta}\\X^\top\mathbf r=\mathbf 0\end{gathered}`, plain: "The residual is observation minus fit, and each design column has zero dot product with it." },
      { text: "Distribute X transpose and move the term with β̂ to the other side. These are the normal equations. Here normal refers to being perpendicular to the column space.", math: tex`(X^\top X)\widehat{\boldsymbol\beta}=X^\top\mathbf y`, plain: "Multiply each design column against the others and against the observations to form the normal equations." },
    ] },
    { title: "Show that the test is sufficient", steps: [
      { text: "Any other β changes the fitted vector by d = X(β − β̂), a member of the column space. The trial residual is r − d. If X transpose times r is zero, r has zero dot product with d. Hence the squared errors satisfy Pythagoras.", math: tex`\begin{gathered}\mathbf d=X(\boldsymbol\beta-\widehat{\boldsymbol\beta})\\
        \|\mathbf r-\mathbf d\|_2^2=\|\mathbf r\|_2^2+\|\mathbf d\|_2^2\end{gathered}`, plain: "Compared with the orthogonal fit, any other prediction adds the squared length of its change inside the fit space." },
      { text: "The prediction is unique because the extra squared length is strictly positive for a different prediction vector. If the columns of X are dependent, distinct coefficient vectors may produce the same prediction. If the columns are independent, X transpose X is invertible because its quadratic form is positive for every nonzero z.", math: tex`\mathbf z^\top X^\top X\mathbf z=\|X\mathbf z\|_2^2`, plain: "The quadratic form is strictly positive for nonzero z exactly when X has independent columns." },
    ] },
    { title: "Fit a line with a constant column", steps: [
      { text: "Use inputs 0, 1, 2 and observations 1, 3, 2. The design rows are (1, xᵢ). The first normal equation comes from the constant column and the second from the input column. Subtracting the first equation from the second yields 2β₁ = 1, so β₁ = 0.5 and β₀ = 1.5.", math: tex`\begin{gathered}3\beta_0+3\beta_1=6\\3\beta_0+5\beta_1=7\end{gathered}`, plain: "Solve the two normal equations to get intercept one and a half and slope one half." },
      { text: "The fitted values are (1.5, 2, 2.5), leaving residual (−0.5, 1, −0.5). The residual sum and its dot product with (0, 1, 2) both vanish. In any ordinary least-squares fit with an intercept the constant column makes the residuals sum to zero. In an intercept-only fit the prediction is the mean.", math: tex`\begin{gathered}\sum_i r_i=0,\quad \sum_i x_i r_i=0\\
        (-0.5)^2+1^2+(-0.5)^2=1.5\end{gathered}`, plain: "The residual is perpendicular to both design columns and its squared length is 1.5." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Fit a constant baseline", scenario: "A model must use a single prediction for targets 2, 4, and 6.", steps: ["The constant column is all ones, so the residual sum must be zero.", "The mean prediction is 4. The residuals are (−2, 0, 2).", "The minimum squared error is 4 + 0 + 4 = 8."] },
    { domain: "Technology", title: "Check a sensor calibration line", scenario: "The reference inputs 0, 1, 2 yield readings 1, 3, 2.", steps: ["The least-squares line is 1.5 + 0.5x.", "The residual is (−0.5, 1, −0.5). Its sum is zero.", "Its dot product with the input column is 0 + 1 − 1 = 0. Both normal-equation checks pass."] },
    { domain: "Business", title: "Compare two trial forecasts by squared error", scenario: "Observed demand is (2, 4). A planner chooses a constant forecast.", steps: ["Forecast 2 gives residual (0, 2) and squared error 4.", "Forecast 3 gives residual (−1, 1) and squared error 2.", "The second forecast meets the constant-column condition because its residual sum is zero."] },
    { domain: "Finance", title: "Read a toy factor fit", scenario: "Toy factor moves of (−1, 0, 1) and responses (0, 2, 2) are modeled with an intercept and slope.", steps: ["The moves sum to zero, so the intercept is the mean response, 4/3.", "Dot the moves with the responses to get 2. Their squared length is 2, so the slope is 1.", "The residual is (−1/3, 2/3, −1/3). Both its sum and its dot product with the moves are zero."] },
  ],
  python: {
    file: "assets/python/least_squares_projection.py",
    description: "Solve the two normal equations of a line fit and check the resulting residual dot products.",
    output: "Intercept and slope = (1.5, 0.5)\nResidual = (-0.5, 1.0, -0.5)\nResidual dot products = (0.0, 0.0)\nSquared error = 1.5",
    task: "Replace the readings (1, 3, 2) with (1, 2, 3) and rerun the checks.",
    taskAnswer: "The fit is 1 + x and all residuals are zero.",
  },
  exercises: [
    { id: "constant-fit-mean", kind: "number", unit: "number", tolerance: 0, title: "Fit a constant", prompt: "What constant minimizes squared error for observations 2 and 4?", answer: 3, distractors: [{ value: 2, feedback: "That fits only the first point exactly. The residual sum stays positive." }, { value: 6, feedback: "Six is the total. Divide by the two observations." }], hints: ["The intercept-only residuals must sum to zero.", "Solve (2 − c) + (4 − c) = 0."], explanation: "The mean is 3, leaving residuals −1 and 1." },
    { id: "normal-residual-test", kind: "choice", title: "Check optimal residuals", prompt: "What is the geometric test for an ordinary least-squares prediction?", answer: "perpendicular", options: [{ id: "perpendicular", text: "The residual is perpendicular to every design column." }, { id: "zero", text: "Every residual component must be zero.", feedback: "The data may lie outside the column space. Only the component along that space must vanish." }, { id: "parallel", text: "The residual is parallel to every design column.", feedback: "A leftover along a design direction can be removed by changing the prediction." }], hints: ["A trial fit is a vector in the column space.", "Think about the closest point in that space."], explanation: "An orthogonal residual has no component that the model can improve." },
    { id: "fit-squared-error", kind: "number", unit: "number", tolerance: 0, title: "Compute squared loss", prompt: "For residuals (−0.5, 1, −0.5), what is the sum of squared errors?", answer: 1.5, distractors: [{ value: 0, feedback: "Zero is the signed residual sum. Square each residual before adding." }, { value: 2, feedback: "Two is the sum of absolute residuals. Use squares." }], hints: ["Square every component separately.", "Add 0.25, 1, and 0.25."], explanation: "The squared error is 1.5." },
    { id: "choose-normal-equations", kind: "choice", title: "Identify the normal equations", prompt: "Which equation follows from Xᵀ(y − Xβ) = 0?", answer: "normal", options: [{ id: "normal", text: "XᵀXβ = Xᵀy" }, { id: "exact", text: "Xβ = y", feedback: "A closest fit can leave a nonzero residual outside the design span." }, { id: "swap", text: "XXᵀβ = Xᵀy", feedback: "Distribute the left factor Xᵀ across both terms without reversing matrix order." }], hints: ["Expand the matrix product in the residual condition.", "Move XᵀXβ to the other side."], explanation: "Distributing gives Xᵀy − XᵀXβ = 0." },
    { id: "residual-dot-with-x", kind: "number", unit: "number", tolerance: 0, title: "Check the input column", prompt: "Dot the residual (−0.5, 1, −0.5) with the input column (0, 1, 2). What is the result?", answer: 0, distractors: [{ value: 1, feedback: "The third term is 2 × (−0.5) = −1 and cancels the second term." }], hints: ["Multiply corresponding coordinates.", "Add 0, 1, and −1."], explanation: "Their dot product is zero, which checks the slope direction." },
    { id: "dependent-fit-coefficients", kind: "choice", title: "Distinguish predictions and coefficients", prompt: "If two design columns are identical, what can least squares determine uniquely?", answer: "prediction", options: [{ id: "prediction", text: "The fitted prediction vector." }, { id: "coefficients", text: "Each individual coefficient on the identical columns.", feedback: "You can shift weight from one identical column to the other without changing the prediction." }, { id: "none", text: "No closest prediction exists.", feedback: "The prediction space is still a subspace. The closest vector in that space exists and is unique." }], hints: ["Redistribute weight between the two identical columns.", "Does the predicted output change?"], explanation: "The same unique projection can be represented by many coefficient vectors when there is a redundant column." },
  ],
  checklist: [
    { id: "identify-fit-space", text: "I can describe the prediction space as the span of the design columns." },
    { id: "calculate-residual-sse", text: "I can compute signed residuals and the sum of their squares." },
    { id: "derive-fit-normal-equations", text: "I can derive the normal equations from residual orthogonality." },
    { id: "verify-least-squares-fit", text: "I can verify a fit and explain how column dependence affects coefficient uniqueness." },
  ],
  formulas: [
    { id: "ordinary-least-squares-loss", title: "Ordinary least-squares loss", tex: tex`\mathrm{SSE}=\|\mathbf y-X\boldsymbol\beta\|_2^2`, plain: "Sum the squared observation-minus-prediction differences.", meaning: "In observation space this is the squared distance from the data to the prediction.", keywords: "OLS least squares sum squared errors objective residual loss" },
    { id: "ordinary-normal-equations", title: "Normal equations for least squares", tex: tex`\begin{gathered}X^\top\mathbf r=\mathbf0\\
        (X^\top X)\widehat{\boldsymbol\beta}=X^\top\mathbf y\end{gathered}`, plain: "Test orthogonality to every design column, then write the resulting equations for coefficients.", meaning: "With independent columns the estimated coefficients are unique.", keywords: "least squares normal equation projection orthogonality gradient" },
    { id: "intercept-only-mean", title: "Mean as the best constant fit", tex: tex`\widehat c=\frac{1}{n}\sum_i y_i`, plain: "For a constant-only model the squared error is minimized by the arithmetic mean.", meaning: "Its signed residuals sum to zero.", keywords: "intercept only mean constant prediction residual normal equation" },
  ],
};
