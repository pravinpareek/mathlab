const tex = String.raw;

export const lesson = {
  id: "w13-l05",
  summary: "Differentiate a moving accumulation and recover signed net change by subtracting antiderivative values.",
  opening: "A pump dashboard can display the current flow or the total net volume added since startup. Why is the slope of the total-volume curve exactly the flow? And how can you calculate the volume added between two times without adding thousands of rectangles?",
  objectives: [
    "Show why differentiating an integral with a moving upper endpoint recovers a continuous rate.",
    "Evaluate a definite integral by subtracting antiderivative endpoint values.",
    "Interpret the difference as signed net change, including reversed or equal endpoints.",
  ],
  sections: [
    { id: "intuition", title: "Connect rates and accumulations", minutes: 6 },
    { id: "explore", title: "Move an endpoint and subtract antiderivative values", minutes: 9 },
    { id: "derivations", title: "Derive both parts of the theorem", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute net changes from endpoints", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Moving the endpoint adds a short strip", text: "When you move the upper endpoint by h, the difference between the two accumulations is the integral over the short interval that was added. Dividing by h gives the average rate on that interval." },
    { title: "Continuity makes that short average local", text: "As both ends of the strip converge to the same input, continuity forces all the rates in the strip close to its rate at that input. The average rate approaches the same number, which becomes the derivative of the accumulation." },
    { title: "One antiderivative stores every interval’s net change", text: "If the derivative of F is the rate r, then the change F(b) − F(a) is the total signed contribution from a to b. Adding a constant to F moves both values equally and leaves their difference unchanged." },
  ],
  labs: ["follow-accumulation-slope", "subtract-antiderivative-endpoints"],
  derivations: [
    { title: "Compare two nearby accumulated totals", steps: [
      { text: "For a continuous rate r define A(x) as its integral from a fixed origin a to x. Write ΔA for A(x + h) − A(x). Additivity cancels the shared portion of the integrals. For a negative step, the remaining integral goes in reversed orientation.", math: tex`\begin{gathered}A(x)=\int_a^x r(t)\,dt\\
        \Delta A=\int_x^{x+h}r(t)\,dt\end{gathered}`, plain: "Only the signed integral over the short interval survives the subtraction." },
      { text: "Divide the accumulation change ΔA by the signed step h. For a negative step, reversing both the integral and the step leaves the ordinary average over that short interval. As h tends to zero, continuity brings every rate within any requested tolerance of r(x). The average is within the same tolerance, so the derivative is r(x).", math: tex`\begin{gathered}\frac{\Delta A}h
        =\frac1h\int_x^{x+h}r(t)\,dt\\A'(x)=r(x)\end{gathered}`, plain: "The derivative of the accumulation equals the local rate wherever the rate is continuous in the interior." },
    ] },
    { title: "Replace the accumulation by any antiderivative", steps: [
      { text: "Suppose F′ = r. Both F and A have the same derivative. On the interval their difference has derivative zero, so it is constant by the mean value theorem. Since A(a) = 0, that constant is F(a).", math: tex`\begin{gathered}(F-A)'=0\\A(x)=F(x)-F(a)\end{gathered}`, plain: "Subtract the antiderivative’s value at the accumulation origin to match the zero starting value." },
      { text: "At x = b this gives the endpoint formula. Changing F to F + C adds C to both terms and cancels. Interchanging the endpoints reverses the subtraction. If they coincide the difference is zero.", math: tex`\int_a^b r(t)\,dt=F(b)-F(a)`, plain: "Evaluate the same antiderivative at the upper and lower endpoints. Subtract lower from upper." },
    ] },
    { title: "Verify both directions in worked examples", steps: [
      { text: "For r(t) = t − 1, choose F(t) = t²/2 − t. Since F(0) = 0, A(x) equals F(x). Its short average from x to x + h simplifies to x − 1 + h/2. At x = 2 the total accumulation is zero while its derivative is one.", math: tex`\begin{gathered}A(2)=2^2/2-2=0\\
        \frac{\Delta A}h=x-1+h/2\end{gathered}`, plain: "The total at an endpoint and its current slope describe different quantities." },
      { text: "For r(t) = t² − 1, an antiderivative is t³/3 − t. From zero to two it gives 8/3 − 2 = 2/3. Splitting at one gives a negative contribution −2/3 and a positive contribution 4/3. Their sum is 2/3. Reversing the whole interval yields −2/3.", math: tex`\begin{gathered}F(t)=t^3/3-t\\
        \int_0^2(t^2-1)\,dt\\=F(2)-F(0)=2/3\end{gathered}`, plain: "Subtract endpoints to get signed net change even when the rate changes sign inside." },
    ] },
  ],
  labs: ["follow-accumulation-slope", "subtract-antiderivative-endpoints"],
  applications: [
    { domain: "AI", title: "Measure throughput only during a test window", scenario: "A server model gives output accumulation F(t) = 20t + t² examples, with time in seconds.", steps: ["The instantaneous throughput is 20 + 2t examples per second.", "The outputs counted from t = 1 to t = 3 are F(3) − F(1).", "That difference is 69 − 21 = 48 examples in the model."] },
    { domain: "Technology", title: "Recover displacement from velocity", scenario: "Velocity is v(t) = 3 − 2t meters per second over t = 0 to 3.", steps: ["An antiderivative is 3t − t² meters.", "The endpoint values at both ends are zero.", "The net displacement is zero, although the velocity was nonzero over most of the interval."] },
    { domain: "Business", title: "Recover a cost change from a marginal cost", scenario: "A model’s marginal cost for quantity q is 3 + 2q dollars per unit.", steps: ["An antiderivative is 3q + q² dollars, up to a fixed cost.", "At q = 4 this gives 28 and at q = 2 it gives 10.", "Increasing quantity from two to four adds $18 independently of the fixed cost."] },
    { domain: "Finance", title: "Compute a modeled net cash change", scenario: "A fictional cash-flow rate is t² − 1 dollars per month on the first two months.", steps: ["The rate is negative before month one and positive afterward.", "Its antiderivative is t³/3 − t dollars.", "The net change is 2/3 dollar. The signed integral permits cancellation across the two periods."] },
  ],
  python: {
    file: "assets/python/fundamental_calculus.py",
    description: "Check both endpoint directions with exact fractions and compute short-window rates for a moving accumulation.",
    output: "Forward integral = 2/3\nReversed integral = -2/3\nWith added constant 10 = 2/3\nAverage from x = 2 with h = 0.1: 1.05\nAverage from x = 2 with h = -0.1: 0.95",
    task: "Evaluate the quadratic rate’s integral from one to two.",
    taskAnswer: "Use F(2) − F(1) = 2/3 − (−2/3) = 4/3.",
  },
  exercises: [
    { id: "ftc-current-rate", kind: "number", unit: "number", tolerance: 0, title: "Read the accumulation’s derivative", prompt: "A(x) accumulates the continuous rate r(t) = t − 1 from 0 to x. What is A′(2)?", answer: 1, distractors: [{ value: 0, feedback: "Zero is the current net accumulation. Its slope is the current rate." }, { value: 2, feedback: "Evaluate r(2) = 2 − 1." }], hints: ["The moving-endpoint derivative equals the integrand at that endpoint.", "Use r(2)."], explanation: "The accumulation has slope r(2) = 1." },
    { id: "ftc-constant-cancels", kind: "choice", title: "Add a constant to an antiderivative", prompt: "What happens to F(b) − F(a) when the same 10 is added to the antiderivative everywhere?", answer: "same", options: [{ id: "same", text: "The difference stays the same." }, { id: "rise", text: "It increases by ten.", feedback: "Ten is added to both endpoint values and cancels." }, { id: "zero", text: "It becomes zero.", feedback: "Only the common constant cancels. The original difference remains." }], hints: ["Write the difference with 10 at both endpoints.", "Combine the two constant terms."], explanation: "(F(b) + 10) − (F(a) + 10) equals the original difference." },
    { id: "ftc-evaluate-linear-rate", kind: "number", unit: "number", tolerance: 0, title: "Use antiderivative endpoints", prompt: "The rate is 2t and an antiderivative is t². What is the integral from 1 to 3?", answer: 8, distractors: [{ value: 9, feedback: "Subtract the lower endpoint value one from the upper value nine." }, { value: 4, feedback: "Evaluate the antiderivative at the two endpoints before subtracting." }], hints: ["The upper value is 3² and the lower value 1².", "Subtract one from nine."], explanation: "The integral is 3² − 1² = 8." },
    { id: "ftc-reverse-sign", kind: "choice", title: "Reverse the endpoints", prompt: "A definite integral from a to b equals 5. What is the integral from b to a?", answer: "negative", options: [{ id: "negative", text: "−5." }, { id: "positive", text: "5.", feedback: "Reversing the endpoints reverses the order of subtraction." }, { id: "zero", text: "0.", feedback: "A nonzero forward difference becomes its negative." }], hints: ["Write the two endpoint subtractions.", "Interchanging the terms changes the sign."], explanation: "F(a) − F(b) is the negative of F(b) − F(a)." },
    { id: "ftc-equal-endpoint", kind: "number", unit: "number", tolerance: 0, title: "Accumulate over a zero-width interval", prompt: "What is the integral of t² + 1 from 2 to 2?", answer: 0, distractors: [{ value: 5, feedback: "Five is the integrand’s value. The interval has zero width." }, { value: 2, feedback: "The endpoints coincide, so their antiderivative values cancel." }], hints: ["Evaluate the same antiderivative twice at t = 2.", "Subtract those equal values."], explanation: "Any such integral over equal endpoints is zero." },
    { id: "ftc-short-average", kind: "choice", title: "Interpret the moving-endpoint quotient", prompt: "For positive h, what does [A(x + h) − A(x)]/h represent?", answer: "average", options: [{ id: "average", text: "The average rate over the short interval." }, { id: "total", text: "The total accumulation from the original starting point." , feedback: "Subtracting A(x) cancels the earlier accumulation." }, { id: "always", text: "Exactly the instantaneous rate for every h." , feedback: "The finite interval can contain different rates. The average approaches the local rate as h shrinks." }], hints: ["The numerator is the short interval’s net change.", "Divide that amount by the interval width."], explanation: "The quotient gives the local window’s average, whose limit is the instantaneous rate." },
  ],
  checklist: [
    { id: "reason-moving-integral", text: "I can explain why a continuous rate is recovered by differentiating an accumulation." },
    { id: "compute-antiderivative-change", text: "I can use an antiderivative to compute signed net change between endpoints." },
    { id: "check-constant-orientation", text: "I can handle an additive constant, reversed bounds, and equal bounds." },
    { id: "distinguish-accumulation-rate", text: "I can distinguish the accumulated amount, a window average, and the instantaneous rate." },
  ],
  formulas: [
    { id: "ftc-moving-upper-endpoint", title: "Derivative of an accumulation", tex: tex`\frac{d}{dx}\int_a^x r(t)\,dt=r(x)`, plain: "The derivative with respect to the upper endpoint gives the rate at that endpoint.", meaning: "Use continuity of the rate at the interior point.", keywords: "fundamental theorem calculus part one derivative accumulated rate upper endpoint" },
    { id: "ftc-endpoint-evaluation", title: "Antiderivative endpoint difference", tex: tex`\int_a^b r(t)\,dt=F(b)-F(a)`, plain: "Subtract the antiderivative’s value at the lower endpoint from the value at the upper endpoint.", meaning: "Use any antiderivative F of the continuous rate on the interval.", keywords: "fundamental theorem calculus part two net change endpoint evaluation" },
    { id: "ftc-reversed-and-equal-bounds", title: "Reversed and equal integral bounds", tex: tex`\begin{gathered}\int_b^a r(t)\,dt=-\int_a^b r(t)\,dt\\\int_a^a r(t)\,dt=0\end{gathered}`, plain: "Reversing endpoints reverses the sign. Equal endpoints give zero.", meaning: "Signed area depends on the orientation of the interval.", keywords: "integration bounds reverse equal zero orientation" },
  ],
};
