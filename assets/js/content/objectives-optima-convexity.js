const tex = String.raw;

export const lesson = {
  id: "w15-l01",
  summary: "State what an optimizer minimizes, distinguish local from global optima, and use the chord inequality to prove a local minimum is global under convexity.",
  opening: "Two model fits each resist a small adjustment, but one has lower loss. Both can be locally best if the objective has multiple valleys. When does finding a point that cannot be improved nearby tell you that it is best over the whole domain?",
  objectives: [
    "Specify a scalar objective, its variables, its domain, and whether to minimize or maximize.",
    "Distinguish stationary points, local optima, and global optima.",
    "Use the defining inequality for convexity to explain when a local minimum is global.",
  ],
  sections: [
    { id: "intuition", title: "Define what better means", minutes: 6 },
    { id: "explore", title: "Test chords and start in different valleys", minutes: 9 },
    { id: "derivations", title: "Prove the local-to-global guarantee", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compare chords and neighbor search in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "An objective scores an allowed decision", text: "An objective assigns a number to each candidate. Record which inputs you control, their allowed domain, and which direction is better. For example, minimize a prediction loss or maximize a utility. Maximizing a function is equivalent to minimizing its negative on the same domain." },
    { title: "Local and global make different comparisons", text: "A local minimum compares with allowed points nearby. A global minimum compares with every allowed point. At a differentiable interior minimum the gradient vanishes. A zero gradient also occurs at some maxima and saddles, and a corner can be a minimum without a derivative." },
    { title: "Convexity controls what happens between two decisions", text: "On a convex domain, the segment between any two allowed points stays allowed. A convex objective at a point on that segment is at or below the chord that joins the endpoint costs." },
  ],
  labs: ["compare-objective-chord", "follow-local-optimum"],
  derivations: [
    { title: "Define the scope of a minimum", steps: [
      { text: "For domain D, the point x* minimizes f globally when no other candidate in D has lower cost. A local minimum obeys the same comparison inside some neighborhood of x*. Equal costs are permitted in both definitions.", math: tex`\begin{gathered}f(x^*)\le f(x)\quad\forall x\in D\\
        \text{local: compare nearby }x\in D\end{gathered}`, plain: "Compare with the full domain for a global minimum and with a neighborhood for a local minimum." },
      { text: "At a differentiable interior minimum, small steps of either sign cannot improve the objective. On each coordinate line the derivative must then be zero. A stationary point can still be a maximum, as x = 0 illustrates for −x².", math: tex`\nabla f(x^*)=0`, plain: "Smooth interior minima are stationary. Further information is needed to classify a stationary point." },
    ] },
    { title: "Compare a segment value with its chord", steps: [
      { text: "Let t vary from zero to one. The candidate (1 − t)a + tb travels along the segment. Convexity requires the objective there to be at most the corresponding interpolation between the endpoint values, for every segment in the domain.", math: tex`\begin{gathered}x_t=(1-t)a+tb\\
        f(x_t)\le(1-t)f(a)+tf(b)\end{gathered}`, plain: "Convex objectives lie below or on every chord." },
      { text: "For f(x) = x² the chord minus the function value is t(1 − t)(a − b)² by expansion. It is nonnegative, and strictly positive for distinct endpoints and an interior weight. The two-well lab instead gives endpoint values 1 and 0 at −1 and 2, and midpoint cost 2.25 exceeds their chord value 0.5.", math: tex`\begin{gathered}(1-t)a^2+tb^2-x_t^2\\
        =t(1-t)(a-b)^2\end{gathered}`, plain: "The squared objective satisfies the chord test. The two-well example has a counterexample at the midpoint." },
    ] },
    { title: "Prove that a better point would also improve a nearby point", steps: [
      { text: "Suppose a convex objective has a local minimum a, but some point b has strictly smaller value. For any small t > 0, the point xₜ is allowed and can be made arbitrarily close to a. The convexity bound is a weighted mean with a positive weight on the strictly lower value.", math: tex`\begin{gathered}f(x_t)\le(1-t)f(a)+tf(b)\\<f(a)\end{gathered}`, plain: "A better point anywhere gives a better point arbitrarily near a, contradicting the local minimum." },
      { text: "Therefore any local minimum of a convex function on a convex domain is global. If the convexity inequality is strict between distinct endpoints and a minimum exists, it is unique: two distinct minimizers would have a midpoint with still lower value. Strict convexity guarantees at most one minimizer. Existence still depends on the objective and domain.", math: tex`f((a+b)/2)<[f(a)+f(b)]/2`, plain: "Strict convexity makes the midpoint of two distinct minimizers cheaper, so two such minimizers cannot coexist." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Choose the best constant prediction", scenario: "Minimize squared loss for targets 1 and 5 using a shared scalar prediction c.", steps: ["The objective is (c − 1)² + (c − 5)² = 2(c − 3)² + 8.", "The squared term is minimized at c = 3.", "The global minimum loss is eight, and its prediction is unique."] },
    { domain: "Technology", title: "Balance a toy calibration setting", scenario: "A model gives calibration error (x − 2)² + 1.", steps: ["The additive constant sets the best attainable cost to one.", "The squared term vanishes at x = 2.", "Because every square is nonnegative, no other setting has lower cost."] },
    { domain: "Business", title: "Interpret a modeled profit maximum", scenario: "An illustrative profit model is 100 − (q − 6)² dollars over q ≥ 0.", steps: ["The negative of profit is the objective to minimize.", "Its nonnegative squared component vanishes at q = 6.", "The model’s highest profit is $100 at that feasible quantity."] },
    { domain: "Finance", title: "Distinguish valleys in a hypothetical cost surface", scenario: "A toy scenario choice has cost min((x + 1)² + 1, (x − 2)²).", steps: ["Near x = −1 the active branch is the first square plus one, so −1 is locally best and costs one.", "At x = 2 the second branch is zero, the lowest possible value of either branch.", "The two points are local minima, and only x = 2 is global."] },
  ],
  python: {
    file: "assets/python/convex_objectives.py",
    description: "Compare midpoint costs with the chord and reproduce both outcomes of a fixed-neighbor search.",
    output: "Bowl at midpoint: function 0.25, chord 2.5\nTwo wells at midpoint: function 2.25, chord 0.5\nStart -1.75: stop -1, cost 1\nStart 1.25: stop 2, cost 0",
    task: "Run the neighbor search on x² from both starts.",
    taskAnswer: "Both runs arrive at zero with cost zero using the chosen quarter-unit step.",
  },
  exercises: [
    { id: "convex-midpoint-bound", kind: "number", unit: "number", tolerance: 0, title: "Compute the midpoint chord height", prompt: "A convex objective has f(a) = 2 and f(b) = 8. What upper bound does the chord give at the midpoint?", answer: 5, distractors: [{ value: 10, feedback: "The midpoint uses half the weight on each endpoint." }, { value: 3, feedback: "Three is half the difference between the values. Use their average." }], hints: ["Give each endpoint weight one half.", "Compute (2 + 8)/2."], explanation: "The chord height is five, so the function value is at most five." },
    { id: "convex-local-global", kind: "choice", title: "Use the convexity guarantee", prompt: "A convex function is defined on a convex domain. An allowed point is a local minimum. What follows?", answer: "global", options: [{ id: "global", text: "It is also a global minimum." }, { id: "unique", text: "It is the unique global minimum.", feedback: "Ordinary convexity allows multiple minimizing points." }, { id: "none", text: "It can have a strictly worse value than a distant minimum.", feedback: "A segment to a distant improvement would yield a nearby improvement." }], hints: ["Join the local minimum to any hypothetical better point.", "Take a very small positive weight on that point."], explanation: "If a lower point existed, convexity would give better points arbitrarily close to the local minimum, a contradiction." },
    { id: "convex-two-wells-global", kind: "number", unit: "number", tolerance: 0, title: "Compare the two minima", prompt: "For min((x + 1)² + 1, (x − 2)²), what is the minimum objective value over the real line?", answer: 0, distractors: [{ value: 1, feedback: "One is the local minimum at x = −1. Check the second branch." }, { value: 2, feedback: "Two is the input where the smaller branch vanishes, rather than the minimum value." }], hints: ["Both branches are nonnegative.", "At x = 2 the second branch is zero."], explanation: "The value zero is attained and no smaller value is possible." },
    { id: "convex-stationary-meaning", kind: "choice", title: "Interpret a zero derivative", prompt: "A differentiable objective has derivative zero at an interior point. What follows from this alone?", answer: "stationary", options: [{ id: "stationary", text: "The point is stationary." }, { id: "min", text: "The point is a global minimum.", feedback: "The derivative condition also holds at some maxima." }, { id: "local", text: "The point is necessarily a local minimum.", feedback: "For −x², the stationary point zero is a maximum." }], hints: ["The first derivative measures the local first-order change.", "Consider what happens when the objective bends downward."], explanation: "Zero derivative gives stationarity. Classifying the point needs more information." },
    { id: "convex-square-midpoint", kind: "number", unit: "number", tolerance: 0, title: "Evaluate the actual point on a bowl", prompt: "For f(x) = x², evaluate the objective at the midpoint of −1 and 3.", answer: 1, distractors: [{ value: 5, feedback: "Five is the chord height. Evaluate the function at the midpoint input." }, { value: 4, feedback: "The midpoint input is (−1 + 3)/2 = 1." }], hints: ["Average the inputs first.", "Square the resulting midpoint."], explanation: "The midpoint is one, and the objective there is one." },
    { id: "convex-counterexample-chord", kind: "choice", title: "Recognize a violation of convexity", prompt: "For allowed endpoints and an allowed interior segment point, the function value is above the chord. What does that prove?", answer: "not-convex", options: [{ id: "not-convex", text: "The objective is nonconvex on the domain." }, { id: "convex", text: "The objective is strictly convex.", feedback: "Strict convexity would put the value strictly below the chord." }, { id: "insufficient", text: "A violation at one point is insufficient.", feedback: "Convexity must hold for every segment and weight. One counterexample disproves it." }], hints: ["Convexity uses an inequality at every weight.", "Below the chord is the required side."], explanation: "The violated inequality disproves convexity." },
  ],
  checklist: [
    { id: "state-optimization-problem", text: "I can name an objective, the decision variables, the domain, and the optimization direction." },
    { id: "distinguish-optimum-scopes", text: "I can distinguish stationarity from local and global minimality." },
    { id: "apply-convex-chord-test", text: "I can test the chord inequality and interpret a counterexample." },
    { id: "prove-convex-global-minimum", text: "I can explain why a convex local minimum is global and when strict convexity gives uniqueness." },
  ],
  formulas: [
    { id: "global-minimum-objective", title: "Global minimum comparison", tex: tex`f(x^*)\le f(x)\quad\forall x\in D`, plain: "The minimizing point has no larger cost than any allowed candidate.", meaning: "Use the allowed domain D in the comparison.", keywords: "objective global minimum optimizer domain local" },
    { id: "convex-objective-chord", title: "Convex objective chord inequality", tex: tex`\begin{gathered}x_t=(1-t)a+tb\\f(x_t)\le(1-t)f(a)+tf(b)\end{gathered}`, plain: "Evaluate the function at the blended point and compare it with the blended endpoint heights.", meaning: "Test every pair of domain points and weights between zero and one.", keywords: "convexity chord inequality convex combination local global" },
    { id: "convex-stationary-condition", title: "Stationarity at a smooth interior optimum", tex: tex`\nabla f(x^*)=0`, plain: "At a differentiable optimum inside the domain all first-order coordinate rates vanish.", meaning: "For a differentiable convex objective on a convex domain, an interior zero gradient gives a global minimum.", keywords: "stationary gradient convex minimizer optimality" },
  ],
};
