const tex = String.raw;

export const lesson = {
  id: "w15-l02",
  summary: "Derive the gradient descent update, predict its stability on a quadratic, and explain why a finite move can increase loss.",
  opening: "You step downhill to improve a model, but at the new point the loss is higher. A derivative describes the slope where you stand. How can you use the curvature to decide how far to move?",
  objectives: [
    "Compute a gradient descent update and its signed distance from a minimizer.",
    "Predict steady convergence, shrinking oscillations, and instability in a quadratic.",
    "Use the exact quadratic loss change to explain overshooting.",
  ],
  sections: [
    { id: "intuition", title: "Separate direction from step size", minutes: 6 },
    { id: "explore", title: "Explore steady and unstable steps", minutes: 9 },
    { id: "derivations", title: "Derive the error and loss change", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Trace the updates in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The gradient gives a local direction", text: "At a point where the gradient is nonzero, it points in the direction of steepest increase in the Euclidean geometry of the chosen parameters. Subtracting a positive multiple of it moves downhill to first order. The multiplier is the step size, also called the learning rate." },
    { title: "Crossing zero can still be progress", text: "On a symmetric bowl, the loss depends on distance from its center. An update can cross the center and land closer, leaving a signed error on the other side with smaller magnitude." },
    { title: "Steeper curvature shrinks the stable range", text: "With the same signed distance from the center, a steeper quadratic gives a larger gradient. The same step size can be slow on a shallow curve and too large for a steep curve." },
  ],
  labs: ["watch-descent", "compare-descent-change"],
  derivations: [
    { title: "Update the parameter and center it", steps: [
      { text: "The gradient descent update subtracts step size η times the current gradient. Suppose the objective is a scalar quadratic centered at x* with curvature a > 0, and let eₜ be the signed error.", math: tex`\begin{gathered}x_{t+1}=x_t-\eta f'(x_t)\\ f(x)=\tfrac a2(x-x^*)^2\\ e_t=x_t-x^*\end{gathered}`, plain: "At each update, subtract the derivative scaled by the step size." },
      { text: "The derivative is a times the error. Subtracting x* from the update gives a constant factor on the error. Repeating the same step applies this factor t times.", math: tex`\begin{gathered}e_{t+1}=(1-\eta a)e_t\\ e_t=(1-\eta a)^t e_0\end{gathered}`, plain: "The signed error is multiplied by one minus step size times curvature on every update." },
    ] },
    { title: "Read the iteration from its multiplier", steps: [
      { text: "For a nonzero starting error, convergence means the magnitude of the multiplier is less than one. This gives a strict interval for the step size. A positive multiplier preserves the sign, a negative one flips it, and zero lands on the minimizer in one update.", math: tex`|1-\eta a|<1\iff 0<\eta<2/a`, plain: "The exact stable range on this quadratic runs from zero to two divided by curvature, with both endpoints excluded." },
      { text: "At η = 0 the error stays fixed. At η = 2/a it changes sign with constant magnitude. Above that boundary its magnitude grows. If the start is already at the minimizer, all updates are zero. The boundary here comes from a constant-curvature quadratic and fixed step size.", math: tex`\begin{gathered}\eta=0:\quad e_{t+1}=e_t\\ \eta=2/a:\quad e_{t+1}=-e_t\end{gathered}`, plain: "At the two endpoints a nonzero error fails to shrink." },
    ] },
    { title: "Account for curvature in the loss change", steps: [
      { text: "Write g for the derivative at x. If you move by δ, expand the squared error. The objective changes by the linear prediction gδ plus a positive curvature term for any nonzero move.", math: tex`f(x+\delta)-f(x)=g\delta+\tfrac a2\delta^2`, plain: "The exact quadratic change is a tangent contribution plus curvature." },
      { text: "Insert δ = −ηg. With a nonzero gradient and η > 0, the negative linear term dominates only when ηa < 2. In several dimensions on a positive-definite quadratic, each Hessian eigen-direction has its own curvature and multiplier. The largest curvature therefore sets the upper step-size bound that works for every start.", math: tex`\begin{gathered}\Delta f=-\eta g^2+\tfrac a2\eta^2g^2\\
        \Delta f=-\eta g^2(1-\eta a/2)\end{gathered}`, plain: "The curvature penalty can offset the predicted reduction or reverse it." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Update a constant prediction", scenario: "A sum of half squared errors on targets 1 and 5 is (c − 3)² + 4.", steps: ["At c = 1 the derivative is 2(c − 3) = −4.", "A step of 0.25 moves c to 2.", "The signed error halves from −2 to −1 and the loss falls from 8 to 5."] },
    { domain: "Technology", title: "Keep the steep direction stable", scenario: "A two-parameter calibration model has Hessian diagonal entries 1 and 8.", steps: ["At a step size of 0.25 the two multipliers are 0.75 and −1.", "Any nonzero error in the steep coordinate continues oscillating.", "A step size of 0.125 produces multipliers 0.875 and 0. The steep coordinate lands in one update and the shallow one shrinks."] },
    { domain: "Business", title: "Compare the forecast with the actual change", scenario: "A hypothetical tuning penalty is 2(x − 3)². Begin at x = 4 and try step size 0.75.", steps: ["The derivative is 4 so the proposed move is −3, to x = 1.", "The tangent predicts −12, and the curvature contributes 2(−3)² = 18.", "The change is +6, from loss 2 to loss 8."] },
    { domain: "Finance", title: "Find a stable step in a scenario model", scenario: "An illustrative discrepancy penalty for exposure z is 3(z − 2)².", steps: ["The curvature is 6, so the stable step interval is 0 < η < 1/3.", "With η = 0.25 the multiplier is −0.5.", "From z = 4 the next two exposures are 1 and 2.5, crossing the target while getting closer."] },
  ],
  python: {
    file: "assets/python/gradient_descent.py",
    description: "Compare error trajectories for five step sizes. Compute loss change directly by subtracting objective values before and after the update.",
    output: "Step 0.25: 1, 0.5, 0.25, 0.125\nStep 0.5: 1, 0, 0, 0\nStep 0.75: 1, -0.5, 0.25, -0.125\nStep 1: 1, -1, 1, -1\nStep 1.25: 1, -1.5, 2.25, -3.375\nOne-step loss change at 0.75: -0.75",
    task: "Double the curvature from two to four. Predict the sequence for step size 0.25 before running the script.",
    taskAnswer: "The multiplier becomes zero and the sequence begins 1, 0, 0, 0.",
  },
  exercises: [
    { id: "descent-update", kind: "number", unit: "number", tolerance: 0, title: "Take one update", prompt: "At x = 4 the derivative is 6. What is the next x with step size 0.25?", answer: 2.5, distractors: [{ value: 1.5, feedback: "1.5 is the size of the move. Subtract it from the current x." }, { value: 5.5, feedback: "Add the negative of the scaled gradient to move downhill locally." }], hints: ["Multiply the derivative by 0.25.", "Subtract 1.5 from the start."], explanation: "The update is 4 − 0.25(6) = 2.5." },
    { id: "descent-multiplier", kind: "number", unit: "number", tolerance: 0, title: "Compute the signed multiplier", prompt: "What multiplies the error when curvature is 4 and step size is 0.375?", answer: -0.5, distractors: [{ value: 0.5, feedback: "The magnitude is 0.5. The sign records crossing the minimizer." }, { value: 1.5, feedback: "1.5 is ηa. Put it into 1 − ηa." }], hints: ["Multiply curvature and step size.", "Subtract the product from one."], explanation: "1 − 0.375(4) = −0.5, so the next error is half as large with the opposite sign." },
    { id: "descent-boundary", kind: "choice", title: "Interpret the upper boundary", prompt: "With curvature 4, step size 0.5, and nonzero starting error, what happens?", answer: "constant", options: [{ id: "constant", text: "The error changes sign with constant magnitude." }, { id: "zero", text: "The error reaches zero in one update.", feedback: "That happens at ηa = 1. Here ηa = 2." }, { id: "grow", text: "The error magnitude grows.", feedback: "Growth requires ηa > 2. Here ηa = 2 exactly." }], hints: ["Compute 1 − ηa.", "A multiplier of −1 flips only the sign."], explanation: "The error alternates and the quadratic loss stays fixed." },
    { id: "descent-loss-change", kind: "number", unit: "number", tolerance: 0, title: "Measure actual loss change", prompt: "For f(x) = x², start at x = 1 and take a step of size 0.75 using gradient descent. What is the new loss minus the old loss?", answer: -0.75, distractors: [{ value: -3, feedback: "This is the derivative times the move. Add the squared-move curvature term." }, { value: 0.25, feedback: "This is the new loss. Subtract the old loss of one." }], hints: ["The current derivative is 2.", "The new x is −0.5. Square it and subtract one."], explanation: "The loss decreases from 1 to 0.25, a signed change of −0.75." },
    { id: "descent-steepest", kind: "choice", title: "Pick a step for two directions", prompt: "A positive-definite diagonal quadratic has curvatures 2 and 10. Which fixed step size converges for all initial errors?", answer: "stable", options: [{ id: "stable", text: "0.15" }, { id: "boundary", text: "0.2", feedback: "This is the upper boundary in the direction with curvature 10." }, { id: "large", text: "0.3", feedback: "The steep direction has multiplier −2, so its error can grow." }], hints: ["Apply the strict stability inequality to both directions.", "The tightest upper bound is 2/10."], explanation: "At 0.15 the multipliers are 0.7 and −0.5. Their magnitudes are both below one." },
    { id: "descent-curvature-role", kind: "choice", title: "Explain an uphill outcome", prompt: "A trial move follows the negative gradient, but loss goes up on a convex quadratic. What explains the increase?", answer: "curvature", options: [{ id: "curvature", text: "The positive curvature term exceeds the predicted decrease." }, { id: "sign", text: "The negative gradient necessarily pointed uphill at the start.", feedback: "The negative gradient gives local decrease when the gradient is nonzero." }, { id: "nonconvex", text: "The increase implies the objective was nonconvex.", feedback: "Even a convex bowl rises beyond the bottom. A large step can land higher on the other side." }], hints: ["Use the exact expansion in the move δ.", "Compare the magnitude of its linear term with its positive square term."], explanation: "On a quadratic, a sufficiently large move lets curvature outweigh the negative first-order term." },
  ],
  checklist: [
    { id: "compute-descent-step", text: "I can compute an update using the gradient and step size." },
    { id: "interpret-descent-multiplier", text: "I can read the sign and magnitude of the error multiplier." },
    { id: "derive-descent-stability", text: "I can derive the strict stability interval for a quadratic." },
    { id: "compare-descent-loss-change", text: "I can explain how curvature changes the loss beyond the tangent prediction." },
  ],
  formulas: [
    { id: "gradient-descent-update", title: "Gradient descent update", tex: tex`x_{t+1}=x_t-\eta\nabla f(x_t)`, plain: "Subtract the current gradient scaled by the learning rate.", meaning: "Use a positive step size for minimization. The update applies to vectors too.", keywords: "gradient descent optimizer learning rate parameter update eta" },
    { id: "quadratic-descent-stability", title: "Quadratic gradient descent stability", tex: tex`\begin{gathered}e_{t+1}=(1-\eta a)e_t\\0<\eta<2/a\end{gathered}`, plain: "The magnitude of the error shrinks when the magnitude of the multiplier is less than one.", meaning: "Assumes a fixed step size and constant positive curvature a along the direction of interest.", keywords: "learning rate convergence stability quadratic curvature oscillation overshoot" },
    { id: "quadratic-descent-loss-change", title: "Exact quadratic loss change", tex: tex`\Delta f=-\eta g^2+\tfrac a2\eta^2g^2`, plain: "Add the first-order decrease and the positive correction from curvature.", meaning: "Applies on a scalar quadratic with curvature a and current gradient g.", keywords: "loss change curvature penalty Taylor gradient descent overshooting" },
  ],
};
