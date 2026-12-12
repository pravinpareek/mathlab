const tex = String.raw;

export const lesson = {
  id: "w14-l04",
  summary: "Read changes in the gradient, compute curvature along a unit direction, and use the Hessian to classify stationary points when it can decide.",
  opening: "An optimizer reaches a point where every first-order direction has zero slope. Is it at the bottom of a bowl or at a saddle? The gradient is silent at that point. How the slope changes as you move away can tell the difference.",
  objectives: [
    "Assemble a Hessian from pure and mixed second partial derivatives.",
    "Compute the second derivative along a unit direction with a quadratic form.",
    "Use curvature signs to classify stationary points and recognize an inconclusive Hessian.",
  ],
  sections: [
    { id: "intuition", title: "Ask how the slope changes", minutes: 6 },
    { id: "explore", title: "Rotate curvature and probe flat directions", minutes: 9 },
    { id: "derivations", title: "Derive directional curvature and its sign test", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Evaluate a Hessian quadratic form", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A Hessian is the derivative of the gradient", text: "An entry on the diagonal measures how a coordinate slope changes along that same coordinate. An off-diagonal entry measures how that slope changes when another coordinate moves. If second partials are continuous nearby, the mixed entries agree." },
    { title: "A slice can bend differently as you turn", text: "A bowl bends up in every direction through its base. A saddle bends up along some slices and down along others. Axis slices alone can miss a mixed effect that appears only when both inputs change." },
    { title: "Flat to second order leaves open possibilities", text: "Even a zero second derivative along one direction can coexist with changes of fourth order or higher. A Hessian with a flat direction may need more information before you can classify a stationary point." },
  ],
  labs: ["rotate-curvature-slice", "compare-stationary-curvature"],
  derivations: [
    { title: "Differentiate the gradient components", steps: [
      { text: "For f(x, y) = x² + xy + 2y², start from the partials 2x + y and x + 4y. Differentiate the first partial with respect to each input for row one. Differentiate the second partial for row two.", math: tex`\begin{gathered}H_{ij}=\partial_j(\partial_i f)\\
        H=\begin{bmatrix}2&1\\1&4\end{bmatrix}\end{gathered}`, plain: "The pure second partials are two and four. Both mixed partials are one." },
      { text: "Restrict f to the straight line p + tu. One derivative with respect to t gives the gradient dotted with u. Differentiating that dot product once more changes the gradient according to H u while u stays constant.", math: tex`\begin{gathered}g(t)=f(\mathbf p+t\mathbf u)\\
        g''(0)=\mathbf u^\top H(\mathbf p)\mathbf u\end{gathered}`, plain: "Multiply the Hessian on the right and left by the same direction. With a unit vector, t measures signed distance." },
    ] },
    { title: "Use mixed curvature to distinguish slices", steps: [
      { text: "For f(x, y) = 2xy, both pure second partials are zero and both mixed partials are two. The directional expression is 4uₓuᵧ. Either axis makes it zero, while the two diagonals give opposite signs.", math: tex`\begin{gathered}H=\begin{bmatrix}0&2\\2&0\end{bmatrix}\\
        \mathbf u^\top H\mathbf u=4u_xu_y\end{gathered}`, plain: "All the curvature in this example comes from the mixed entries." },
      { text: "At a stationary point the linear change vanishes. To second order the change is one half of the directional curvature times t². For the mixed saddle each diagonal is a quadratic slice and this change is exact. Along (1, 1)/√2 the direction has curvature two and the output grows by t².", math: tex`\begin{gathered}g(t)-g(0)=\tfrac12 g''(0)t^2+o(t^2)\\
        g''(0)=2\text{ on }(1,1)/\sqrt2\end{gathered}`, plain: "At a stationary point the second-order term predicts the leading change when its coefficient is nonzero." },
    ] },
    { title: "Read the sign test and its boundary", steps: [
      { text: "For a twice continuously differentiable function at a stationary point, if every Hessian eigenvalue is positive, the quadratic term has a positive lower bound proportional to squared step length. It dominates the smaller-order error near the point, giving a strict local minimum. All negative eigenvalues give a strict local maximum. Both signs give nearby higher and lower values, a saddle.", math: tex`\begin{gathered}\lambda_i>0\ \forall i\Rightarrow\text{strict local min}\\
        \lambda_i<0\ \forall i\Rightarrow\text{strict local max}\end{gathered}`, plain: "First establish stationarity, then read the uniform upward or downward curvature from the Hessian eigenvalues." },
      { text: "At the origin, x² + y⁴ and x² − y⁴ share the Hessian diag(2, 0). Along the flat y direction their changes are t⁴ and −t⁴. The first is a strict local minimum. The second is a saddle because changes on the x axis are positive.", math: tex`H(0,0)=\begin{bmatrix}2&0\\0&0\end{bmatrix}`, plain: "A zero eigenvalue in a semidefinite Hessian can leave the classification undecided." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Distinguish a loss saddle from a flat minimum", scenario: "A toy loss surface near a stationary point is x² − y⁴.", steps: ["Its Hessian at the point has diagonal entries two and zero.", "A small x step raises the loss, while a small nonzero y step lowers it.", "The point is a saddle even though the Hessian has no negative eigenvalue there."] },
    { domain: "Technology", title: "Measure curvature of a two-axis calibration", scenario: "A model has Hessian rows (2, 1) and (1, 4). Probe along u = (1, 1)/√2.", steps: ["Compute H u = (3, 5)/√2.", "Dot with u to get (3 + 5)/2 = 4.", "The result includes both mixed entries and happens to match the y-axis curvature in this example."] },
    { domain: "Business", title: "Compare individual and joint adjustments", scenario: "The curved part of a planning model is xy. The pure second partials vanish.", steps: ["The mixed partials are one.", "Along (1, 1)/√2 the curvature is one.", "Along (1, −1)/√2 the curvature is minus one. Joint changes reveal the interaction."] },
    { domain: "Finance", title: "Read a toy directional risk curvature", scenario: "A hypothetical scenario-response model has Hessian diag(2, −2). Consider unit directions along the two axes.", steps: ["The first axis has curvature two.", "The second axis has curvature minus two.", "Along (1, 1)/√2, the two contributions cancel and the second-order curvature is zero."] },
  ],
  python: {
    file: "assets/python/local_curvature.py",
    description: "Compute the same quadratic form for axis and diagonal directions and compare two flat slices.",
    output: "Mixed saddle curvatures: axis 0, (1, 1) diagonal 2, (1, -1) diagonal -2\nFlat Hessian y curvature: 0\nAt y = 0.5: plus model 0.0625, minus model -0.0625",
    task: "Replace the mixed saddle’s Hessian by ((2, 1), (1, 4)) and compare the two diagonal results.",
    taskAnswer: "The (1, 1) diagonal gives 4. The (1, −1) diagonal gives 2.",
  },
  exercises: [
    { id: "hessian-mixed-entry", kind: "number", unit: "number", tolerance: 0, title: "Find a mixed partial", prompt: "For f(x, y) = x² + xy + 2y², what is the Hessian entry in row one, column two?", answer: 1, distractors: [{ value: 2, feedback: "Two is the pure x second partial. Differentiate the x partial with respect to y." }, { value: 4, feedback: "Four is the pure y second partial." }], hints: ["The first partial with respect to x is 2x + y.", "Differentiate it with respect to y."], explanation: "The mixed entry is the y derivative of 2x + y, which is one." },
    { id: "hessian-stationary-mixed", kind: "choice", title: "Classify opposite curvature signs", prompt: "At a stationary point a smooth function has a Hessian with one positive and one negative eigenvalue. What does that show?", answer: "saddle", options: [{ id: "saddle", text: "The point is a saddle." }, { id: "min", text: "The point is a strict local minimum.", feedback: "The negative direction gives nearby smaller values." }, { id: "max", text: "The point is a strict local maximum.", feedback: "The positive direction gives nearby larger values." }], hints: ["Compare the changes on the two eigenvector slices.", "Their leading terms have opposite signs."], explanation: "Nearby points occur on both sides of the stationary value." },
    { id: "hessian-diagonal-curvature", kind: "number", unit: "number", tolerance: 1e-9, title: "Evaluate the directional quadratic form", prompt: "For f(x, y) = 2xy, what is the second directional derivative along (1, 1)/√2?", answer: 2, distractors: [{ value: 4, feedback: "The components of the unit direction are each 1/√2. Their product is one half." }, { value: 0, feedback: "Zero is the curvature along an axis. A diagonal activates the mixed entries." }], hints: ["Use the directional formula 4uₓuᵧ.", "Multiply four by one half."], explanation: "The curvature is 4 × (1/2) = 2." },
    { id: "hessian-flat-inconclusive", kind: "choice", title: "Interpret a flat Hessian direction", prompt: "At a stationary point the Hessian is diag(2, 0). What does that alone establish about whether the point is a local minimum?", answer: "unknown", options: [{ id: "unknown", text: "The Hessian alone leaves the test inconclusive." }, { id: "minimum", text: "It guarantees a strict local minimum.", feedback: "A higher-order term can lower the value in the flat direction." }, { id: "saddle", text: "It guarantees a saddle.", feedback: "A flat second-order direction can still rise through a fourth-order term." }], hints: ["The second axis has zero second-order term.", "Compare x² + y⁴ with x² − y⁴."], explanation: "The zero eigenvalue leaves room for higher-order terms to decide." },
    { id: "hessian-axis-rate", kind: "number", unit: "number", tolerance: 0, title: "Select an axis curvature", prompt: "A Hessian has rows (2, 1) and (1, 4). What is uᵀHu for u = (0, 1)?", answer: 4, distractors: [{ value: 1, feedback: "That is a mixed entry. This direction varies just y." }, { value: 2, feedback: "Two is the curvature along x." }], hints: ["Multiplying by (0, 1) selects column two.", "The left dot product selects the second entry of that column."], explanation: "The result is H₂₂ = 4." },
    { id: "hessian-positive-stationary", kind: "choice", title: "Use the stationary-point condition", prompt: "A twice continuously differentiable function has zero gradient and strictly positive Hessian eigenvalues at p. What follows?", answer: "min", options: [{ id: "min", text: "p is a strict local minimum." }, { id: "global", text: "p must be the unique global minimum.", feedback: "The conditions describe behavior near p only." }, { id: "flat", text: "The function is constant near p.", feedback: "The positive quadratic term makes nearby values strictly higher." }], hints: ["All directions curve upward in the local quadratic model.", "The zero first-order term lets that quadratic term decide near p."], explanation: "The positive definite Hessian yields a strict local minimum at this stationary point." },
  ],
  checklist: [
    { id: "build-hessian", text: "I can compute pure and mixed entries of a Hessian." },
    { id: "evaluate-directional-curvature", text: "I can calculate a directional second derivative with uᵀHu." },
    { id: "classify-stationary-curvature", text: "I can use stationary-point and eigenvalue conditions to identify a local minimum, maximum, or saddle." },
    { id: "interpret-flat-second-order", text: "I can give examples where a flat Hessian direction requires higher-order information." },
  ],
  formulas: [
    { id: "hessian-gradient-derivative", title: "Hessian from second partials", tex: tex`H_{ij}=\partial_j(\partial_i f)`, plain: "Differentiate gradient entry i with respect to input j.", meaning: "The matrix is symmetric with continuous second partials near the point.", keywords: "Hessian second partial mixed curvature Jacobian gradient" },
    { id: "hessian-directional-curvature", title: "Directional second derivative", tex: tex`D^2_{\mathbf u}f=\mathbf u^\top H\mathbf u`, plain: "Evaluate the Hessian quadratic form in a unit direction.", meaning: "The off-diagonal terms can affect diagonal directions even when the axis curvatures vanish.", keywords: "quadratic form directional curvature Hessian second derivative" },
    { id: "hessian-stationary-sign-test", title: "Hessian sign test at a stationary point", tex: tex`\begin{gathered}\nabla f=0\\
        \lambda_i(H)>0\ \forall i\Rightarrow\text{strict local min}\end{gathered}`, plain: "A positive definite Hessian certifies a strict local minimum at a stationary point.", meaning: "For a twice continuously differentiable function at an interior stationary point, all negative eigenvalues certify a strict local maximum. Both signs give a saddle. A semidefinite case can be inconclusive.", keywords: "stationary point second derivative test Hessian eigenvalues saddle" },
  ],
};
