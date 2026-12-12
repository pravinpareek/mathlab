const tex = String.raw;

export const lesson = {
  id: "w14-l05",
  summary: "Build a local linear or quadratic model from values, rates, and curvature, then compare each prediction with the actual change.",
  opening: "A simulation is expensive to rerun for every small input adjustment. You have its current value, gradient, and Hessian. What can those quantities predict, and how does the approximation error behave as you move closer to the expansion point?",
  objectives: [
    "Build first- and second-order Taylor predictions about a chosen base.",
    "Use a line restriction to derive the gradient term and Hessian correction.",
    "Compare signed errors, explain the role of step size, and recognize exactness for a quadratic model.",
  ],
  sections: [
    { id: "intuition", title: "Match value, slope, and curvature", minutes: 6 },
    { id: "explore", title: "Compare three curves and isolate mixed terms", minutes: 9 },
    { id: "derivations", title: "Build and check local Taylor predictions", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compare Taylor errors in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Keep the value at the expansion point", text: "A local model starts at the function value at the base. The linear model adds the change predicted by the local slope. For a multivariable function this term uses the dot product of the gradient with the step." },
    { title: "Curvature predicts how the slope bends", text: "The second-order model adds one half of the Hessian quadratic form in the step. It can capture changing slopes and interactions between coordinates. The factor one half comes from matching a second derivative to a quadratic term." },
    { title: "Step size determines how local a prediction is", text: "Shrink or reverse the step and inspect the error. For smooth functions the second-order model has a smaller-order remainder as the step shrinks. At a particular finite point, terms can cancel, so compare rather than assume an ordering of errors." },
  ],
  labs: ["compare-taylor-curves", "explore-mixed-taylor-terms"],
  derivations: [
    { title: "Match the derivatives of a one-variable curve", steps: [
      { text: "Write a quadratic model in the displacement h with coefficients c₀, c₁, and c₂. At h = 0 its value is c₀, its derivative c₁, and its second derivative 2c₂. Set those equal to the function’s value and derivatives at the base a.", math: tex`\begin{gathered}T_2(h)=c_0+c_1h+c_2h^2\\
        c_0=f(a),\quad c_1=f'(a)\\
        2c_2=f''(a)\end{gathered}`, plain: "The quadratic coefficient must be half the function’s second derivative at the base." },
      { text: "For f(x) = 1 + 2x + x² + x³ at zero, the tangent is 1 + 2h and the second-order estimate is 1 + 2h + h². Their signed errors, defined as actual minus prediction, are h² + h³ and h³. Halving h divides the cubic error by eight.", math: tex`\begin{gathered}f(h)-T_1(h)=h^2+h^3\\
        f(h)-T_2(h)=h^3\end{gathered}`, plain: "The quadratic removes the squared part and leaves the cubic term in this example." },
    ] },
    { title: "Reduce a multivariable step to a one-variable path", steps: [
      { text: "Parameterize a fixed displacement h by g(t) = f(p + th). The endpoint you want has t = 1. At zero the first derivative is the gradient dotted with h and the second derivative is the Hessian quadratic form in h.", math: tex`\begin{gathered}g'(0)=\nabla f(\mathbf p)\cdot\mathbf h\\
        g''(0)=\mathbf h^\top H(\mathbf p)\mathbf h\end{gathered}`, plain: "The path parameter multiplies the whole displacement, so the path derivatives already include its length." },
      { text: "Inserting the path derivatives in the quadratic formula gives the multivariable Taylor model. For two continuous derivatives the remainder divided by the squared step length tends to zero. A uniform bound on third derivatives along unit directions nearby further bounds the remainder by a constant times the cubed step length.", math: tex`\begin{gathered}T_2=f(\mathbf p)+\nabla f(\mathbf p)\cdot\mathbf h\\
        {}+\tfrac12\mathbf h^\top H(\mathbf p)\mathbf h\end{gathered}`, plain: "Keep the base, the linear response, and half the directional quadratic form." },
    ] },
    { title: "Account for the mixed correction and the remainder", steps: [
      { text: "For the lab’s mixed cubic at the origin, the gradient is (2, −1) and the Hessian has rows (2, 1), (1, 4). The symmetric mixed entries contribute twice inside the form. Multiplying by one half leaves one copy of hk for the two-coordinate step (h, k).", math: tex`\begin{gathered}T_1=1+2h-k\\T_2=T_1+h^2+hk+2k^2\end{gathered}`, plain: "The quadratic model adds the pure squares and the mixed product." },
      { text: "At (h, k) = (0.5, 0.5), the predictions are 1.5 and 2.5, and the actual value is 2.625. The exact remainder h²k is 0.125. A quadratic function with no higher terms is reproduced exactly by its second-order expansion. At a finite step the linear error can occasionally be smaller. The one-variable cubic at h = −1 has linear error zero through cancellation.", math: tex`\begin{gathered}f(h,k)-T_2=h^2k\\0.5^2\cdot0.5=0.125\end{gathered}`, plain: "The cubic remainder needs both coordinates to move in this example." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Check a proposed update near a loss minimum", scenario: "A toy local loss is exactly f(x, y) = x² + 2y² with base at the origin.", steps: ["The gradient is zero. The linear model predicts no change.", "For step (0.1, 0.2), the Hessian term predicts 0.01 + 2 × 0.04 = 0.09.", "The second-order model is exact here because the loss is quadratic."] },
    { domain: "Technology", title: "Estimate delay after a small calibration move", scenario: "A toy delay model is f(x) = 10 + 4x + x² + x³ milliseconds near zero.", steps: ["For step 0.1 the linear prediction is 10.4 ms.", "The curvature correction is 0.01, giving 10.41 ms.", "The actual model gives 10.411 ms. The remaining cubic error is 0.001 ms."] },
    { domain: "Business", title: "Compare a linear forecast with an interaction", scenario: "Near a baseline, a model gives output change 2h − k + hk under two input adjustments.", steps: ["For (h, k) = (0.5, 0.5), the linear contribution is 0.5.", "The mixed term adds 0.25.", "The second-order prediction of 0.75 is exact for this model."] },
    { domain: "Finance", title: "Approximate a toy scenario response", scenario: "A model’s value at the base is 100 dollars, and its first two derivatives in one scenario coordinate are 12 and −4.", steps: ["A step of 0.25 adds 12 × 0.25 = 3 in the linear prediction.", "The correction is 0.5 × (−4) × 0.25² = −0.125.", "The quadratic prediction is $102.875. The curvature reduces the estimated gain."] },
  ],
  python: {
    file: "assets/python/taylor_models.py",
    description: "Build models from a gradient and Hessian and verify the errors on two cubic examples.",
    output: "Cubic at step 0.5: linear 2, quadratic 2.25, actual 2.375\nCubic at step 0.25: quadratic error 0.015625\nMixed step (0.5, 0.5): linear 1.5, quadratic 2.5, actual 2.625",
    task: "Reverse just the y displacement in the mixed example.",
    taskAnswer: "For (0.5, −0.5), the mixed quadratic term becomes −0.25 and the cubic remainder −0.125. The actual 2.875 is below the quadratic prediction of 3.",
  },
  exercises: [
    { id: "taylor-linear-one-variable", kind: "number", unit: "number", tolerance: 0, title: "Evaluate a tangent prediction", prompt: "At a base, f = 1 and f′ = 2. What does the linear model predict for h = 0.5?", answer: 2, distractors: [{ value: 1, feedback: "One is the base value alone. Include the slope times the step." }, { value: 3, feedback: "Multiply the derivative by 0.5 before adding it to the base." }], hints: ["Use f + f′h.", "Add 1 and 2 × 0.5."], explanation: "The linear prediction is 2." },
    { id: "taylor-half-second-derivative", kind: "choice", title: "Choose the correct quadratic coefficient", prompt: "Which coefficient multiplies h² in a second-order Taylor approximation of a one-variable function?", answer: "half", options: [{ id: "half", text: "One half of the second derivative at the base." }, { id: "full", text: "The full second derivative.", feedback: "Taking two derivatives of c h² gives 2c. Match that to f″." }, { id: "first", text: "One half of the first derivative.", feedback: "The first derivative determines the linear term." }], hints: ["Differentiate the quadratic term twice.", "Set twice its coefficient equal to the second derivative."], explanation: "The coefficient is f″ divided by two." },
    { id: "taylor-quadratic-cubic", kind: "number", unit: "number", tolerance: 0, title: "Add the curvature correction", prompt: "For f(x) = 1 + 2x + x² + x³, expand about zero. What does the quadratic model predict at x = 0.5?", answer: 2.25, distractors: [{ value: 2, feedback: "That is the linear prediction. Include h²." }, { value: 2.375, feedback: "That is the actual cubic value. The model omits h³." }], hints: ["Use 1 + 2h + h².", "Add 1, 1, and 0.25."], explanation: "The quadratic prediction is 2.25." },
    { id: "taylor-halved-cubic-error", kind: "choice", title: "Track an exact cubic error under halving", prompt: "A quadratic model has exact signed error h³. How does halving h change the error magnitude?", answer: "eighth", options: [{ id: "eighth", text: "It becomes one eighth as large." }, { id: "half", text: "It becomes one half as large.", feedback: "The step is halved, and the error cubes that change." }, { id: "quarter", text: "It becomes one quarter as large.", feedback: "This exact error is cubic rather than quadratic." }], hints: ["Use (h/2)³.", "Cube the factor of one half."], explanation: "The magnitude is multiplied by 1/8." },
    { id: "taylor-mixed-term", kind: "number", unit: "number", tolerance: 0, title: "Read the mixed second-order correction", prompt: "The Hessian has rows (2, 1) and (1, 4). In the term one half hᵀHh, what is the mixed contribution for h = (0.5, −0.5)?", answer: -0.25, distractors: [{ value: -0.5, feedback: "That is the sum from the two off-diagonal entries before multiplying by one half." }, { value: 0.25, feedback: "The product of the two steps is negative." }], hints: ["The two symmetric off-diagonal entries contribute equally.", "After the factor one half, the mixed term is 0.5 × (−0.5)."], explanation: "The mixed contribution is −0.25." },
    { id: "taylor-quadratic-exactness", kind: "choice", title: "Recognize an exact local model", prompt: "A function is a quadratic polynomial in its inputs. What does its second-order Taylor model recover?", answer: "exact", options: [{ id: "exact", text: "The exact polynomial value for any step in its domain." }, { id: "stationary", text: "The exact value only at a stationary point.", feedback: "A nonzero gradient is captured by the linear term." }, { id: "axis", text: "The exact value only for moves along an axis.", feedback: "The quadratic form includes interactions between moving coordinates." }], hints: ["A quadratic has terms of degree at most two.", "The expansion includes constants, linear terms, and all quadratic terms."], explanation: "There are no higher-order terms left in the remainder." },
  ],
  checklist: [
    { id: "build-first-order-model", text: "I can calculate a linear prediction from the base value and gradient." },
    { id: "build-second-order-model", text: "I can add one half of the Hessian quadratic form and identify a mixed term." },
    { id: "compare-taylor-errors", text: "I can compare signed errors and explain how a known error term scales with step size." },
    { id: "recognize-taylor-exactness", text: "I can identify when the second-order model is exact and when a remainder matters." },
  ],
  formulas: [
    { id: "first-order-taylor-model", title: "First-order Taylor model", tex: tex`T_1=f(\mathbf p)+\nabla f(\mathbf p)\cdot\mathbf h`, plain: "Start at the base value and add the gradient’s dot product with the displacement.", meaning: "The approximation describes f(p + h) for a small displacement h.", keywords: "linearization Taylor first order gradient prediction tangent plane" },
    { id: "second-order-taylor-model", title: "Second-order Taylor model", tex: tex`T_2=T_1+\tfrac12\mathbf h^\top H(\mathbf p)\mathbf h`, plain: "Correct the linear prediction by half the Hessian quadratic form.", meaning: "This model reproduces a quadratic polynomial exactly.", keywords: "Taylor second order Hessian quadratic approximation mixed correction" },
    { id: "taylor-signed-approximation-error", title: "Signed Taylor approximation error", tex: tex`E_k(\mathbf h)=f(\mathbf p+\mathbf h)-T_k`, plain: "Subtract the Taylor prediction from the actual value.", meaning: "A positive error means the prediction was below the actual value.", keywords: "Taylor remainder error signed step local approximation" },
  ],
};
