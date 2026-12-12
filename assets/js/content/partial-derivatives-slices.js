const tex = String.raw;

export const lesson = {
  id: "w14-l01",
  summary: "Fix all but one coordinate, take an ordinary derivative of that slice, and distinguish local sensitivities from joint finite changes.",
  opening: "A forecast depends on both price and demand. When you ask for the rate of change with respect to price, should demand move along with it? A partial derivative answers the question with demand held at its current value.",
  objectives: [
    "Define a coordinate slice and interpret its derivative as a partial derivative.",
    "Compute both first partial derivatives of a mixed quadratic from difference quotients.",
    "Distinguish local rates, finite changes, and interactions when inputs move together.",
  ],
  sections: [
    { id: "intuition", title: "Hold one input fixed", minutes: 6 },
    { id: "explore", title: "Slice a surface and compare joint moves", minutes: 9 },
    { id: "derivations", title: "Compute each slice rate from its limit", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Verify partial derivatives with nearby inputs", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A slice turns a surface into a curve", text: "For a two-input function, choose a point and fix one coordinate at its value there. Move only the other coordinate. The resulting one-variable curve has an ordinary slope at the base input." },
    { title: "A fixed input can still affect the slope", text: "Holding y fixed treats it as a constant while differentiating with respect to x. In a term xy, that constant is the coefficient of x, so y remains in the x partial. Changing the fixed y selects a different curve and can change the slope." },
    { title: "Read the units and the held-fixed condition", text: "A partial derivative has output units per unit of the moving input. Its value describes local model sensitivity at the stated point. A finite move may encounter changing slopes, and a joint move may have an interaction." },
  ],
  labs: ["inspect-surface-slice", "compare-slice-moves"],
  derivations: [
    { title: "Differentiate the horizontal slice", steps: [
      { text: "For f(x, y) = x² + xy + 2y² at base (a, b), keep y equal to b. Call the output change from x = a to x = a + h the quantity Δₓf. The constant 2b² cancels. Divide the change by h before taking the limit.", math: tex`\begin{gathered}\frac{\Delta_x f}h=2a+b+h\\
        f_x(a,b)=\lim_{h\to0}\frac{\Delta_x f}h\end{gathered}`, plain: "The horizontal secant slope simplifies to twice the base x plus the fixed y plus the step." },
      { text: "Taking h to zero leaves 2a + b. At (1, 2), the partial with respect to x is four. The step 0.1 gives a secant rate 4.1, whose difference from four is the step itself.", math: tex`f_x(x,y)=2x+y`, plain: "Read the x partial while holding the y coordinate fixed." },
    ] },
    { title: "Switch to the vertical slice", steps: [
      { text: "Keep x equal to a and move y from b to b + k. Call the output change Δᵧf. Now a² is constant. The xy term changes by ak, and the squared y term changes by 4bk + 2k².", math: tex`\frac{\Delta_y f}k=a+4b+2k`, plain: "The vertical secant depends on the fixed x, the starting y, and twice the step." },
      { text: "Taking k to zero gives a + 4b. At (1, 2), this slope is nine. The two partials at the same point generally measure different rates.", math: tex`f_y(x,y)=x+4y`, plain: "Read the y partial while holding the x coordinate fixed." },
    ] },
    { title: "Locate the interaction in a finite change", steps: [
      { text: "From (a, b), a joint move adds h to x and k to y. Expanding gives the two local-rate terms, the separate square terms h² and 2k², and the new mixed term hk from (a + h)(b + k).", math: tex`\begin{gathered}\Delta f=f_x(a,b)h+f_y(a,b)k\\{}+h^2+hk+2k^2\end{gathered}`, plain: "The finite change contains separate and mixed terms beyond the local rates." },
      { text: "From (1, 1), steps h = k = 0.5 give separate changes 1.75 and 3. The joint change is 5, which is 0.25 more than their sum. If either step is zero, the mixed term vanishes.", math: tex`\Delta f_{\rm joint}-(\Delta_x f+\Delta_y f)=hk`, plain: "Here the difference between the joint change and the sum of separate changes equals the product of the two steps." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Inspect one weight in a two-weight loss", scenario: "A toy loss is L(x, y) = x² + xy + 2y². At (1, 2), vary x and freeze y.", steps: ["The slice is x² + 2x + 8.", "Its derivative at x = 1 is 4.", "That is the local loss change per unit of x at this fixed y."] },
    { domain: "Technology", title: "Estimate latency sensitivity under fixed load", scenario: "A toy latency model is T(x, y) = 10 + 3x + xy milliseconds, with x in request-size units and y in load units.", steps: ["Hold load fixed to get Tₓ = 3 + y.", "At y = 2 the slope is 5 ms per request-size unit.", "At y = 4 the slope is 7. The fixed load still determines the sensitivity."] },
    { domain: "Business", title: "Separate price from sales volume", scenario: "Revenue is R(p, q) = pq dollars, with p dollars per unit and q units.", steps: ["At fixed volume q = 50, the price partial is 50 dollars of revenue per dollar of unit price.", "At fixed p = 8, the volume partial is 8 dollars per additional unit.", "If demand changes with price, that combined effect requires the response of q as well."] },
    { domain: "Finance", title: "Read a toy exposure sensitivity", scenario: "A hypothetical value change is V(x, y) = 100x + 20xy dollars for two dimensionless shocks.", steps: ["At fixed y, the x partial is 100 + 20y.", "At y = 0.5 it is 110 dollars per unit shock x.", "Simultaneous steps 0.1 and 0.2 contribute an extra 20 × 0.1 × 0.2 = 0.4 dollars beyond the two separate moves."] },
  ],
  python: {
    file: "assets/python/partial_derivatives.py",
    description: "Compare each analytic partial with a slice secant and measure an interaction across two moves.",
    output: "Partials at (1, 2): (4, 9)\nSlice secants with step 0.1: (4.1, 9.2)\nSeparate changes: (1.75, 3)\nJoint change: 5, interaction: 0.25",
    task: "Reverse the y step to −0.5 in the joint-move example.",
    taskAnswer: "The mixed term becomes 0.5 × (−0.5) = −0.25, so the joint change is 0.25 below the separate sum.",
  },
  exercises: [
    { id: "slice-x-partial", kind: "number", unit: "number", tolerance: 0, title: "Evaluate the horizontal slope", prompt: "For f(x, y) = x² + xy + 2y², what is the x partial at (1, 2)?", answer: 4, distractors: [{ value: 2, feedback: "The xy term gives a contribution of y when y is fixed." }, { value: 9, feedback: "Nine is the y partial at this point." }], hints: ["Use 2x + y.", "Substitute x = 1 and y = 2."], explanation: "The x partial is 2 × 1 + 2 = 4." },
    { id: "slice-hold-coordinate", kind: "choice", title: "Choose the held-fixed coordinate", prompt: "What stays fixed when you take the partial of f(x, y) with respect to y?", answer: "x", options: [{ id: "x", text: "The x coordinate." }, { id: "y", text: "The y coordinate.", feedback: "The derivative is with respect to y, so vary y." }, { id: "both", text: "Both coordinates.", feedback: "A slope needs a change in the chosen input." }], hints: ["Read the variable in the denominator of ∂f/∂y.", "Move along the y direction only."], explanation: "The y slice varies y while x stays at its base value." },
    { id: "slice-y-partial", kind: "number", unit: "number", tolerance: 0, title: "Evaluate the vertical slope", prompt: "What is fᵧ(1, 2) for f(x, y) = x² + xy + 2y²?", answer: 9, distractors: [{ value: 8, feedback: "Include the contribution x from the xy term." }, { value: 4, feedback: "Four is the x partial at this point." }], hints: ["Differentiate xy and 2y² while x is fixed.", "Evaluate x + 4y."], explanation: "The y partial is 1 + 4 × 2 = 9." },
    { id: "slice-mixed-coefficient", kind: "choice", title: "Read the derivative of a mixed term", prompt: "What is the partial of xy with respect to x?", answer: "y", options: [{ id: "y", text: "y" }, { id: "x", text: "x", feedback: "That is the partial with respect to y." }, { id: "zero", text: "0", feedback: "Fixing y does not remove the varying factor x." }], hints: ["Treat y as a fixed coefficient.", "The derivative of x times a constant is that constant."], explanation: "The x partial is y because y stays fixed." },
    { id: "slice-move-interaction", kind: "number", unit: "number", tolerance: 0, title: "Measure a mixed finite contribution", prompt: "For the lab quadratic, the joint change minus the sum of separate changes is hk. Find it for h = 0.5 and k = −0.5.", answer: -0.25, distractors: [{ value: 0.25, feedback: "Keep the sign of the negative y step." }, { value: 0, feedback: "The steps add to zero, but the interaction uses their product." }], hints: ["The mixed contribution multiplies both input steps.", "Compute 0.5 × (−0.5)."], explanation: "The interaction is −0.25." },
    { id: "slice-partial-units", kind: "choice", title: "Interpret a partial’s units", prompt: "T is measured in milliseconds and x in megabytes. What are the units of ∂T/∂x?", answer: "rate", options: [{ id: "rate", text: "Milliseconds per megabyte." }, { id: "inverse", text: "Megabytes per millisecond.", feedback: "Output changes are in the numerator." }, { id: "output", text: "Milliseconds.", feedback: "That is the output unit alone. A partial divides by the changed input." }], hints: ["Use output units over input units.", "The varied input is measured in megabytes."], explanation: "The partial has units ms/MB." },
  ],
  checklist: [
    { id: "define-coordinate-slice", text: "I can specify which variable changes and which stays fixed." },
    { id: "derive-two-partials", text: "I can simplify a slice difference quotient and take its limit." },
    { id: "interpret-local-partials", text: "I can state the units and the held-fixed condition of a local sensitivity." },
    { id: "compare-separate-joint-moves", text: "I can compute the separate and joint finite changes and identify their interaction." },
  ],
  formulas: [
    { id: "coordinate-partial-difference-limit", title: "Partial derivative from a slice limit", tex: tex`\begin{gathered}g(x)=f(x,b)\\f_x(a,b)=\lim_{h\to0}\frac{g(a+h)-g(a)}h\end{gathered}`, plain: "Change x alone and take the ordinary derivative of that slice.", meaning: "In the y partial, keep x fixed and change y.", keywords: "partial derivative slice difference quotient one coordinate" },
    { id: "mixed-quadratic-partial-rates", title: "Partial rates of the mixed quadratic", tex: tex`\begin{gathered}f=x^2+xy+2y^2\\f_x=2x+y,\quad f_y=x+4y\end{gathered}`, plain: "Compute each rate by treating the other coordinate as a constant.", meaning: "The mixed term makes each rate depend on the other input.", keywords: "mixed term partial derivative quadratic sensitivity" },
    { id: "joint-finite-move-expansion", title: "Finite change of the mixed quadratic", tex: tex`\begin{gathered}\Delta f=f_xh+f_yk\\{}+h^2+hk+2k^2\end{gathered}`, plain: "Adds the two local-rate terms and the exact second-order terms for this quadratic.", meaning: "The mixed term hk is the interaction between the two steps.", keywords: "joint finite difference cross term partial rates interaction" },
  ],
};
