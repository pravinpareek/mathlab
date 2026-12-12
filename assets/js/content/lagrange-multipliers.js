const tex = String.raw;

export const lesson = {
  id: "w16-l01",
  summary: "Use tangent directions and Lagrange multipliers to find constrained extrema, then verify the candidates against the feasible set.",
  opening: "Two allocations use the same total budget. Moving toward a larger product in one coordinate means giving something up in the other. How do you find when all allowed first-order improvements have run out?",
  objectives: [
    "Relate a regular equality constraint to its tangent directions.",
    "Solve the Lagrange equations and check all candidates against the domain.",
    "Interpret a multiplier as a local rate of change when the optimal value is differentiable.",
  ],
  sections: [
    { id: "intuition", title: "Move only in allowed directions", minutes: 6 },
    { id: "explore", title: "Inspect a budget and a circle", minutes: 9 },
    { id: "derivations", title: "Find and verify candidates", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compare candidates in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "An equality removes a direction of motion", text: "If x + y stays fixed, any increase in x requires an equal decrease in y. A constrained optimum can have a nonzero objective gradient because following that gradient would leave the allowed set." },
    { title: "Tangency rules out first-order gains", text: "On a smooth feasible curve, every tangent move must have zero first-order effect at a local optimum away from other boundaries. Both gradients are then perpendicular to the tangent. One is a scalar multiple of the other." },
    { title: "The equations identify candidates", text: "Parallel gradients can occur at a minimum, a maximum, or another stationary point. Compare objective values and use the shape of the feasible set. Boundaries and points where the constraint gradient vanishes need direct checks." },
  ],
  labs: ["balance-fixed-budget", "compare-circle-candidates"],
  derivations: [
    { title: "Find the normal to a regular constraint", steps: [
      { text: "A differentiable feasible path z(t) satisfies g(z(t)) = b. Differentiate by the chain rule. Its tangent z′(0) is perpendicular to the constraint gradient. At a regular point, where ∇g is nonzero, the tangent space consists of all directions perpendicular to ∇g.", math: tex`\begin{gathered}g(z(t))=b\\\nabla g(z(0))\cdot z'(0)=0\end{gathered}`, plain: "The gradient of a level-set function is perpendicular to feasible tangent directions." },
      { text: "At a smooth extremum away from other boundaries, the derivative of the objective vanishes along every feasible tangent. Thus both gradients are perpendicular to the same tangent space. Write ∇f = λ∇g and enforce the original constraint. This is the stationarity system for L = f − λ(g − b).", math: tex`\begin{gathered}\nabla f(z)=\lambda\nabla g(z)\\g(z)=b\end{gathered}`, plain: "Solve the parallel-gradient condition together with feasibility." },
    ] },
    { title: "Check the best split of a fixed budget", steps: [
      { text: "For f = xy with nonnegative allocations and total g = x + y = B > 0, the gradients are (y, x) and (1, 1). The equations give x = y = λ. Feasibility fixes both at B/2. The nonnegative region contributes two endpoints, each with product zero.", math: tex`\begin{gathered}(y,x)=\lambda(1,1)\\x=y=B/2\end{gathered}`, plain: "The interior candidate divides the budget equally. The two endpoints must also be checked." },
      { text: "Substituting y = B − x gives a downward-opening parabola. Completing the square verifies the unique maximum. Its value V(B) has derivative B/2, which equals the multiplier with this sign convention. This rate describes a small increase in budget.", math: tex`\begin{gathered}f=x(B-x)\\=B^2/4-(x-B/2)^2\\V'(B)=B/2=\lambda\end{gathered}`, plain: "The equal split maximizes the product. The marginal change in the optimal product equals the multiplier." },
    ] },
    { title: "Check both signs and the singular case", steps: [
      { text: "On a circle of positive radius r, the constraint normal is 2(x, y). The objective gradient (1, 2) is parallel to it at the two points in the directions ±(1, 2). These are the only stationary candidates, and the objective is continuous on the compact circle, so comparing their values identifies the extrema.", math: tex`\begin{gathered}(x,y)=\pm(r/\sqrt5)(1,2)\\f(x,y)=\pm r\sqrt5\end{gathered}`, plain: "A linear objective reaches its maximum and minimum at opposite points on the circle." },
      { text: "For radius zero the feasible set is only the origin. The constraint gradient there is zero, while ∇f is still (1, 2). No λ solves the stationarity equation. Direct feasibility shows that the origin is both the constrained minimum and maximum.", math: tex`\begin{gathered}\nabla g(0,0)=(0,0)\\f(0,0)=0\end{gathered}`, plain: "The regularity assumption fails at radius zero. Checking the feasible set recovers the optimum." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Reconcile two predictions with a target total", scenario: "Minimize (x − 2)² + (y − 4)² subject to x + y = 10.", steps: ["The gradient equations set 2(x − 2) = 2(y − 4) = λ.", "The original predictions total six, so both rise by two and the solution is (4, 6).", "The squared loss is 8. Along the feasible line the loss is a strictly convex quadratic, making the solution unique."] },
    { domain: "Technology", title: "Divide a tuning budget across two systems", scenario: "Minimize x² + 3y² subject to x + y = 8.", steps: ["The stationarity equations give 2x = 6y, so x = 3y.", "The required total gives x = 6 and y = 2.", "The loss is 48. Along the feasible line its second derivative is 8, so the stationary point is a minimum."] },
    { domain: "Business", title: "Estimate a marginal gain from capacity", scenario: "An illustrative planning score is xy and the two allocations total B. Start at B = 8.", steps: ["The best attainable score is B²/4, equal to 16 at B = 8.", "The marginal gain per unit at that point is the multiplier 4.", "For a full extra unit the exact gain is 81/4 − 16 = 4.25. The multiplier describes the local rate."] },
    { domain: "Finance", title: "Check extreme values in a toy exposure model", scenario: "An illustrative score is x + 2y and the permitted normalized exposures satisfy x² + y² = 4.", steps: ["Parallel gradients require the exposures to lie along (1, 2) or its opposite.", "Scaling each point to radius two gives scores ±2√5.", "Checking both signs distinguishes the worst and best scores under this model."] },
  ],
  python: {
    file: "assets/python/lagrange_multipliers.py",
    description: "Compare the budget allocation with both endpoints and calculate the opposite extrema on the circle.",
    output: "Budget 8: x=4, y=4, product=16, multiplier=4\nCircle: (-0.8944, -1.7889), objective -4.4721\nCircle: (0.8944, 1.7889), objective 4.4721\nRadius zero: [(0, 0, 0)]",
    task: "Change the budget from eight to six. Predict the best product and the multiplier.",
    taskAnswer: "Both allocations are 3, the product is 9, and the multiplier is 3.",
  },
  exercises: [
    { id: "lagrange-budget-x", kind: "number", unit: "number", tolerance: 0, title: "Find the best split", prompt: "Maximize xy subject to x + y = 10 and nonnegative allocations. What is the maximizing x?", answer: 5, distractors: [{ value: 10, feedback: "That assigns everything to x. The product there is zero." }, { value: 25, feedback: "That is the objective value at the equal split. Report x." }], hints: ["At an interior stationary point, y = λ and x = λ.", "Set the equal allocations to sum to 10."], explanation: "The stationary point gives x = y = 5. Its product 25 exceeds the endpoints' product zero." },
    { id: "lagrange-tangent", kind: "choice", title: "Interpret the feasible slope", prompt: "At a regular equality-constrained extremum away from other boundaries, what happens to the objective derivative in feasible tangent directions?", answer: "zero", options: [{ id: "zero", text: "It is zero in every tangent direction." }, { id: "positive", text: "It is positive in every tangent direction.", feedback: "Both signs of any regular tangent direction are available locally. A nonzero derivative would distinguish them." }, { id: "gradient", text: "The unconstrained gradient must be zero.", feedback: "The gradient can be nonzero in the normal direction." }], hints: ["Think about a small move along the feasible curve in either direction.", "The tangent component must vanish at a smooth optimum."], explanation: "At a regular optimum, the gradient is perpendicular to all tangent directions." },
    { id: "lagrange-weighted-allocation", kind: "number", unit: "number", tolerance: 0, title: "Solve the normal equation", prompt: "Minimize x² + 2y² over x + y = 9. What is the minimizing x?", answer: 6, distractors: [{ value: 3, feedback: "Three is the solution for y. Use x = 2y to get x." }, { value: 4.5, feedback: "The gradients have different scales. Equal allocations do not make 2x = 4y here." }], hints: ["Matching derivatives gives 2x = 4y.", "Substitute x = 2y into x + y = 9."], explanation: "The solution is (6, 3). Restricting the objective to the line yields a strictly convex quadratic." },
    { id: "lagrange-singular", kind: "choice", title: "Check a singular equality", prompt: "On x² + y² = 0, what should you conclude when the Lagrange stationarity equation for x + 2y has no solution?", answer: "origin", options: [{ id: "origin", text: "The only feasible point is the origin, so evaluate it directly." }, { id: "empty", text: "There are no feasible points.", feedback: "The origin satisfies the equality." }, { id: "circle", text: "Every point on the unit circle is a candidate.", feedback: "The right side is zero. Both squares must vanish." }], hints: ["Can a sum of nonnegative squares be zero with a nonzero term?", "At the origin the constraint gradient vanishes."], explanation: "The origin is feasible and regularity fails there. Direct inspection gives the constrained extrema." },
    { id: "lagrange-multiplier-value", kind: "number", unit: "number", tolerance: 0, title: "Read a marginal rate", prompt: "For the budget maximum V(B) = B²/4, what is the marginal change in the optimal product at B = 12?", answer: 6, distractors: [{ value: 36, feedback: "36 is the optimal value. Differentiate it as a function of budget." }, { value: 12, feedback: "The derivative is 2B/4 = B/2." }], hints: ["Differentiate B²/4 with respect to B.", "Evaluate B/2 at 12."], explanation: "The derivative and the multiplier in the lesson's convention equal 12/2 = 6." },
    { id: "lagrange-circle-signs", kind: "choice", title: "Compare stationary candidates", prompt: "For x + 2y on a positive-radius circle, you find two antipodal parallel-gradient points. How do you tell which is the maximum?", answer: "evaluate", options: [{ id: "evaluate", text: "Evaluate the objective at both feasible points and choose the larger value." }, { id: "first", text: "Choose whichever point was found first.", feedback: "The order of solving the equations has no relationship to the objective values." }, { id: "both", text: "Both points must be maxima because the gradients are parallel.", feedback: "One normal points in the same direction and the other points oppositely. Stationarity holds at both." }], hints: ["Extrema exist on the compact circle.", "Stationarity includes minima. Compare the two values."], explanation: "The larger value is r√5, at the point aligned with the objective gradient." },
  ],
  checklist: [
    { id: "explain-equality-tangents", text: "I can explain why a regular constraint gradient is perpendicular to feasible tangents." },
    { id: "solve-equality-stationarity", text: "I can solve the multiplier equations with the original equality." },
    { id: "check-equality-candidates", text: "I can check endpoints, singular points, and objective values." },
    { id: "interpret-equality-multiplier", text: "I can interpret a multiplier as a local rate using the lesson's sign convention." },
  ],
  formulas: [
    { id: "equality-tangent-condition", title: "Tangent to an equality constraint", tex: tex`\nabla g(z)\cdot v=0`, plain: "Feasible tangent directions are perpendicular to the nonzero constraint gradient.", meaning: "Use a smooth regular point on the level set g(z) = b.", keywords: "tangent normal feasible equality gradient constraint" },
    { id: "lagrange-equality-stationarity", title: "Lagrange multiplier equations", tex: tex`\begin{gathered}\nabla f(z)=\lambda\nabla g(z)\\g(z)=b\end{gathered}`, plain: "Match the objective gradient to a multiple of the constraint gradient and enforce feasibility.", meaning: "This is necessary at a regular smooth extremum away from other boundaries. Check the resulting candidates.", keywords: "Lagrange stationarity critical points equality constrained optimization" },
    { id: "lagrange-budget-sensitivity", title: "Budget value sensitivity", tex: tex`\begin{gathered}V(B)=B^2/4\\V'(B)=B/2=\lambda\end{gathered}`, plain: "For the product-maximizing split, the derivative of the optimized value equals its multiplier.", meaning: "The sign uses L = f − λ(g − B). The derivative is local.", keywords: "Lagrange shadow price sensitivity multiplier envelope fixed budget" },
  ],
};
