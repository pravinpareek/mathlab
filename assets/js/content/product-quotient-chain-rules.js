const tex = String.raw;

export const lesson = {
  id: "w13-l03",
  summary: "Derive local rates for two changing factors, a ratio, and a composition, then verify them against secants.",
  opening: "A dashboard computes revenue as price times units sold. Both change when a discount changes. A different metric divides completions by attempts. How do you account for all the changing parts without expanding the original functions first?",
  objectives: [
    "Derive the product rule by separating changes in the two factors.",
    "Derive a quotient’s signed contributions and check its denominator domain.",
    "Apply the chain rule through intermediate values and check the rate units.",
  ],
  sections: [
    { id: "intuition", title: "Track where each change enters", minutes: 6 },
    { id: "explore", title: "Separate contributions and follow a chain", minutes: 9 },
    { id: "derivations", title: "Derive three differentiation rules", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compare analytic rules with secants", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Two changing factors each contribute", text: "To estimate a product’s local change, let one part move at its rate while holding the other at its current value. Add the two effects. The product of both small changes is higher order and vanishes after dividing by the input change and taking the limit." },
    { title: "A denominator can oppose the numerator’s effect", text: "For a positive ratio, growing the numerator pushes the ratio up while growing the denominator pushes it down. Account for both slopes and the denominator’s current value. A zero denominator leaves the quotient outside its domain." },
    { title: "Nested rates multiply", text: "For y = f(g(x)), first measure the rate of g per input unit. Then measure how f changes per unit of g, evaluated at the intermediate value g(x). Their product gives the full output rate per original input unit." },
  ],
  labs: ["inspect-rule-contributions", "trace-chain-rate"],
  derivations: [
    { title: "Expand the product’s change", steps: [
      { text: "Write u, v for the two base values and Δu, Δv for their changes under a step h. Expanding the product and subtracting uv leaves two single-change contributions and one term with both changes.", math: tex`\begin{gathered}\Delta(uv)\\=(u+\Delta u)(v+\Delta v)-uv\\
        =v\,\Delta u+u\,\Delta v+\Delta u\,\Delta v\end{gathered}`, plain: "The product changes through each factor separately, plus the product of their changes." },
      { text: "Divide by h. The last term is (Δu/h)Δv, which tends to zero because the first part has a finite limit and the second tends to zero by differentiability. At x = 1, u = x + 1 and v = x² + 1 give slope 1 × 2 + 2 × 2 = 6.", math: tex`(uv)'=u'v+uv'`, plain: "Each derivative is multiplied by the other factor’s current value." },
    ] },
    { title: "Use a common denominator for the change in a ratio", steps: [
      { text: "At an input where v is nonzero, v + Δv remains nonzero for a sufficiently small step by continuity. Subtract u/v from (u + Δu)/(v + Δv). The numerator’s change is multiplied by v and the denominator’s change is multiplied by negative u.", math: tex`\Delta\left(\frac{u}{v}\right)
        =\frac{v\,\Delta u-u\,\Delta v}{v(v+\Delta v)}`, plain: "The common denominator is the product of the old and shifted denominators." },
      { text: "Divide by h and take the limit. At x = 1 in the lab, u and v are both 2 and their derivatives are 1 and 2. The numerator contribution is 1/2, and the denominator contribution is −1. The total is −0.5.", math: tex`\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}`, plain: "Keep the order of the numerator terms and square the denominator." },
    ] },
    { title: "Follow a small change through the intermediate value", steps: [
      { text: "Set z = g(x) and k = g(x + h) − z. Differentiability of f at z means its output change Δf is f′(z)k plus an error r(k) with r(k)/k tending to zero. At k = 0 the exact change and the error are both zero. The inner rate k/h tends to g′(x).", math: tex`\begin{gathered}\Delta f=f'(z)k+r(k)\\
        \lim_{k\to0}r(k)/k=0\end{gathered}`, plain: "The outer stage changes at its local rate times the intermediate step, with a smaller error." },
      { text: "Divide by h. Where k is nonzero, the error term becomes (r(k)/k)(k/h) and tends to zero. When k is zero it contributes zero directly. Thus the full derivative is the product of rates. For g(x) = 2 + mx and f(z) = z², it equals 2(2 + mx)m.", math: tex`(f\circ g)'(x)=f'(g(x))\,g'(x)`, plain: "Evaluate the outer rate at the inner output and multiply by the inner rate." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Differentiate a squared prediction error", scenario: "A model predicts 2w, and the target is 3. The loss is (2w − 3)².", steps: ["The inner error has rate 2 with respect to w.", "At w = 2 the inner error is 1, and squaring has rate 2 at that error.", "The chain gives loss derivative 4 with respect to w."] },
    { domain: "Technology", title: "Track a completion fraction", scenario: "At one instant there are 60 completed operations and 100 attempts. The respective rates are 4 and 10 per minute.", steps: ["The numerator contribution is 4/100 = 0.04 per minute.", "The denominator contribution is −60 × 10/100² = −0.06 per minute.", "The fraction decreases at 0.02 per minute even as completions increase."] },
    { domain: "Business", title: "Differentiate revenue", scenario: "At one price adjustment, price is $10 and quantity is 50 units. When the price parameter rises by one dollar, the local quantity rate is −2 units per dollar.", steps: ["The price contribution is 1 × 50 = 50 dollars per parameter dollar.", "The quantity contribution is 10 × (−2) = −20.", "The local revenue rate is 30 dollars per parameter dollar."] },
    { domain: "Finance", title: "Read a toy fee sensitivity through a conversion", scenario: "A hypothetical exposure z grows by 3 units for each one-unit change in an input index. A toy fee z² dollars is evaluated at z = 4.", steps: ["The fee changes at 8 dollars per exposure unit at z = 4.", "Multiply by 3 exposure units per index unit.", "The model gives 24 dollars per input index unit."] },
  ],
  python: {
    file: "assets/python/differentiation_rules.py",
    description: "Compute all three analytic rates and compare them with nonzero-step secants.",
    output: "Product: rule 6, secant 6.0004\nQuotient: rule -0.5, secant -0.5\nChain: rule 6, secant 6.0001",
    task: "In the chain example, use an inner slope of −1 and evaluate at x = 1.",
    taskAnswer: "The inner output is 1, so the outer slope is 2. The composite slope is −2.",
  },
  exercises: [
    { id: "product-rule-two-terms", kind: "number", unit: "number", tolerance: 0, title: "Add both product contributions", prompt: "At a point, u = 2, u′ = 1, v = 2, and v′ = 2. What is (uv)′?", answer: 6, distractors: [{ value: 2, feedback: "That is one contribution. Include the other changing factor." }, { value: 4, feedback: "Four is the contribution from v′ alone." }], hints: ["Use u′v + uv′.", "Add 1 × 2 and 2 × 2."], explanation: "The derivative is 2 + 4 = 6." },
    { id: "quotient-rule-sign", kind: "choice", title: "Predict the denominator effect", prompt: "At a point where u and v are positive, u′ = 0 and v′ > 0. What is the sign of the ratio’s derivative there?", answer: "negative", options: [{ id: "negative", text: "Negative." }, { id: "zero", text: "Zero.", feedback: "The numerator rate is zero and the denominator rate is positive. The denominator term is therefore strictly negative." }, { id: "positive", text: "Positive.", feedback: "The denominator’s contribution is −uv′/v²." }], hints: ["The numerator-rate term is zero.", "Check the sign of the other term."], explanation: "The ratio decreases at rate −uv′/v²." },
    { id: "quotient-rule-evaluate", kind: "number", unit: "number", tolerance: 1e-9, title: "Evaluate a quotient slope", prompt: "At x = 1, use u = x + 1 and v = x² + 1. What is the derivative of u/v?", answer: -0.5, distractors: [{ value: 0.5, feedback: "Check the subtraction order. The denominator’s effect outweighs the numerator’s." }, { value: -1, feedback: "That is the denominator contribution alone. Add the numerator contribution 0.5." }], hints: ["Use u = v = 2, u′ = 1, v′ = 2.", "Compute (1 × 2 − 2 × 2)/4."], explanation: "The slope is −2/4 = −0.5." },
    { id: "chain-inner-evaluation", kind: "choice", title: "Evaluate the outer rate at the right input", prompt: "For y = f(g(x)), where do you evaluate f′ to apply the chain rule?", answer: "inner", options: [{ id: "inner", text: "At the intermediate output g(x)." }, { id: "original", text: "At the original input x." , feedback: "The outer rule receives the inner output rather than x directly." }, { id: "slope", text: "At the derivative g′(x)." , feedback: "The inner rate multiplies the outer rate. It does not supply its evaluation input." }], hints: ["Follow the order in which the maps act.", "The input to f is g(x)."], explanation: "The chain is f′(g(x))g′(x)." },
    { id: "chain-composite-rate", kind: "number", unit: "number", tolerance: 0, title: "Multiply the stage rates", prompt: "Let u = 2 + 3x and y = u². What is dy/dx at x = 1?", answer: 30, distractors: [{ value: 10, feedback: "Ten is the outer rate. Multiply by the inner rate three." }, { value: 6, feedback: "The outer derivative is 2u, so evaluate it at u = 5." }], hints: ["Find the inner output five.", "Multiply 2 × 5 by the inner derivative three."], explanation: "The slope is 10 × 3 = 30." },
    { id: "quotient-domain-zero", kind: "choice", title: "Check where the formula applies", prompt: "At a point, v = 0 in the expression u/v. What must you do before assigning this quotient a derivative there?", answer: "domain", options: [{ id: "domain", text: "Check the function’s domain or define a separate extension." }, { id: "zero", text: "Set the derivative to zero." , feedback: "Zero denominator makes the original ratio undefined." }, { id: "cancel", text: "Use the same quotient rule without checking." , feedback: "The rule divides by v², which is zero at this input." }], hints: ["Inspect the original quotient’s denominator.", "Differentiability at a point requires a function value there."], explanation: "The stated quotient has no value at the input. An extension would require a separate definition and check." },
  ],
  checklist: [
    { id: "derive-product-contributions", text: "I can expand a product change and keep its two first-order contributions." },
    { id: "check-quotient-order-domain", text: "I can compute a quotient rate with the correct subtraction and a nonzero denominator." },
    { id: "trace-chain-intermediate", text: "I can evaluate stage rates at the right inputs and multiply them." },
    { id: "verify-rule-with-secant", text: "I can check a rule’s result using nearby secants, signs, and units." },
  ],
  formulas: [
    { id: "calculating-product-rule", title: "Derivative product rule", tex: tex`(uv)'=u'v+uv'`, plain: "Sum the two rate contributions.", meaning: "Each term uses the rate of one factor and the current value of the other.", keywords: "derivative product differentiation two factors" },
    { id: "calculating-quotient-rule", title: "Derivative quotient rule", tex: tex`(u/v)'=\frac{u'v-uv'}{v^2},\;v\ne0`, plain: "Subtract the denominator-rate effect from the numerator-rate effect.", meaning: "Apply the formula at points with nonzero denominator.", keywords: "derivative quotient differentiation ratio denominator" },
    { id: "calculating-chain-rule", title: "Derivative chain rule", tex: tex`(f\circ g)'(x)=f'(g(x))\,g'(x)`, plain: "Evaluate the outer rate at the inner output, then multiply by the inner rate.", meaning: "The intermediate units cancel.", keywords: "derivative chain rule composition sensitivity nested" },
  ],
};
