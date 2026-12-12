const tex = String.raw;

export const lesson = {
  id: "w14-l03",
  summary: "Read a vector-valued map’s local derivative by rows and columns, then compose two such derivatives in the order the perturbation travels.",
  opening: "A feature pipeline transforms two inputs into three intermediate signals, then converts those signals into two scores. If two inputs change together, how do you estimate the change in each score and keep each stage’s coordinates straight?",
  objectives: [
    "Build a Jacobian with output rows and input columns and interpret its entries and units.",
    "Use a Jacobian to predict a small vector output change and check the approximation error.",
    "Apply the multivariable chain rule by matching dimensions, base points, and multiplication order.",
  ],
  sections: [
    { id: "intuition", title: "Read local rates as a matrix", minutes: 6 },
    { id: "explore", title: "Isolate columns and pass a perturbation through stages", minutes: 9 },
    { id: "derivations", title: "Derive the local map and its composition", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Multiply Jacobians and verify a perturbation", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Each output has its own row of partials", text: "A map from n inputs to m outputs needs m separate sets of sensitivity numbers. Write one per row. The jth column contains all the output rates when only input j varies." },
    { title: "The Jacobian acts on the change vector", text: "Multiply the matrix by a small input change, using the Jacobian evaluated at the starting point. Each row gives a predicted change for its own output. Nonlinear effects account for the difference from an actual finite move." },
    { title: "Carry both the base and the change through a pipeline", text: "With H after G, first compute the intermediate base G(p). The first Jacobian converts the input change into an intermediate change. Evaluate H’s derivative at that intermediate base, then apply it to the intermediate change." },
  ],
  labs: ["probe-jacobian-columns", "trace-jacobian-pipeline"],
  derivations: [
    { title: "Stack linear sensitivity equations", steps: [
      { text: "For differentiable F, linearize each output component separately. Stack the row gradients to make its Jacobian. Entry i, j describes output i per unit of input j.", math: tex`\begin{gathered}(J_F)_{ij}=\partial F_i/\partial x_j\\
        \Delta\mathbf F\approx J_F(\mathbf p)\mathbf h\end{gathered}`, plain: "Stack output gradients as rows. Multiplication predicts the change in each output." },
      { text: "For F(x, y) = (x² + y, xy), the two output rows are (2x, 1) and (y, x). At (2, 1), move by h = (0.5, 0). The prediction is (2, 0.5). Expanding the two output changes gives (2.25, 0.5), with the extra 0.25 coming from the squared x step.", math: tex`\begin{gathered}J_F(x,y)=\begin{bmatrix}2x&1\\y&x\end{bmatrix}\\
        \Delta\mathbf F-J_F\mathbf h=(h_x^2,h_xh_y)\end{gathered}`, plain: "The squared and mixed step terms explain the finite error of this local map." },
    ] },
    { title: "Compose the two linear changes", steps: [
      { text: "The first stage has actual change k = J_G(p)h plus an error whose length divided by ‖h‖ tends to zero. Therefore ‖k‖ is bounded by a constant times ‖h‖ for small h. Apply H’s linearization at G(p) to k. Its own error is small compared with ‖k‖ and hence small compared with ‖h‖.", math: tex`\begin{gathered}\mathbf k=J_G(\mathbf p)\mathbf h+o(\|\mathbf h\|)\\
        \Delta\mathbf H=J_H(G(\mathbf p))\mathbf k+o(\|\mathbf h\|)\end{gathered}`, plain: "At each stage use its derivative and keep only the first-order change." },
      { text: "Substitute the first-stage change into the second. The matrix on the right acts first. If G maps n inputs to k intermediates and H maps those k intermediates to m outputs, the product has m rows and n columns.", math: tex`\begin{gathered}J_{H\circ G}(\mathbf p)=J_H(G(\mathbf p))J_G(\mathbf p)\\
        (m\times k)(k\times n)\to m\times n\end{gathered}`, plain: "The middle dimensions match, and the composite carries original inputs to final outputs." },
    ] },
    { title: "Track a perturbation in the rectangular example", steps: [
      { text: "G(x, y) = (x + y, x − y, y²). At (1, 2), its middle output is (3, −1, 4). The y column of its derivative is (1, −1, 4). H(u, v, w) = (u + w, v − w), so H’s derivative adds the third perturbation to the first and subtracts it from the second.", math: tex`\begin{gathered}(0,1)^\top\xrightarrow{J_G}(1,-1,4)^\top\\
        (1,-1,4)^\top\xrightarrow{J_H}(5,-5)^\top\end{gathered}`, plain: "Changing y contributes through all three intermediates. The two final rates are five and negative five." },
      { text: "The x column of G is (1, 1, 0) and H sends it to (1, 1). These two final columns give the composite matrix. Reversing the matrices would produce a 3 × 3 map on intermediate coordinates, which answers a different question.", math: tex`J_{H\circ G}(1,2)=\begin{bmatrix}1&5\\1&-5\end{bmatrix}`, plain: "The composite starts with two original inputs and ends with two final outputs." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Propagate a feature perturbation", scenario: "A toy feature map is F(x, y) = (x² + y, xy). At (2, 1) increase only x by 0.1.", steps: ["The first Jacobian column is (4, 1).", "The linear response is (0.4, 0.1).", "The actual response is (0.41, 0.1), because the first output also has squared-step change 0.01."] },
    { domain: "Technology", title: "Combine calibration stages", scenario: "At a device’s current input a 3 × 2 sensitivity matrix gives the normalized sensor changes. A 2 × 3 matrix maps those changes to two displayed readings.", steps: ["A two-coordinate input change produces three intermediate changes.", "Apply the display sensitivity to those three changes.", "The composite has shape 2 × 2 and maps original inputs to readings."] },
    { domain: "Business", title: "Separate volume and revenue sensitivities", scenario: "A reporting map outputs (q, pq) from price p and sales volume q.", steps: ["The quantity row is (0, 1). The revenue row is (q, p).", "At (8, 50), a price-only increase of 0.1 predicts output change (0, 5).", "The quantity stays fixed in this local input move."] },
    { domain: "Finance", title: "Use the intermediate base in a toy model", scenario: "A scenario path makes u = 2x and a toy exposure score is H(u) = u². Start at x = 3.", steps: ["The intermediate base is u = 6. The inner derivative is two.", "The outer derivative is 2u = 12 there.", "The score’s derivative with respect to x is 12 × 2 = 24."] },
  ],
  python: {
    file: "assets/python/jacobian_pipeline.py",
    description: "Form the two rectangular Jacobians and compare their product with a finite output change.",
    output: "Composite at (1, 2): ((1, 5), (1, -5))\nLinear y-step 0.1: (0.5, -0.5)\nActual y-step 0.1: (0.51, -0.51)",
    task: "Set the base y to zero and repeat the y step.",
    taskAnswer: "The y column becomes (1, −1). The prediction is (0.1, −0.1) and the actual change is (0.11, −0.11).",
  },
  exercises: [
    { id: "jacobian-count-rows", kind: "number", unit: "number", tolerance: 0, title: "Count output rows", prompt: "A map has two input coordinates and three outputs. How many rows does its Jacobian have?", answer: 3, distractors: [{ value: 2, feedback: "Inputs count the columns. Count the outputs for rows." }, { value: 6, feedback: "That is the entry count. There is one row per output." }], hints: ["Each row contains all partials of one output.", "There are three outputs."], explanation: "The Jacobian is 3 × 2, so it has three rows." },
    { id: "jacobian-column-sense", kind: "choice", title: "Read the second column", prompt: "What does column two of a Jacobian describe?", answer: "input", options: [{ id: "input", text: "All output rates when only input two varies." }, { id: "output", text: "All rates of output two across its inputs.", feedback: "That describes row two." }, { id: "shape", text: "The exact changes under every finite input move.", feedback: "The column describes the infinitesimal rate from one coordinate." }], hints: ["Columns correspond to inputs.", "Use an input step only in coordinate two."], explanation: "Multiplying by the second basis vector selects the second input’s output response." },
    { id: "jacobian-linear-x-change", kind: "number", unit: "number", tolerance: 1e-9, title: "Use a Jacobian entry for a small move", prompt: "For F₁ = x² + y at (2, 1), what first-output change does the Jacobian predict for input move (0.5, 0)?", answer: 2, distractors: [{ value: 2.25, feedback: "That is the actual nonlinear change and includes the squared step." }, { value: 4, feedback: "That is the slope per unit x. Multiply by 0.5." }], hints: ["The derivative with respect to x is 2x = 4.", "Multiply by the input step 0.5."], explanation: "The linear response is 4 × 0.5 = 2." },
    { id: "jacobian-chain-base", kind: "choice", title: "Locate the outer derivative’s base point", prompt: "For H after G at input p, where is the outer Jacobian J_H evaluated?", answer: "middle", options: [{ id: "middle", text: "At G(p), the intermediate output." }, { id: "input", text: "At p, the original input.", feedback: "H receives coordinates from G. Their count can even differ from the original input count." }, { id: "zero", text: "At zero for every input.", feedback: "The derivative is local to H’s actual starting point." }], hints: ["Follow the values through the pipeline.", "The input to H is G(p)."], explanation: "Evaluate J_H at G(p) and J_G at p." },
    { id: "jacobian-composite-top-right", kind: "number", unit: "number", tolerance: 0, title: "Track a y perturbation through the stages", prompt: "The first stage sends a unit y direction to (1, −1, 4). The first output of H adds the first and third intermediates. What is the first final rate?", answer: 5, distractors: [{ value: 4, feedback: "Include the first intermediate’s rate of one." }, { value: -3, feedback: "The first output adds its two contributions." }], hints: ["Take the dot product with row (1, 0, 1).", "Add one and four."], explanation: "The first final rate is 5." },
    { id: "jacobian-chain-order", kind: "choice", title: "Choose the product order", prompt: "For column input changes, what matrix represents the derivative of H after G?", answer: "order", options: [{ id: "order", text: "J_H at G(p) times J_G at p." }, { id: "reverse", text: "J_G at p times J_H at G(p).", feedback: "Read the product acting on an input column from right to left." }, { id: "sum", text: "The sum of the two Jacobians.", feedback: "The first stage’s output change is passed to the second stage as an input." }], hints: ["Apply the inner derivative first.", "Write it closest to the input change."], explanation: "The composite product is J_H(G(p))J_G(p)." },
  ],
  checklist: [
    { id: "assemble-jacobian", text: "I can assemble a Jacobian with one row per output and one column per input." },
    { id: "predict-vector-change", text: "I can calculate a predicted output change and compare it with the finite response." },
    { id: "track-jacobian-dimensions", text: "I can track the intermediate dimensions and multiplication order." },
    { id: "evaluate-chain-base-points", text: "I can give the correct base point for each derivative in a composition." },
  ],
  formulas: [
    { id: "jacobian-entry-output-input", title: "Jacobian entries and dimensions", tex: tex`\begin{gathered}(J_F)_{ij}=\partial F_i/\partial x_j\\
        J_F\in\mathbb R^{m\times n}\end{gathered}`, plain: "Use output rows and input columns.", meaning: "Entry i, j has units of output i per unit of input j.", keywords: "Jacobian shape partial derivative row column output input" },
    { id: "jacobian-vector-change", title: "Jacobian prediction of change", tex: tex`\Delta\mathbf F\approx J_F(\mathbf p)\mathbf h`, plain: "Multiply the derivative at the base by the input change.", meaning: "For differentiable F, the omitted change is smaller than the step length to first order.", keywords: "Jacobian local linear approximation perturbation" },
    { id: "multivariable-jacobian-chain", title: "Chain rule for Jacobians", tex: tex`J_{H\circ G}(\mathbf p)=J_H(G(\mathbf p))J_G(\mathbf p)`, plain: "Apply the inner Jacobian first and the outer Jacobian at the intermediate base.", meaning: "The matching inner dimension is the number of intermediate coordinates.", keywords: "multivariable chain rule Jacobian matrix composition derivative" },
  ],
};
