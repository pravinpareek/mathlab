const tex = String.raw;

export const lesson = {
  id: "w13-l01",
  summary: "Use nearby inputs to identify an approach value, compare left and right limits, and justify a limit with a tolerance window.",
  opening: "A pricing calculator has a blank entry at exactly one input, but the numbers on both sides appear to approach four. A different rule jumps at the same input. How can you distinguish a missing value from a genuine disagreement between the sides?",
  objectives: [
    "Read a limit from neighboring values on both sides of a point.",
    "Distinguish a missing or changed function value from a jump.",
    "Justify a simple limit by choosing an input window for any stated output tolerance.",
  ],
  sections: [
    { id: "intuition", title: "Look around the point", minutes: 6 },
    { id: "explore", title: "Approach from both sides and fit a tolerance band", minutes: 9 },
    { id: "derivations", title: "Derive an approach value and a tolerance rule", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Probe nearby inputs in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The limit describes nearby behavior", text: "Move x closer to a while keeping x different from a. If the outputs are forced arbitrarily close to one target L, that target is the limit. A missing or different value at a leaves this comparison of nearby inputs unchanged." },
    { title: "Check the two directions separately", text: "Inputs below a can approach a different target from inputs above a. When the domain approaches a from both sides, a two-sided finite limit requires two equal finite one-sided limits. A jump fails this test even if the rule assigns a value at the jump." },
    { title: "A limit gives a guarantee beyond sampled inputs", text: "A table or graph can suggest a target. A tolerance argument gives a guarantee. For every output tolerance around the proposed limit, there must be an input radius that keeps all sufficiently near inputs within the band." },
  ],
  labs: ["approach-limit", "explore-limit-window"],
  derivations: [
    { title: "Cancel only at nearby nonzero denominators", steps: [
      { text: "For x different from two, factor the numerator and cancel x − 2. For x = two the original expression is undefined. The simpler rule agrees with it at every other input.", math: tex`\begin{gathered}\frac{x^2-4}{x-2}=\frac{(x-2)(x+2)}{x-2}\\=x+2,\quad x\ne2\end{gathered}`, plain: "The quotient equals x plus two only where the original denominator is nonzero." },
      { text: "At x = 2 − h and 2 + h with positive h, the outputs are 4 − h and 4 + h. They approach four together. At the point, even assigning a value of one would leave the limit four.", math: tex`\lim_{x\to2}\frac{x^2-4}{x-2}=4`, plain: "Both sides approach four even though the original quotient has no value at x equals two." },
    ] },
    { title: "Compare the left and right targets", steps: [
      { text: "In the jump example use x + 1 below two and x + 3 above two. From below the outputs approach three, and from above they approach five.", math: tex`\lim_{x\to2^-}f(x)=3,\quad\lim_{x\to2^+}f(x)=5`, plain: "The left limit is three and the right limit is five." },
      { text: "Choose a tolerance less than one. The bands around three and five then have no overlap. No single target can agree with both one-sided limits. For continuity at a the two-sided limit must exist and equal the assigned value.", math: tex`\begin{gathered}f\text{ continuous at }a\\\Longleftrightarrow\lim_{x\to a}f(x)=f(a)\end{gathered}`, plain: "Continuity requires a defined function value equal to the approach value." },
    ] },
    { title: "Turn an output tolerance into an input radius", steps: [
      { text: "To show that x² approaches four at two, factor its deviation. If the distance from two is less than one, then x lies between one and three, so |x + 2| is less than five.", math: tex`\begin{gathered}|x^2-4|=|x-2|\,|x+2|\\<5|x-2|\end{gathered}`, plain: "Within one input unit, five times the input error bounds the output error for nearby x different from two." },
      { text: "For any ε > 0 choose δ = min(1, ε/5). Whenever the input distance is positive and less than δ, the output error is below 5δ, which is at most ε. This works for every tolerance, so the limit is four.", math: tex`\begin{gathered}\delta=\min(1,\varepsilon/5)\\
        0<|x-2|<\delta\\\Rightarrow |x^2-4|<\varepsilon\end{gathered}`, plain: "Choose a narrow enough window that all noncentral inputs in it satisfy the requested output tolerance." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Check a score threshold", scenario: "A policy emits score x below confidence 0.7 and x + 0.2 above it.", steps: ["The left limit is 0.7.", "The right limit is 0.9.", "Setting the exact-threshold output to either value leaves a jump."] },
    { domain: "Technology", title: "Evaluate a removable singularity", scenario: "An intermediate expression (s² − 4)/(s − 2) is used near s = 2.", steps: ["Away from two it agrees with s + 2.", "Both sides approach four.", "A continuous extension defines the missing output as four."] },
    { domain: "Business", title: "Separate a fee breakpoint from a missing price", scenario: "A usage price is 10 + x dollars below x = 5 and 15 + x above it.", steps: ["Approaching five from below gives $15.", "Approaching from above gives $20.", "A special price at exactly five does not remove the five-dollar difference between the limits."] },
    { domain: "Finance", title: "Check the local stability of a toy quadratic", scenario: "A hypothetical dimensionless sensitivity is f(x) = x² near x = 2. Allow output error below 0.1.", steps: ["The radius min(1, 0.1/5) equals 0.02.", "Any input closer than 0.02 yields output error below 0.1.", "For example, 2.01 gives 4.0401, an error of 0.0401."] },
  ],
  python: {
    file: "assets/python/local_limits.py",
    description: "Use decimal probes to compare both approaches and test a tolerance window.",
    output: "Hole probes = (3.99, 4.01)\nJump probes = (2.99, 5.01)\nWindow delta 0.25 fits epsilon 0.5: False\nWindow delta 0.1 fits epsilon 0.5: True",
    task: "Set the probe distance to 0.001. Compare the change in the two nearby outputs.",
    taskAnswer: "The hole probes are 3.999 and 4.001. The jump probes are 2.999 and 5.001.",
  },
  exercises: [
    { id: "limit-removable-four", kind: "number", unit: "number", tolerance: 0, title: "Find the removable limit", prompt: "What is the limit of (x² − 4)/(x − 2) as x approaches 2?", answer: 4, distractors: [{ value: 0, feedback: "Substituting gives an undefined quotient. Factor before examining nearby inputs." }, { value: 2, feedback: "Two is the input being approached. The nearby rule is x + 2." }], hints: ["Factor x² − 4.", "For x near but different from two, the quotient equals x + 2."], explanation: "The nearby outputs follow x + 2 and approach four." },
    { id: "limit-assign-value", kind: "choice", title: "Change just the value at the point", prompt: "Both sides approach four, but someone sets f(2) = 1. What happens to the limit at two?", answer: "four", options: [{ id: "four", text: "It remains four." }, { id: "one", text: "It becomes one.", feedback: "Nearby inputs different from two still have the same outputs." }, { id: "missing", text: "It ceases to exist.", feedback: "The one-sided approach values still agree." }], hints: ["A limit uses inputs near the point.", "No value away from two was changed."], explanation: "The limit stays four, and the rule is discontinuous at two." },
    { id: "limit-left-jump", kind: "number", unit: "number", tolerance: 0, title: "Read the left-hand approach", prompt: "Below x = 2 use x + 1, and above it use x + 3. What is the left-hand limit?", answer: 3, distractors: [{ value: 5, feedback: "Five comes from the rule on the right." }, { value: 4, feedback: "A one-sided limit uses that side’s rule. It does not average the two targets." }], hints: ["For the left side the inputs are strictly below two.", "Use x + 1 as x approaches two."], explanation: "The left rule approaches 2 + 1 = 3." },
    { id: "limit-jump-decision", kind: "choice", title: "Compare two unequal sides", prompt: "The left limit is 3, and the right limit is 5. What is the two-sided limit?", answer: "none", options: [{ id: "none", text: "It does not exist." }, { id: "mean", text: "It is four.", feedback: "The average of two distinct approach values is not a common approach value." }, { id: "left", text: "It is three.", feedback: "The right-hand side also has to approach the same target." }], hints: ["A finite two-sided limit must agree with each one-sided limit.", "The sides give different numbers."], explanation: "The disagreement prevents a two-sided limit." },
    { id: "limit-epsilon-radius", kind: "number", unit: "number", tolerance: 1e-9, title: "Choose the sufficient input radius", prompt: "For x² near two, use δ = min(1, ε/5). What radius does this rule give for ε = 0.25?", answer: 0.05, distractors: [{ value: 0.25, feedback: "That is the output tolerance. The radius uses epsilon divided by five." }, { value: 1, feedback: "Select the smaller of one and 0.25/5." }], hints: ["First compute 0.25 divided by five.", "Compare the result with one."], explanation: "Use δ = min(1, 0.05) = 0.05." },
    { id: "limit-samples-proof", kind: "choice", title: "Tell a probe from a guarantee", prompt: "A few nearby outputs agree with a proposed limit. What would establish the limit for every tolerance?", answer: "window", options: [{ id: "window", text: "Show an input radius that works for all nearby noncentral inputs at each tolerance." }, { id: "sample", text: "Find one more matching sample.", feedback: "A finite list can suggest a limit and still miss some inputs." }, { id: "point", text: "Set the function value to the proposed limit.", feedback: "The limit is determined by nearby outputs, regardless of that one assignment." }], hints: ["A limit guarantee applies at arbitrarily small tolerances.", "It must cover every input within the chosen punctured window."], explanation: "An input window for every output tolerance establishes the limit." },
  ],
  checklist: [
    { id: "read-both-sides-limit", text: "I can estimate the two one-sided limits from nearby inputs." },
    { id: "distinguish-value-and-limit", text: "I can explain why changing a single value leaves an existing limit unchanged." },
    { id: "recognize-jump-continuity", text: "I can identify jumps, holes, and continuous points." },
    { id: "justify-limit-tolerance", text: "I can use a bound to choose a radius that meets any requested tolerance." },
  ],
  formulas: [
    { id: "two-sided-limit-agreement", title: "Agreement of one-sided limits", tex: tex`\begin{gathered}\lim_{x\to a}f(x)=L\\\iff\lim_{x\to a^-}f(x)=\lim_{x\to a^+}f(x)=L\end{gathered}`, plain: "Both one-sided limits must exist and agree with the same number.", meaning: "A function value at a is independent of the two-sided limit test.", keywords: "limit left hand right hand jump approach function value" },
    { id: "limit-tolerance-criterion", title: "Output tolerance and input radius", tex: tex`\begin{gathered}\forall\varepsilon>0\ \exists\delta>0\\0<|x-a|<\delta\\\Rightarrow |f(x)-L|<\varepsilon\end{gathered}`, plain: "Choose an input radius for every positive output tolerance.", meaning: "Every allowed input inside the radius, with a excluded, must satisfy the output band.", keywords: "epsilon delta limit punctured neighborhood tolerance proof" },
    { id: "continuity-point-test", title: "Continuity at a point", tex: tex`\lim_{x\to a}f(x)=f(a)`, plain: "Compare the two-sided limit with the defined value at the point.", meaning: "Both must exist and match.", keywords: "continuity function value removable hole limit" },
  ],
};
