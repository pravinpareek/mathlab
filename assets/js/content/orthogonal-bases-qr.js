const tex = String.raw;

export const lesson = {
  id: "w11-l01",
  summary: "Read coordinates with dot products, build orthonormal columns, and use QR to fit an overdetermined system.",
  opening: "Two feature columns both move predictions in much the same direction. Can you replace them with two perpendicular directions that produce exactly the same set of predictions? QR gives those directions and records how to rebuild the original columns.",
  objectives: [
    "Resolve coordinates in an orthonormal basis and reconstruct the projection onto its span.",
    "Build a thin QR factorization for independent columns and read its triangular structure.",
    "Solve a small least-squares problem by projecting and back-substituting.",
  ],
  sections: [
    { id: "intuition", title: "Read coordinates without mixing directions", minutes: 6 },
    { id: "explore", title: "Build an orthogonal direction and fit a line", minutes: 9 },
    { id: "derivations", title: "Derive Gram–Schmidt and a QR fit", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Factor and solve in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Perpendicular directions separate coordinates", text: "In an orthonormal set, every direction has length one and different directions have dot product zero. Taking the dot product with one direction measures just its contribution. A perpendicular residual contributes zero to all such measurements." },
    { title: "Remove overlap before adding another direction", text: "Start from the first column and normalize it. For each later column, subtract everything already explained by the previous directions, then normalize what remains. A zero residual means this column supplies no additional direction." },
    { title: "QR keeps the same column span", text: "For an m × n matrix A with independent columns, thin Q has n orthonormal columns and R is n × n upper triangular. A = QR. The columns of Q describe the reachable space. R converts weights on the original columns to coordinates in Q." },
  ],
  labs: ["build-orthogonal-basis", "fit-with-qr"],
  derivations: [
    { title: "Read a coordinate by taking one dot product", steps: [
      { text: "Suppose v is a combination of orthonormal vectors qᵢ. Take its dot product with qⱼ. Every term with i different from j vanishes, and the jth term is its coefficient times one.", math: tex`\begin{gathered}\mathbf v=\sum_i c_i\mathbf q_i\\\mathbf q_j^\top\mathbf v=c_j\end{gathered}`, plain: "Dotting with q j returns coordinate j because the directions have unit length and are mutually perpendicular." },
      { text: "For any target y, choose the same dot products as coordinates. Subtract the reconstruction from y and take its dot product with each qⱼ. Each difference is zero, so the reconstruction is the orthogonal projection onto the column span of Q.", math: tex`\begin{gathered}Q^\top Q=I\\\widehat{\mathbf y}=Q(Q^\top\mathbf y)\end{gathered}`, plain: "Find coordinates in Q with its transpose. Multiplying by Q gives the projection back in observation space." },
    ] },
    { title: "Build each orthonormal direction in order", steps: [
      { text: "For column j, store the coordinates along the earlier unit directions as rᵢⱼ. Subtract their contributions. The leftover has zero dot product with all earlier directions. Normalize it if its length is positive.", math: tex`\begin{gathered}r_{ij}=\mathbf q_i^\top\mathbf a_j\quad(i<j)\\
        \mathbf u_j=\mathbf a_j-\sum_{i<j}r_{ij}\mathbf q_i\\
        r_{jj}=\|\mathbf u_j\|_2,\quad\mathbf q_j=\mathbf u_j/r_{jj}\end{gathered}`, plain: "Remove the earlier projections, then divide the remaining column by its length. Record all coefficients in R." },
      { text: "Putting the removed components back yields the original column using only q₁ through qⱼ. That is why entries below the diagonal in R are zero. In exact arithmetic independent columns give nonzero residual lengths. The teaching code subtracts projections one at a time and treats residuals at roundoff scale as dependent.", math: tex`\mathbf a_j=\sum_{i\le j}r_{ij}\mathbf q_i`, plain: "Column j of A is rebuilt from the first j columns of Q. This makes R upper triangular." },
    ] },
    { title: "Fit first in Q coordinates and then recover the model weights", steps: [
      { text: "To minimize squared error, project y onto the span of A, which is the span of Q. The best fit has coordinates Qᵀy in Q. Since Aβ = Q(Rβ), the original weights solve a triangular system.", math: tex`R\widehat{\boldsymbol\beta}=Q^\top\mathbf y`, plain: "Project the observations into Q coordinates, then solve the triangular system for the original coefficients." },
      { text: "With rows (1, 0), (1, 1), (1, 2) and observations (1, 1, 4), q₁ is (1, 1, 1)/√3 and q₂ is (−1, 0, 1)/√2. The last equation gives β₁ = (3/√2)/√2 = 1.5. The first gives β₀ + β₁ = 2. The fitted line is 0.5 + 1.5x, with residual (0.5, −1, 0.5) and squared error 1.5.", math: tex`\begin{gathered}R=\begin{bmatrix}\sqrt3&\sqrt3\\0&\sqrt2\end{bmatrix}\\
        Q^\top\mathbf y=(2\sqrt3,3/\sqrt2)^\top\end{gathered}`, plain: "Back-substitution gives slope 1.5 and intercept 0.5 for the three observations." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Keep one independent feature direction", scenario: "Two training feature columns are (1, 1, 0) and (2, 2, 0).", steps: ["Normalize the first to (1, 1, 0)/√2.", "The second equals twice the first, so subtracting its projection leaves zero.", "Those two features have a one-dimensional prediction space. Their separate weights cannot be inferred from predictions alone."] },
    { domain: "Technology", title: "Resolve a sensor direction in a rotated frame", scenario: "A vector (3, 1) is expressed in the orthonormal directions (1, 1)/√2 and (1, −1)/√2.", steps: ["The first dot product is 4/√2 = 2√2.", "The second is 2/√2 = √2.", "Multiplying those coordinates by the two direction vectors gives (2, 2) + (1, −1) = (3, 1)."] },
    { domain: "Business", title: "Fit a workload trend with three measurements", scenario: "At equally spaced periods 0, 1, and 2, observe workloads 1, 1, and 4.", steps: ["The design has a constant column and a time column.", "QR separates the average level from centered time. The fit is 0.5 + 1.5 times the period.", "The fitted observations (0.5, 2, 3.5) leave squared error 0.25 + 1 + 0.25 = 1.5."] },
    { domain: "Finance", title: "Separate overlap between two toy risk directions", scenario: "Two scenario columns are (2, 0) and (1, 3) in common exposure units.", steps: ["The first unit direction is (1, 0). The second column contributes (1, 0) along it.", "Removing this part leaves (0, 3), giving the perpendicular direction (0, 1).", "Here Q is the identity and R has rows (2, 1) and (0, 3). The original exposures can be reconstructed exactly."] },
  ],
  python: {
    file: "assets/python/matrix_qr.py",
    description: "Use modified Gram–Schmidt and back-substitution on a two-column line fit.",
    output: "Intercept and slope = (0.5, 1.5)\nFitted values = (0.5, 2.0, 3.5)\nResidual = (0.5, -1.0, 0.5)\nSquared error = 1.5",
    task: "Change the middle observation to 2.5. Check whether the slope changes.",
    taskAnswer: "All three observations then lie on the line with intercept 1 and slope 1.5. Squared error is zero up to floating-point roundoff.",
  },
  exercises: [
    { id: "orthonormal-coordinate", kind: "number", unit: "number", tolerance: 0, title: "Read one coordinate", prompt: "What is the coordinate of v = (3, −2) along the unit vector (0, 1) in the standard orthonormal basis?", answer: -2, distractors: [{ value: 2, feedback: "Keep the sign of the dot product with the upward unit vector." }, { value: 3, feedback: "That is the coefficient along the horizontal direction." }], hints: ["Take the dot product with (0, 1).", "Add 0 × 3 and 1 × (−2)."], explanation: "The standard vertical coordinate is the dot product, −2." },
    { id: "gram-schmidt-residual", kind: "choice", title: "Remove overlap", prompt: "The projection of a₂ = (2, 0) onto a₁ = (1, 1) is (1, 1). What is the residual before normalization?", answer: "residual", options: [{ id: "residual", text: "(1, −1)" }, { id: "projection", text: "(1, 1)", feedback: "That is the part to remove. The residual is what remains after subtraction." }, { id: "reverse", text: "(−1, 1)", feedback: "Subtract the projection from a₂ in that order." }], hints: ["Use a₂ minus its projection.", "Subtract the x and y coordinates separately."], explanation: "The residual (1, −1) is perpendicular to (1, 1)." },
    { id: "r-subdiagonal", kind: "number", unit: "number", tolerance: 0, title: "Read triangular structure", prompt: "What is entry r₂₁ in R for a two-column thin QR factorization?", answer: 0, distractors: [{ value: 1, feedback: "The first column of A is rebuilt from the first direction alone. It needs no second direction." }], hints: ["Row two and column one lie below the diagonal.", "The first column was processed before q₂ was built."], explanation: "R is upper triangular, so the entry below its diagonal is zero." },
    { id: "qr-dependent-column", kind: "choice", title: "Recognize a dependent column", prompt: "At a Gram–Schmidt step, the exact residual is zero. What follows?", answer: "dependent", options: [{ id: "dependent", text: "The column is already in the earlier span." }, { id: "normalize", text: "The zero vector becomes the next unit direction.", feedback: "Normalizing would divide by zero. The residual cannot provide a unit direction." }, { id: "perpendicular", text: "The original column is a new perpendicular direction.", feedback: "If it were nonzero and perpendicular to the earlier directions, the residual would equal that original column." }], hints: ["What remains after subtracting the earlier contributions?", "If nothing remains, the contributions already reconstruct the column."], explanation: "A zero residual means the previous directions explain the whole column." },
    { id: "triangular-slope", kind: "number", unit: "number", tolerance: 1e-9, title: "Back-substitute for the slope", prompt: "The last equation in a QR fit is √2 times the slope = 3/√2. What is the slope?", answer: 1.5, distractors: [{ value: 3, feedback: "Dividing once more by √2 leaves 3 divided by 2." }, { value: 0.5, feedback: "That is the intercept in the worked fit. Solve the last equation for slope first." }], hints: ["Divide both sides by √2.", "The denominator becomes √2 × √2."], explanation: "The slope is 3/2 = 1.5." },
    { id: "qr-projection-coordinates", kind: "choice", title: "Choose the projection in observation space", prompt: "Q has orthonormal columns. Which expression is the projection of y onto their span?", answer: "projection", options: [{ id: "projection", text: "Q(Qᵀy)" }, { id: "coordinates", text: "Qᵀy", feedback: "Those are the coordinates in Q. Multiply them by Q to reconstruct the projected vector." }, { id: "identity", text: "y for every y", feedback: "A thin Q may span only a subspace. The component outside that span remains as a residual." }], hints: ["First take dot products with the columns.", "Then rebuild the vector using those columns."], explanation: "Qᵀy gives coordinates and Q multiplies them back into the original observation space." },
  ],
  checklist: [
    { id: "read-orthonormal-coordinate", text: "I can find coordinates by taking dot products with orthonormal directions." },
    { id: "orthogonalize-a-column", text: "I can remove previous projections and normalize a nonzero residual." },
    { id: "identify-qr-shapes", text: "I can explain the shapes of Q and R and why R is upper triangular." },
    { id: "solve-qr-fit", text: "I can project observations and back-substitute to recover model coefficients." },
  ],
  formulas: [
    { id: "orthonormal-coordinate-projection", title: "Coordinates in orthonormal columns", tex: tex`\begin{gathered}\mathbf c=Q^\top\mathbf y\\\widehat{\mathbf y}=Q\mathbf c\end{gathered}`, plain: "Take dot products with the columns to read coordinates, then use the columns to reconstruct the projection.", meaning: "The residual is perpendicular to each column of Q.", keywords: "orthonormal basis coordinates projection transpose" },
    { id: "thin-qr-factorization", title: "Thin QR factorization", tex: tex`\begin{gathered}A=QR,\quad Q^\top Q=I\\r_{ij}=0\quad(i>j)\end{gathered}`, plain: "Q has orthonormal columns and R is upper triangular.", meaning: "For an m by n matrix with independent columns, Q is m by n and R is n by n.", keywords: "Gram Schmidt QR thin factorization orthogonal triangular" },
    { id: "qr-triangular-least-squares", title: "Least-squares solve with QR", tex: tex`R\widehat{\boldsymbol\beta}=Q^\top\mathbf y`, plain: "Find Q coordinates and solve from the last row of R upward.", meaning: "This full-column-rank solve finds the closest model prediction to the observed vector.", keywords: "QR least squares regression back substitution residual" },
  ],
};
