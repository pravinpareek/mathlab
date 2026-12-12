import { integerSquareInputs, traceAffine, undoAffine } from "../composition.js";

const tex = String.raw;

export const lesson = {
  id: "w02-l04",
  summary: "Follow a value through two rules, reverse the steps when you can, and identify when an output has lost information about its input.",
  opening: "Two quotes start at $100. One applies a 25% discount before adding a $20 fee. The other adds the fee and then applies the discount. What does each quote show, and how could you recover the original price?",
  objectives: [
    "Evaluate a composition in order and check the input to each stage.",
    "Derive an inverse for a reversible transformation and check it on both sides.",
    "Find collisions that prevent inversion and explain how a domain restriction can remove them.",
  ],
  sections: [
    { id: "intuition", title: "Follow the value", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The output of one rule becomes the input to the next", text: "Imagine a receipt moving through two stations. The discount station multiplies the amount it receives by 0.75. The fee station adds $20. When the fee station comes first, the discount also applies to that fee. The order changes which subtotal each station sees." },
    { title: "To retrace your route, undo the last step first", text: "A final charge of $95 came from discounting first and adding a fee last. Subtract that last $20 to recover the discounted subtotal of $75. Then divide by 0.75 to recover $100. Adding 25% to $75 would use the smaller, discounted amount as the baseline." },
    { title: "Recovery requires one possible source", text: "If a rule squares its input, a result of 9 could come from −3 or 3. The result alone cannot tell you which input was used. If the rule accepts only nonnegative inputs, then the same 9 comes from 3 alone." },
  ],
  labs: ["composition-pipeline", "inverse-collisions"],
  derivations: [
    {
      title: "Compose two functions in the order they run",
      steps: [
        { text: "In g composed with f, the inner rule f runs first. The original input must be allowed by f, and the intermediate value f(x) must be allowed by g. For example, adding four and then taking a real square root requires x + 4 ≥ 0.", math: tex`\begin{gathered}(g\circ f)(x)=g(f(x))\\ x\in D_f,\quad f(x)\in D_g\end{gathered}`, plain: "In (g composed with f)(x), evaluate f at x first, then use f(x) as the input to g." },
        { text: "Let f multiply by 0.75 and let g add $20. Discounting first preserves the entire fee. Adding the fee first includes it in the amount multiplied by 0.75. At $100 the results differ by $5, which is 25% of the fee.", math: tex`\begin{aligned}g(f(100))&=0.75(100)+20\\&=95\\ f(g(100))&=0.75(100+20)\\&=90\end{aligned}`, plain: "Discount then fee gives $95. Fee then discount gives $90." },
      ],
    },
    {
      title: "Reverse both the actions and their order",
      steps: [
        { text: "Write the discount-then-fee rule as y = 0.75x + 20. Subtract the fee from both sides and divide by 0.75. If the original prices are nonnegative, the inverse accepts only final prices of at least $20.", math: tex`\begin{gathered}h(x)=0.75x+20,\quad x\ge0\\h^{-1}(y)=\frac{y-20}{0.75},\quad y\ge20\end{gathered}`, plain: "If h discounts by 25% then adds $20, its inverse subtracts $20 and divides by 0.75." },
        { text: "For a reversible chain, undo the outer rule first. The symbol f⁻¹ denotes the rule that recovers the input. Check that going forward and back returns x, and that going back and forward returns y. These checks use the original domain and range respectively.", math: tex`\begin{gathered}(g\circ f)^{-1}=f^{-1}\circ g^{-1}\\h^{-1}(h(x))=x\\h(h^{-1}(y))=y\end{gathered}`, plain: "The inverse of applying f then g applies inverse g then inverse f. A round trip must return the starting value on either allowed side." },
      ],
    },
    {
      title: "Check whether the output identifies a single input",
      steps: [
        { text: "A function has an inverse on its output range only if each output comes from exactly one allowed input. On a graph, a horizontal line hitting two points exposes a collision. Squaring on the full real line has a collision at y = 9.", math: tex`(-3)^2=3^2=9`, plain: "Both −3 and 3 square to 9, so that output cannot identify one original input." },
        { text: "Restrict squaring to nonnegative inputs and every output has one nonnegative source. Its inverse is the nonnegative square root. If you restrict to nonpositive inputs instead, the inverse chooses the negative branch, with zero fixed. In either case the inverse’s domain is the forward output range.", math: tex`\begin{gathered}q(x)=x^2,\quad x\ge0\\q^{-1}(y)=\sqrt{y},\quad y\ge0\end{gathered}`, plain: "On nonnegative inputs, square then square root returns the input. On nonpositive inputs the inverse is minus the square root." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI",
      title: "Find where preprocessing loses information",
      scenario: "A model pipeline subtracts 10 from a sensor reading, divides by 2, then clips the result into the range [0, 1]. Clipping sends anything below 0 to 0 and anything above 1 to 1.",
      steps: ["Input 12 becomes 1 after scaling and stays 1 after clipping.", "Input 14 becomes 2 after scaling and is clipped to 1.", "Both inputs produce the same model feature. You can invert the scaling step when its output is available. The clipped value of 1 alone cannot recover the original reading."],
    },
    {
      domain: "Technology",
      title: "Recover raw ticks from an aligned timestamp",
      scenario: "Each tick represents 0.5 milliseconds. The reader converts ticks to milliseconds and then adds a 12 ms alignment offset. The recorded value is 62 ms.",
      steps: ["The forward rule is t = 0.5n + 12, where n is a count of ticks.", "Undo the offset first to recover 50 ms. Then divide by 0.5 ms per tick to get 100 ticks.", "Check by converting those 100 ticks to 50 ms and adding the 12 ms offset again."],
    },
    {
      domain: "Business",
      title: "Compare two discount policies",
      scenario: "A sale starts at $200, with a 20% discount and a $15 handling fee. One policy discounts merchandise only, and the other discounts merchandise plus the fee.",
      steps: ["Discount merchandise first to get 0.80 × 200 + 15 = $175.", "Add the fee first to get 0.80 × (200 + 15) = $172.", "The second result is $3 lower because it discounts the $15 fee. To recover merchandise cost from $175 under the first policy, subtract $15 and then divide by 0.80."],
    },
    {
      domain: "Finance",
      title: "Recognize when rounded totals cannot be inverted",
      scenario: "A report rounds positive invoice totals to the nearest dollar, with half dollars rounded up. It displays $10.",
      steps: ["An exact total of $9.60 and an exact total of $10.20 both display as $10.", "All values from $9.50 inclusive up to $10.50 exclusive map to $10 under that rule.", "Use the underlying invoice or ledger for the original cents. The displayed total gives a range of possible inputs."],
    },
  ],
  python: {
    file: "assets/python/composition_inverses.py",
    description: "Run this file with Python 3. Each stage has an exact multiplier and a fixed addition. The script runs the stages in each order and checks the inverse of the first chain.",
    output: "Discount then fee: $95.00\nFee then discount: $90.00\nRecovered starting price: $100.00",
    task: "Change the fee from $20 to $30. Predict the two final prices and the price recovered by the inverse.",
    taskAnswer: "Discount then fee gives $105. Fee then discount gives $97.50. Subtracting $30 from $105 and dividing by 0.75 recovers $100.",
  },
  exercises: [
    {
      id: "order", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Read the composition from the inside",
      prompt: "Let f(x) = x + 5 and g(x) = 3x. What is (g ∘ f)(4)?",
      answer: traceAffine(4, [{ fixed: 5, rate: 1 }, { fixed: 0, rate: 3 }]).at(-1),
      hints: ["Write (g ∘ f)(4) as g(f(4)).", "Add five to four first, then multiply the resulting nine by three."],
      distractors: [
        { value: 17, feedback: "That multiplies four by three before adding five. Here f runs before g." },
        { value: 12, feedback: "That is g(4). First use f to get the input to g." },
      ],
      explanation: "f(4) = 9. Then g(9) = 27, so (g ∘ f)(4) = 27.",
    },
    {
      id: "intermediate", kind: "choice", title: "Check the intermediate input",
      prompt: "Let f(x) = x − 3 for real x, and let g(t) = √t for t ≥ 0. Which inputs are allowed for (g ∘ f)(x)?",
      answer: "from-three",
      options: [
        { id: "from-zero", text: "x ≥ 0", feedback: "The square root sees x − 3. A nonnegative original input between zero and three still gives a negative intermediate value." },
        { id: "from-three", text: "x ≥ 3" },
        { id: "below-three", text: "x ≤ 3", feedback: "Values below three make x − 3 negative. The square root requires a nonnegative input." },
      ],
      hints: ["Find what expression is sent into the square root.", "Solve x − 3 ≥ 0."],
      explanation: "(g ∘ f)(x) = √(x − 3). The square root is real when x − 3 ≥ 0, so x ≥ 3. At x = 3 the result is zero.",
    },
    {
      id: "restore", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Undo a discount and a fee",
      prompt: "A charge equals 0.80x + 12 dollars. The final charge is $76. What was the starting amount x in dollars?",
      answer: undoAffine(76, [{ fixed: 0, rate: 0.8 }, { fixed: 12, rate: 1 }]).values.at(-1),
      hints: ["Undo the last step in the pricing rule first.", "Subtract the $12 fee to recover the discounted subtotal, then divide by 0.80."],
      distractors: [
        { value: 83, feedback: "That divides before subtracting the fee. The fee was added last, so remove it first." },
        { value: 64, feedback: "$64 is the discounted subtotal. Divide it by 0.80 to recover the starting amount." },
      ],
      explanation: "(76 − 12) ÷ 0.80 = 80 dollars. Check that 0.80 × 80 + 12 = 76.",
    },
    {
      id: "inverse-rule", kind: "choice", title: "Derive the inverse rule",
      prompt: "For h(x) = 3x − 6, which rule recovers x from an output y?",
      answer: "undo",
      options: [
        { id: "same-order", text: "y/3 + 6", feedback: "Subtracting six is the last forward step. Add six before dividing by three." },
        { id: "reciprocal", text: "1/(3y − 6)", feedback: "This is the reciprocal of the rule evaluated at y. Recovery requires solving y = 3x − 6 for x." },
        { id: "undo", text: "(y + 6)/3" },
      ],
      hints: ["Write y = 3x − 6 and isolate x.", "Add six to both sides, then divide by three."],
      explanation: "From y + 6 = 3x, divide by three to get (y + 6)/3. At y = 9 the inverse gives 5, and h(5) = 9.",
    },
    {
      id: "collision", kind: "choice", title: "Find a collision before claiming an inverse",
      prompt: "On all real inputs from −5 to 5, why does q(x) = x² have no inverse on its full output range?",
      answer: "two-sources",
      options: [
        { id: "negative-input", text: "Negative inputs have no output.", feedback: "Negative numbers can be squared. For example, −2 gives the output 4." },
        { id: "two-sources", text: "The output 4 comes from both −2 and 2." },
        { id: "zero-only", text: "The output 0 comes from more than one input.", feedback: "Only x = 0 squares to zero. A nonzero output such as 4 reveals the ambiguity." },
      ],
      hints: ["Check both a positive input and its negative.", "Compare (−2)² and 2²."],
      explanation: "Both −2 and 2 map to 4. One collision anywhere in the domain prevents an inverse function on the full output range.",
    },
    {
      id: "restricted", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Use the domain restriction to pick the inverse",
      prompt: "Now restrict q(x) = x² to the real inputs −5 ≤ x ≤ 0. What is q⁻¹(16)?",
      answer: integerSquareInputs(16, -5, 0)[0],
      hints: ["List the two real numbers that square to 16.", "Choose the source that is allowed by the nonpositive domain."],
      distractors: [
        { value: 4, feedback: "4 squares to 16, but it lies outside the restricted input domain." },
        { value: -16, feedback: "The source must square to 16. Squaring −16 gives 256." },
      ],
      explanation: "Both −4 and 4 square to 16. The nonpositive domain allows only −4, so q⁻¹(16) = −4.",
    },
  ],
  checklist: [
    { id: "order", text: "I can evaluate an inner rule first and check whether its output is allowed by the outer rule." },
    { id: "reverse", text: "I can undo a reversible sequence from the last step to the first." },
    { id: "round-trip", text: "I can use both round trips to check a proposed inverse on its allowed inputs." },
    { id: "collision", text: "I can identify an output with two sources and explain how restricting the domain affects its inverse." },
  ],
  formulas: [
    { id: "composition-order", title: "Composition and its input rule", tex: tex`\begin{gathered}(g\circ f)(x)=g(f(x))\\ x\in D_f,\quad f(x)\in D_g\end{gathered}`, plain: "Apply f to x, then g to f(x). Both inputs must be allowed by the appropriate rule.", meaning: "Evaluate the inner function first and check the intermediate output before using it as the next input.", keywords: "function composition order inside pipeline intermediate domain" },
    { id: "inverse-affine", title: "Inverse of a scale and shift", tex: tex`\begin{gathered}h(x)=ax+b,\quad a\ne0\\h^{-1}(y)=\frac{y-b}{a}\end{gathered}`, plain: "Undo y = ax + b by subtracting b, then dividing by a, provided a is nonzero.", meaning: "The inverse is defined for outputs actually reached by the forward rule.", keywords: "undo affine transformation inverse subtract divide scaling shift" },
    { id: "inverse-order", title: "Inverse order and round trips", tex: tex`\begin{gathered}(g\circ f)^{-1}=f^{-1}\circ g^{-1}\\h^{-1}(h(x))=x\\h(h^{-1}(y))=y\end{gathered}`, plain: "Undo the outer function first, then the inner one. Both round trips return their starting inputs.", meaning: "For reversible stages, check the first identity on the original domain and the second on the forward range.", keywords: "inverse composition reverse order identity round trip" },
    { id: "square-branch", title: "Inverse of squaring on nonnegative inputs", tex: tex`\begin{gathered}q(x)=x^2,\quad x\ge0\\q^{-1}(y)=\sqrt{y},\quad y\ge0\end{gathered}`, plain: "For nonnegative x, the inverse of x squared is the nonnegative square root.", meaning: "Restricting the domain keeps an output from having both a positive and negative source.", keywords: "one to one injective horizontal line square root collision branch" },
  ],
};
