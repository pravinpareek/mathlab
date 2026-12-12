const tex = String.raw;

export const lesson = {
  id: "w13-l02",
  summary: "Take the limit of average rates, derive a tangent slope, and interpret a derivative in the units of its inputs and outputs.",
  opening: "A robot is modeled by position s(t) = t² meters. Between two clock readings you can divide the position change by elapsed time. To describe the speed at exactly t = 2 seconds, you need the limit of those average rates.",
  objectives: [
    "Compute a difference quotient using a signed, nonzero step.",
    "Derive a derivative from the quotient and check when one-sided slopes disagree.",
    "Interpret instantaneous rates in units and use them for a small-change approximation.",
  ],
  sections: [
    { id: "intuition", title: "From average rate to instantaneous rate", minutes: 6 },
    { id: "explore", title: "Move a secant and compare a corner", minutes: 9 },
    { id: "derivations", title: "Take the limit of a difference quotient", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Probe secant slopes in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A secant uses two distinct points", text: "Subtract two output values, then divide by the signed change in input. Geometrically this is the slope of the line through the points. Its units are output units per input unit." },
    { title: "A tangent rate is an approach value", text: "Let the second input approach the first. If the slopes approach the same number on both sides, their limit is the derivative. The quotient at zero step is still undefined because two points are needed for that quotient." },
    { title: "A sharp corner can be continuous", text: "Both sides of a corner may approach the same function value. The secant slopes can still approach two different numbers. A differentiable point has a single first-order slope." },
  ],
  labs: ["move-secant", "test-one-sided-slopes"],
  derivations: [
    { title: "Form the signed average rate", steps: [
      { text: "Keep the first input a fixed. The second is a + h. When h is negative, both the output difference and input difference retain their signs.", math: tex`m_h=\frac{f(a+h)-f(a)}{h},\;h\ne0`, plain: "Divide the change in output by the signed nonzero change in input." },
      { text: "For a square, expand (a + h)² into a² + 2ah + h². Subtract the original a², factor h, and cancel for h different from zero.", math: tex`\begin{gathered}\frac{(a+h)^2-a^2}{h}=\frac{2ah+h^2}{h}\\=2a+h\end{gathered}`, plain: "For a nonzero step, the square’s secant slope equals twice the base input plus the step." },
    ] },
    { title: "Read the limiting slope and the small-change error", steps: [
      { text: "As h approaches zero from either direction, 2a + h approaches 2a. At a = 2 the derivative is four. Secant steps 0.1 and −0.1 give slopes 4.1 and 3.9.", math: tex`f'(a)=\lim_{h\to0}(2a+h)=2a`, plain: "The derivative of the square at a is twice a." },
      { text: "The exact output change is 2ah + h². The tangent predicts 2ah, so the approximation misses by h². At a = 2, increasing the input by 0.1 gives an exact change 0.41 and a tangent estimate 0.4.", math: tex`\begin{gathered}\Delta f=f'(a)h+h^2\\\Delta f\approx f'(a)h\end{gathered}`, plain: "The square’s first-order estimate uses the tangent slope times the step. The error is the squared step." },
    ] },
    { title: "Test the left and right slope limits at a corner", steps: [
      { text: "For f(x) = |x − 2|, the base value is zero. A step h produces |h|, so the quotient is −1 on the left and 1 on the right. Both difference quotients remain exactly those values as their steps shrink.", math: tex`\frac{|h|}{h}=\begin{cases}-1&h<0\\1&h>0\end{cases}`, plain: "The same base point has opposite one-sided slopes." },
      { text: "The derivative at the corner does not exist because the two slope limits disagree. In comparison, f(x) = (x − 2)² at the same base gives quotient h. Both sides of that quotient approach zero.", math: tex`\begin{gathered}\lim_{h\to0^-}|h|/h=-1\\\lim_{h\to0^+}|h|/h=1\end{gathered}`, plain: "The corner is continuous, and its derivative fails the two-sided slope test." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Read local loss sensitivity", scenario: "A one-weight model has loss L(w) = (w − 3)². Start at w = 4.", steps: ["At step h, the loss change is 2h + h².", "The derivative is 2, in loss units per unit of w.", "A weight decrease of 0.1 predicts a loss change of −0.2, close to the actual −0.19."] },
    { domain: "Technology", title: "Estimate a robot’s speed", scenario: "A robot follows s(t) = t² meters, with t in seconds.", steps: ["Over t = 2 to t = 2.1, the displacement is 0.41 m.", "The average speed on that interval is 4.1 m/s.", "The instantaneous velocity at t = 2 is 4 m/s."] },
    { domain: "Business", title: "Interpret a marginal cost", scenario: "A smooth approximation has cost C(q) = 100 + 2q + q²/10 dollars for quantity q.", steps: ["The difference quotient at q is 2 + q/5 + h/10.", "At q = 10 the limiting marginal cost is $4 per unit.", "One extra unit actually adds $4.10 under this model because the slope changes over the step."] },
    { domain: "Finance", title: "Compare a payoff corner with a smooth slope", scenario: "A toy fee is |p − 2| dollars for a price index p.", steps: ["To the left of 2 the fee falls one dollar per index point.", "To the right it rises one dollar per index point.", "At 2 those slopes disagree, so there is no single instantaneous fee rate."] },
  ],
  python: {
    file: "assets/python/difference_quotients.py",
    description: "Compute secant slopes for a square and check the two sides of a corner.",
    output: "Square at 2, step 0.1: 4.1\nSquare at 2, step -0.1: 3.9\nSquare at 2, step 0: None\nCorner slopes: -1, 1",
    task: "Move the square’s base point from 2 to 3 using the same two nonzero steps.",
    taskAnswer: "The slopes become 6.1 and 5.9, on either side of the derivative 6.",
  },
  exercises: [
    { id: "derivative-square-secant", kind: "number", unit: "number", tolerance: 1e-9, title: "Compute a secant", prompt: "For f(x) = x² at a = 2, what is the secant slope for h = 0.5?", answer: 4.5, distractors: [{ value: 4, feedback: "Four is the limit. At this nonzero step add h to twice the base point." }, { value: 2.25, feedback: "That is the output change. Divide by the step 0.5." }], hints: ["Simplify the difference quotient to 2a + h.", "Substitute a = 2 and h = 0.5."], explanation: "The secant slope is 4 + 0.5 = 4.5." },
    { id: "derivative-zero-step", kind: "choice", title: "Separate a limit from zero-step substitution", prompt: "The derivative exists at a. What is the difference quotient when h = 0?", answer: "undefined", options: [{ id: "undefined", text: "Undefined." }, { id: "zero", text: "Zero.", feedback: "Both numerator and denominator vanish. Their quotient is undefined." }, { id: "derivative", text: "Exactly the derivative.", feedback: "The derivative is the limit of quotients with nonzero h." }], hints: ["Inspect the denominator.", "The derivative uses nearby nonzero steps."], explanation: "At h = 0 the quotient divides by zero." },
    { id: "derivative-square-at-three", kind: "number", unit: "number", tolerance: 0, title: "Take the simplified limit", prompt: "For f(x) = x², what is the derivative at x = 3?", answer: 6, distractors: [{ value: 9, feedback: "Nine is the function value. The derivative comes from the simplified quotient." }, { value: 3, feedback: "The simplified slope has a factor of two times the base input." }], hints: ["The secant slope is 2a + h.", "Let h tend to zero at a = 3."], explanation: "The quotient tends to 2 × 3 = 6." },
    { id: "derivative-corner-test", kind: "choice", title: "Read a corner’s slopes", prompt: "At x = 2 the one-sided derivative limits of |x − 2| are −1 and 1. What follows?", answer: "missing", options: [{ id: "missing", text: "There is no derivative at two." }, { id: "average", text: "The derivative is their average, zero.", feedback: "The two-sided slope limit requires the two sides to agree." }, { id: "jump", text: "The function has a jump in value.", feedback: "Its outputs approach zero from both sides. The slope limits are the quantities that differ." }], hints: ["Compare the left and right slopes.", "A finite two-sided limit must equal both."], explanation: "The slopes disagree, so no derivative exists at the corner." },
    { id: "derivative-linear-change", kind: "number", unit: "number", tolerance: 1e-9, title: "Predict a small output change", prompt: "The derivative is 4 at a. What change does the tangent estimate for step 0.1?", answer: 0.4, distractors: [{ value: 0.41, feedback: "That is the exact square-function change in the example. The tangent estimate keeps only the linear term." }, { value: 4.1, feedback: "That is a secant slope in the square example, not an output change." }], hints: ["Multiply the rate by the input change.", "Compute 4 × 0.1."], explanation: "The tangent estimates an output increase of 0.4." },
    { id: "derivative-units-rate", kind: "choice", title: "Interpret the rate units", prompt: "Position is measured in meters and the input is seconds. In what units is the derivative?", answer: "speed", options: [{ id: "speed", text: "Meters per second." }, { id: "seconds", text: "Seconds per meter.", feedback: "The quotient puts output change in the numerator." }, { id: "squared", text: "Meters per second squared.", feedback: "Those would be acceleration units. This derivative uses one time denominator." }], hints: ["Write the units of the numerator and denominator.", "Divide meters by seconds."], explanation: "The difference quotient and its limiting slope both have units m/s." },
  ],
  checklist: [
    { id: "calculate-signed-secant", text: "I can calculate a secant slope with a positive or negative step." },
    { id: "derive-square-rate", text: "I can simplify a quotient before taking its limit." },
    { id: "test-slope-corner", text: "I can recognize a continuous point that has no derivative." },
    { id: "read-rate-and-units", text: "I can interpret derivative units and estimate a small change using a tangent." },
  ],
  formulas: [
    { id: "secant-difference-quotient", title: "Difference quotient for a signed step", tex: tex`m_h=\frac{f(a+h)-f(a)}{h},\;h\ne0`, plain: "Divide the output change by the signed input change.", meaning: "This slope is defined for two distinct allowed inputs.", keywords: "secant average rate difference quotient signed step" },
    { id: "derivative-limit-definition", title: "Derivative from a limit", tex: tex`f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}`, plain: "Take the common limit of the left and right secant slopes.", meaning: "If the two finite slope limits disagree, the derivative does not exist.", keywords: "derivative first principles tangent instantaneous velocity limit" },
    { id: "first-order-output-change", title: "First-order change from a derivative", tex: tex`f(a+h)-f(a)\approx f'(a)h`, plain: "Use the local slope times a small input change.", meaning: "The rate and input units multiply to the output units.", keywords: "small change linear approximation derivative units marginal" },
  ],
};
