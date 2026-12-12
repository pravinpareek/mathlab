const tex = String.raw;

export const lesson = {
  id: "w14-l02",
  summary: "Put the partial derivatives into a vector and use a dot product to measure a local slope along any unit direction.",
  opening: "A loss depends on two weights. You can vary either one on its own, but an update usually moves both. What rate should you expect along a proposed direction, and which direction changes the loss fastest per unit distance?",
  objectives: [
    "Form the gradient at a base point and evaluate a directional derivative.",
    "Normalize a path direction and distinguish a rate per unit distance from a rate per path parameter.",
    "Explain steepest local ascent, descent, and zero slope along a contour tangent.",
  ],
  sections: [
    { id: "intuition", title: "Combine the rates in one input direction", minutes: 6 },
    { id: "explore", title: "Steer across contours and normalize a path", minutes: 9 },
    { id: "derivations", title: "Derive the direction formula and its extrema", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute local directional rates in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The gradient is the list of coordinate slopes", text: "At a given point the partials report local rates along the input axes. Keep those rates in the same coordinate order as a proposed step. Multiplying matching parts and adding predicts the output change to first order." },
    { title: "A unit direction gives a comparable rate", text: "A longer arrow can move farther in the same parameter time. Normalize it to get the slope per unit input distance. A zero arrow describes no direction, even though staying at the same point gives zero change per parameter step." },
    { title: "Contours reveal where the slope stays flat", text: "Along a level set the output stays constant. At a point on a smooth contour, the tangent direction has zero first-order slope. A nonzero gradient is perpendicular to that tangent and points toward the greatest increase for the chosen Euclidean input scale." },
  ],
  labs: ["steer-across-contours", "compare-path-and-unit-rates"],
  derivations: [
    { title: "Convert the local linear change into a slope", steps: [
      { text: "For differentiable f, the change under a small vector h is the dot product of the gradient with h plus an error smaller than the length of h to first order. The gradient contains the partials in order.", math: tex`\begin{gathered}\nabla f=(f_x,f_y)\\
        \Delta f=\nabla f(\mathbf p)\cdot\mathbf h+o(\|\mathbf h\|)\end{gathered}`, plain: "At a differentiable point the gradient predicts the output change to first order." },
      { text: "Substitute h = t u with u a unit vector. Divide by t and take t to zero. The error divided by t vanishes from either side because the step length is |t|.", math: tex`\begin{gathered}D_{\mathbf u}f(\mathbf p)=\nabla f(\mathbf p)\cdot\mathbf u\\\|\mathbf u\|_2=1\end{gathered}`, plain: "The local slope per unit distance is the dot product with the unit direction." },
    ] },
    { title: "Compare a path parameter with unit distance", steps: [
      { text: "For p + tv with nonzero v, the local rate per unit t is the gradient dotted with v. Divide by the speed ‖v‖ to get the rate per unit distance. Positive scaling of v changes the speed and the parameter rate by the same factor.", math: tex`\begin{gathered}\frac{d}{dt}f(\mathbf p+t\mathbf v)\big|_{t=0}
        =\nabla f(\mathbf p)\cdot\mathbf v\\\mathbf u=\mathbf v/\|\mathbf v\|_2\end{gathered}`, plain: "Dot with v for the parameter rate and with its normalized version for the unit directional derivative." },
      { text: "For f = x² + xy + 2y² at (1, 1), the gradient is (3, 5). The path v = (3, 4) has length five and parameter rate 3 × 3 + 5 × 4 = 29. Its slope per unit input distance is 29/5 = 5.8.", math: tex`\begin{gathered}(3,5)\cdot(3,4)=29\\(3,5)\cdot(3/5,4/5)=5.8\end{gathered}`, plain: "The path moves five distance units per unit t, so divide its parameter rate by five." },
    ] },
    { title: "Find steepest ascent and contour tangency", steps: [
      { text: "If the gradient is nonzero, the dot product with a unit vector is the gradient length times the cosine of their angle. Cosine is at most one and at least minus one, so aligned and opposed unit directions give the extreme rates.", math: tex`D_{\mathbf u}f=\|\nabla f\|_2\cos\theta`, plain: "Steepest ascent follows the gradient and has rate equal to its length. Steepest descent follows the opposite direction." },
      { text: "A contour path keeps f constant, so its tangent must have zero directional rate. That happens for a direction perpendicular to the gradient. At the origin of x² + y², the gradient is zero. Every directional derivative is then zero and no first-order direction is preferred.", math: tex`\nabla f\cdot\mathbf u=0`, plain: "A contour tangent has no first-order change in the output." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Read the steepest local loss decrease", scenario: "A toy loss has gradient (3, 4) in equally scaled weight coordinates.", steps: ["The gradient length is five.", "The unit vector (−3/5, −4/5) gives the steepest local decrease, with derivative −5.", "A step of length 0.1 along it predicts a loss change near −0.5. A finite step still needs its own check."] },
    { domain: "Technology", title: "Check a path across a temperature field", scenario: "At one location the gradient is (2, −1) degrees per meter in two aligned directions.", steps: ["Take the path direction (1, 2)/√5.", "The dot product is (2 − 2)/√5 = 0.", "The temperature is stationary to first order along that direction at the given location."] },
    { domain: "Business", title: "Compare changes per planning step", scenario: "A model has local output gradient (3, 5) per normalized staffing and compute units. A parameter step adds (3, 4) input units.", steps: ["The output rate per parameter unit is 29.", "One parameter unit traverses five distance units in the normalized input plane.", "The comparable per-distance slope is 5.8."] },
    { domain: "Finance", title: "Check a toy combined scenario direction", scenario: "A hypothetical value model has local gradient (60, −20) dollars per unit of two aligned scenario shocks.", steps: ["The unit direction (3, 4)/5 has rate 60 × 0.6 − 20 × 0.8 = 20 dollars per distance unit.", "Reversing the direction gives −20.", "The two component sensitivities contribute signed terms to the combined local response."] },
  ],
  python: {
    file: "assets/python/directional_rates.py",
    description: "Check normalization, signed directions, and the zero-direction case with the mixed-quadratic gradient.",
    output: "Path (3, 4): parameter 29, unit 5.8\nPath (6, 8): parameter 58, unit 5.8\nPath (-3, -4): parameter -29, unit -5.8\nPath (0, 0): parameter 0, unit undefined",
    task: "Use path (−5, 3). Predict the rate before running the code.",
    taskAnswer: "The dot product is 3 × (−5) + 5 × 3 = 0. Both rates are zero because the vector is nonzero and perpendicular to the gradient.",
  },
  exercises: [
    { id: "gradient-unit-dot", kind: "number", unit: "number", tolerance: 1e-9, title: "Compute a slope per unit distance", prompt: "The gradient is (3, 5). What is the directional derivative along the unit vector (3/5, 4/5)?", answer: 5.8, distractors: [{ value: 29, feedback: "Twenty-nine uses the unnormalized path (3, 4). Divide by its length five." }, { value: 5, feedback: "That is the y partial, for the unit vector (0, 1)." }], hints: ["Take the dot product with the unit vector.", "Add 9/5 and 20/5."], explanation: "The dot product is 29/5 = 5.8." },
    { id: "gradient-steepest-along", kind: "choice", title: "Find the steepest ascent direction", prompt: "The gradient is nonzero. Which unit direction gives the largest positive local derivative?", answer: "along", options: [{ id: "along", text: "The normalized gradient." }, { id: "against", text: "The negative normalized gradient.", feedback: "That direction minimizes the derivative for unit moves." }, { id: "normal", text: "Any perpendicular direction.", feedback: "A perpendicular direction has dot product zero." }], hints: ["Use the cosine between the gradient and the unit direction.", "Choose the direction with cosine one."], explanation: "Alignment gives derivative equal to the gradient length." },
    { id: "gradient-doubled-path", kind: "number", unit: "number", tolerance: 0, title: "Compute a change per parameter unit", prompt: "At a point with gradient (3, 5), the path vector is (6, 8). What is the local output rate per unit of the path parameter?", answer: 58, distractors: [{ value: 5.8, feedback: "That is per unit distance. For the path parameter, use the raw path vector." }, { value: 29, feedback: "That would apply to the path (3, 4)." }], hints: ["Dot the gradient with (6, 8).", "Add 18 and 40."], explanation: "The parameter rate is 58." },
    { id: "gradient-zero-path-rate", kind: "choice", title: "Handle a stationary path", prompt: "A path vector is (0, 0). How should you report its rate per unit distance?", answer: "undefined", options: [{ id: "undefined", text: "Undefined because the path has zero length per step." }, { id: "zero", text: "Zero because the gradient dot the raw vector is zero.", feedback: "The parameter rate is zero. Converting to a distance rate would divide by zero." }, { id: "length", text: "The length of the gradient.", feedback: "That rate needs a unit direction aligned with the gradient." }], hints: ["Normalization requires division by the path vector’s length.", "That length is zero."], explanation: "The zero vector gives no unit direction." },
    { id: "gradient-perpendicular-dot", kind: "number", unit: "number", tolerance: 1e-9, title: "Check a contour tangent", prompt: "At gradient (3, 4), what is the directional derivative along (−4/5, 3/5)?", answer: 0, distractors: [{ value: 5, feedback: "Five is the maximum slope along the gradient. This direction is perpendicular." }, { value: -5, feedback: "Negative five is steepest descent. Check the dot product." }], hints: ["Multiply each coordinate pair.", "Add −12/5 and 12/5."], explanation: "The two terms cancel and the derivative is zero." },
    { id: "gradient-zero-stationary", kind: "choice", title: "Interpret a zero gradient", prompt: "At a differentiable point the gradient is zero. What follows about unit directional derivatives?", answer: "all", options: [{ id: "all", text: "Every unit directional derivative is zero." }, { id: "none", text: "They are all undefined.", feedback: "A unit direction is still defined. Dot it with the zero gradient." }, { id: "positive", text: "There is a unique positive steepest direction.", feedback: "The dot product gives zero for every unit vector." }], hints: ["Use the dot product formula.", "One of the two vectors is zero."], explanation: "The local linear change vanishes in every direction, though finite changes may still occur." },
  ],
  checklist: [
    { id: "form-gradient", text: "I can gather partial derivatives into a gradient in input order." },
    { id: "normalize-direction-vector", text: "I can normalize a nonzero path vector and distinguish the two rate units." },
    { id: "read-steepest-direction", text: "I can compute extrema and zero slopes of unit directional derivatives." },
    { id: "interpret-gradient-contours", text: "I can explain the gradient’s relation to contours and what happens when the gradient is zero." },
  ],
  formulas: [
    { id: "gradient-partial-vector", title: "Gradient from partial derivatives", tex: tex`\nabla f=(f_{x_1},\ldots,f_{x_n})`, plain: "List the partial derivatives in the order of input coordinates.", meaning: "At a differentiable point this vector describes the local linear change.", keywords: "gradient vector partial derivatives local linear slope" },
    { id: "unit-directional-derivative", title: "Derivative in a unit direction", tex: tex`D_{\mathbf u}f=\nabla f\cdot\mathbf u,\;\|\mathbf u\|_2=1`, plain: "Dot the gradient with the normalized input direction.", meaning: "At a differentiable point this rate measures output change per unit Euclidean input distance.", keywords: "directional derivative normalize unit vector gradient dot product" },
    { id: "gradient-steepest-slope", title: "Steepest unit-direction slope", tex: tex`\max_{\|\mathbf u\|_2=1}D_{\mathbf u}f=\|\nabla f\|_2`, plain: "The maximum unit slope is the gradient length.", meaning: "When the gradient is nonzero, the maximum occurs along its direction.", keywords: "gradient steepest ascent descent direction contour" },
  ],
};
