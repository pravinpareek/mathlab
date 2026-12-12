const tex = String.raw;

export const lesson = {
  id: "w22-l04",
  summary: "Trace a two-unit ReLU network, propagate loss derivatives through its branches, and check a parameter gradient with centered finite differences.",
  opening: "A tiny network makes a prediction that is one unit too high. Which weights are responsible for the error, and how can you verify the gradients before using them?",
  objectives: [
    "Compute a forward pass through two ReLU hidden units and a scalar loss.",
    "Apply local derivatives and add contributions at a shared input.",
    "Check a numerical slope and recognize ReLU kinks and rounding error.",
  ],
  sections: [
    { id: "intuition", title: "Read a network as a computation graph", minutes: 6 },
    { id: "explore", title: "Trace derivatives and check a measured slope", minutes: 9 },
    { id: "derivations", title: "Work forward values and backward sensitivities", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Implement both passes in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Forward values explain the prediction", text: "A computation graph breaks the model into simple operations. The forward pass computes each intermediate value once. Save the preactivations and hidden values because local derivatives can depend on where the inputs landed." },
    { title: "Backward sensitivities explain what moves the loss", text: "A node receives the derivative of the final loss with respect to its value. Multiply that derivative by each local input derivative to send a contribution backward. If an input feeds two paths to the loss, add the two contributions." },
    { title: "A gradient check probes one parameter at a time", text: "Hold the example and other parameters fixed. Compare backpropagation with a centered finite difference on the same scalar loss. A check can cross a change of slope at a ReLU boundary. Very small steps can also lose numerical accuracy when nearly equal losses are subtracted." },
  ],
  labs: ["trace-network-passes", "inspect-gradient-check"],
  derivations: [
    { title: "Compute values along the forward graph", steps: [
      { text: "The input is x = 2 and the target is y = 0.5. Each hidden unit applies an affine transform and then takes the maximum of that result and zero. A uses w = 1, b = −1. B uses w = 0.5, b = 0. Both preactivations and both hidden activations are one.", math: tex`\begin{gathered}z_j=w_jx+b_j\\h_j=\max(0,z_j)\end{gathered}`, plain: "Evaluate the affine preactivation before applying ReLU." },
      { text: "The output uses v_A = 2, v_B = −1, and bias c = 0.5. The prediction is 2 − 1 + 0.5 = 1.5, so the residual is one and the loss is one-half.", math: tex`\begin{gathered}\hat y=v_Ah_A+v_Bh_B+c\\r=\hat y-y,\quad L=\tfrac12r^2\end{gathered}`, plain: "Predict from the hidden activations and square the residual with a factor of one-half." },
    ] },
    { title: "Backpropagate and add paths", steps: [
      { text: "The derivative of loss with respect to prediction is r. The derivative of prediction with respect to each h is its output weight v. Multiply to get hidden sensitivities 2 and −1. Multiply again by the ReLU slope: one at positive z, zero at negative z. At z = 0 the ordinary ReLU derivative is undefined. The example uses the zero subgradient convention.", math: tex`\begin{gathered}\bar{\hat y}=r,\quad\bar h_j=rv_j\\
        \bar z_j=\bar h_j\,\mathbf1\{z_j>0\}\end{gathered}`, plain: "A bar denotes a loss sensitivity. An inactive ReLU prevents that branch from sending sensitivity upstream." },
      { text: "The local derivative of the preactivation with respect to w_j is x, so the two input-weight gradients are 2 × 2 = 4 and −1 × 2 = −2. The output-weight gradients are r times h_j, both one. Each bias receives its next node's sensitivity. For x, sum both paths: 2 × 1 + (−1) × 0.5 = 1.5.", math: tex`\begin{gathered}\bar w_j=x\bar z_j,\quad\bar v_j=rh_j\\
        \bar x=w_A\bar z_A+w_B\bar z_B\end{gathered}`, plain: "Use chain-rule products along each path and add contributions at a shared input." },
    ] },
    { title: "Measure a numerical slope near one weight", steps: [
      { text: "With other parameters fixed, perturb w_A around 1 by ε = 0.01. Both forward passes stay on the active branch. The losses at 0.99 and 1.01 are 0.4608 and 0.5408. Their difference is 0.08 over a weight change of 0.02, reproducing slope four.", math: tex`\begin{gathered}g_{\rm num}=\frac{L(w+\epsilon)-L(w-\epsilon)}{2\epsilon}\\
        0.08/0.02=4\end{gathered}`, plain: "Only one parameter moves. In this example the centered difference is exact for the quadratic branch in exact arithmetic." },
      { text: "At w_A = 0.5, the A preactivation is zero. The loss is flat just to the left and its right-hand slope at the boundary is −4. The centered slope approaches −2 as the step shrinks, while the chosen ReLU subgradient gives zero. Comparing these quantities at the kink does not test a unique derivative.", math: tex`\begin{gathered}g_{\rm left}=0,\quad g_{\rm right}=-4\\
        \lim_{\epsilon\to0^+}g_{\rm num}=-2\end{gathered}`, plain: "The two one-sided derivatives differ. Test smooth regions to verify the derivative implementation." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Check the direction of a training step", scenario: "The initial gradient on w_A is 4. Take a step of size 0.1 in the negative-gradient direction on this weight alone.", steps: ["Set w_A to 1 − 0.1 × 4 = 0.6.", "Forward propagation gives residual −0.6 when the target is 0.5.", "The new loss is 0.18, compared with 0.5 before the step."] },
    { domain: "Technology", title: "Verify derivatives through a shared input", scenario: "The same measured signal contributes local path sensitivities of 3 and −2 to the loss.", steps: ["Backpropagate both paths to their shared signal.", "The total derivative with respect to the input is 3 − 2 = 1.", "A numerical check must perturb that one signal on both paths together."] },
    { domain: "Business", title: "Explain why a local feature stops affecting a score", scenario: "A feature feeds an inactive ReLU whose preactivation is −2.", steps: ["A small enough feature change leaves the preactivation below zero.", "The ReLU output stays zero and its upstream contribution is locally flat.", "The feature can matter in another region once the unit becomes active."] },
    { domain: "Finance", title: "Check a derivative near a toy payoff floor", scenario: "A modeled payoff is max(0, x − 10), and a finite difference is centered at x = 10.", steps: ["The left-hand slope is zero and the right-hand slope is one.", "The centered slope is 1/2 because one side is flat.", "Check on either smooth side when you want to validate a local derivative."] },
  ],
  python: {
    file: "assets/python/small_network.py",
    description: "Save both hidden activations, calculate their sensitivities, and verify an input-weight derivative with centered differences.",
    output: "Prediction 1.50, loss 0.50\nInput-weight gradients: A 4.00, B -2.00\nShared-input gradient: 1.50\nCentered slope at wA=1: 4.00\nAt the kink: selected slope 0.000, centered slope -1.960",
    task: "Keep the weights unchanged and change the target to 2.5. Find both input-weight gradients.",
    taskAnswer: "The prediction stays 1.5 and the residual becomes −1, so the gradients reverse sign. A becomes −4 and B becomes +2.",
  },
  exercises: [
    { id: "backprop-half-square", kind: "number", unit: "number", tolerance: 0, title: "Compute the forward loss", prompt: "Prediction is 3 and target is 1. What is half the squared error?", answer: 2, distractors: [{ value: 4, feedback: "Four is the squared error. Multiply by one-half." }], hints: ["Calculate the residual 3 − 1.", "Square it and divide by two."], explanation: "The loss is (3 − 1)²/2 = 2." },
    { id: "backprop-local-product", kind: "number", unit: "number", tolerance: 0, title: "Propagate through an active unit", prompt: "For an active ReLU branch, dL/dz = −3 and the input x = 2. The preactivation is z = wx + b. Find dL/dw.", answer: -6, distractors: [{ value: -1, feedback: "Use a chain-rule product with the local derivative x, rather than adding the numbers." }], hints: ["The local derivative of z with respect to w is x.", "Multiply −3 by 2."], explanation: "dL/dw = (dL/dz)x = −6." },
    { id: "backprop-central-slope", kind: "number", unit: "number", tolerance: 0, title: "Compute a centered numerical slope", prompt: "The upper loss at w + 0.01 is 0.57 and the lower loss at w − 0.01 is 0.49. What is the centered slope?", answer: 4, distractors: [{ value: 8, feedback: "The two perturbations are 0.02 apart, rather than 0.01." }], hints: ["Subtract the lower loss from the upper loss.", "Divide 0.08 by twice the perturbation."], explanation: "The slope is (0.57 − 0.49)/0.02 = 4." },
    { id: "backprop-shared-node", kind: "choice", title: "Accumulate a shared input's gradient", prompt: "A shared input receives sensitivity contributions +2 and −0.5 from two paths. How do you combine them?", answer: "add", options: [{ id: "add", text: "Add the two contributions to get 1.5." }, { id: "product", text: "Multiply the contributions to get −1.", feedback: "Multiply local derivatives along a path. At a shared input, sum paths." }, { id: "ignore", text: "Keep only the path with larger magnitude.", feedback: "Both paths affect the loss and must be included." }], hints: ["Think of how both branches change together.", "The chain rule sums the resulting changes at the shared input."], explanation: "The total incoming sensitivity is 2 − 0.5 = 1.5." },
    { id: "backprop-inactive-relu", kind: "choice", title: "Trace an inactive ReLU", prompt: "A preactivation is strictly negative. What local multiplier sends the hidden activation's sensitivity back to the preactivation?", answer: "zero", options: [{ id: "zero", text: "Zero, since the activation is locally flat." }, { id: "one", text: "One, since the gradient always passes through ReLU.", feedback: "Slope one applies on the positive branch only." }, { id: "minus", text: "Minus one, since the preactivation is negative.", feedback: "ReLU outputs a constant zero for negative inputs." }], hints: ["Write h = max(0, z) near this z.", "Differentiate the constant zero branch."], explanation: "The negative branch contributes zero gradient to the preactivation." },
    { id: "backprop-kink-check", kind: "choice", title: "Interpret a gradient check at a kink", prompt: "Centered differences straddle a ReLU kink and disagree with the library's chosen zero subgradient. What should you do when checking the derivative?", answer: "smooth", options: [{ id: "smooth", text: "Check where both perturbations stay on the same smooth branch." }, { id: "bug", text: "Conclude that backpropagation is definitely wrong.", feedback: "The ordinary derivative at a kink may be undefined." }, { id: "step", text: "Use a wider step to force agreement.", feedback: "A wider step may cross more boundaries and samples a less local slope." }], hints: ["Compare the left and right slopes at the boundary.", "Use a weight away from the boundary for the check."], explanation: "Finite differences can mix slopes near a kink. A smooth neighborhood gives a unique derivative to compare." },
  ],
  checklist: [
    { id: "small-network-forward", text: "I can compute both hidden activations, the prediction, and the final loss." },
    { id: "small-network-chain-rule", text: "I can propagate a sensitivity with local derivatives and handle a ReLU gate." },
    { id: "small-network-shared-input", text: "I can accumulate gradient contributions from multiple downstream paths." },
    { id: "small-network-numerical-check", text: "I can verify a gradient with centered differences on a smooth branch." },
  ],
  formulas: [
    { id: "network-forward-relu", title: "Affine input and ReLU activation", tex: tex`\begin{gathered}z_j=w_jx+b_j\\h_j=\max(0,z_j)\end{gathered}`, plain: "Apply an affine transform, then keep positive values and map negative values to zero.", meaning: "The ReLU state determines whether its sensitivity propagates.", keywords: "network forward pass ReLU affine preactivation" },
    { id: "backprop-path-accumulation", title: "Backpropagation through a shared node", tex: tex`\bar x=\sum_j\bar z_j\,\frac{\partial z_j}{\partial x}`, plain: "Multiply each incoming sensitivity by its local derivative and add the contributions.", meaning: "A bar denotes a derivative of the final scalar loss.", keywords: "backpropagation reverse mode chain rule paths shared inputs gradients" },
    { id: "network-centered-gradient", title: "Centered difference for a gradient check", tex: tex`g_{\rm num}=\frac{L(w+\epsilon)-L(w-\epsilon)}{2\epsilon}`, plain: "Measure the loss slope by perturbing one weight in both directions.", meaning: "Use a smooth region and a step large enough to avoid severe rounding error.", keywords: "finite difference numerical gradient gradient check epsilon ReLU kink" },
  ],
};
