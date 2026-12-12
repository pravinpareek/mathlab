const tex = String.raw;

export const lesson = {
  id: "w13-l04",
  summary: "Add rate-times-width rectangles, take their fine-partition limit, and distinguish signed net change from total movement.",
  opening: "A tank report lists flow in liters per minute, and the rate changes over time. To calculate liters moved, you have to account for how long each rate acts. An integral is the limit of adding those short-interval changes.",
  objectives: [
    "Build left, midpoint, and right Riemann sums for a continuous rate.",
    "Derive a definite integral from an exact rectangle-sum limit.",
    "Use signed areas to compute net change and distinguish it from total movement.",
  ],
  sections: [
    { id: "intuition", title: "Give each rate a duration", minutes: 6 },
    { id: "explore", title: "Refine rectangles and compare signed flow", minutes: 9 },
    { id: "derivations", title: "Take the limit of accumulated changes", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Approximate rate integrals in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Rate multiplied by duration gives an amount", text: "A flow of 2 liters per minute acting for half a minute moves one liter. With a varying rate, approximate it as constant over short intervals, calculate the amounts, and add them." },
    { title: "Sampling choices differ on a finite grid", text: "On an increasing curve, a left-edge rectangle stays below the curve and a right-edge rectangle stays above it. For a continuous rate, their estimates converge as the widths shrink. Midpoints also converge, though they need not give an exact finite estimate." },
    { title: "Signs distinguish direction", text: "A negative flow subtracts from net change. For total movement, count the magnitude in each direction and add. Net zero can occur with substantial inflow and outflow." },
  ],
  labs: ["compare-rectangle-sums", "compare-signed-flow"],
  derivations: [
    { title: "Assign a height to every subinterval", steps: [
      { text: "Split [a, b] into n equal intervals. Each has width (b − a)/n. Select one point tᵢ* within each subinterval. The corresponding rate multiplied by that width approximates the change over the subinterval.", math: tex`\begin{gathered}\Delta t=(b-a)/n\\S_n=\sum_{i=1}^n r(t_i^*)\,\Delta t\end{gathered}`, plain: "Multiply one sampled rate per interval by its width and add the resulting signed amounts." },
      { text: "With a continuous rate on a closed interval, these sums converge to the same definite integral as n grows, irrespective of choosing the left edge, midpoint, or right edge. A finite list of samples is an estimate unless you can establish exactness.", math: tex`\int_a^b r(t)\,dt=\lim_{n\to\infty} S_n`, plain: "The definite integral is the common fine-partition limit of the sums." },
    ] },
    { title: "Compute the limit for the square rate", steps: [
      { text: "Over [0, 2], left endpoints are 2i/n for i from zero through n − 1. With r(t) = t², the left sum is 8/n³ times the sum of i². The sum of squares identity comes from summing (i + 1)³ − i³ = 3i² + 3i + 1 and using the sum of the first n nonnegative integers.", math: tex`\begin{gathered}L_n=\frac{8}{n^3}\sum_{i=0}^{n-1}i^2\\
        \sum_{i=0}^{n-1}i^2=\frac{(n-1)n(2n-1)}6\end{gathered}`, plain: "The left endpoint values at the square rate reduce the accumulation estimate to a finite sum of squared indices." },
      { text: "Substitute the square-sum formula and divide the numerator and denominator by the leading powers of n. The left sum approaches 8/3. The right sum replaces the zero endpoint rate by four, so it exceeds the left sum by 8/n. Midpoint values lie between the left and right ones here.", math: tex`\begin{gathered}L_n=\frac86(1-1/n)(2-1/n)\\
        R_n-L_n=8/n\\\lim_{n\to\infty} L_n=8/3\end{gathered}`, plain: "The two endpoint estimates approach eight thirds and the space between them shrinks to zero." },
    ] },
    { title: "Add signed contributions over consecutive intervals", steps: [
      { text: "A rate of 2 L/min for two minutes adds four liters. A rate of −1 L/min for two more minutes contributes negative two. The step at two is isolated, so the value assigned at that exact time contributes no area to the integral.", math: tex`\int_0^4 r(t)\,dt=4-2=2`, plain: "The net change is positive two liters, after subtracting the two liters that flowed out." },
      { text: "To count all movement through the boundary, use the magnitude of the rate in each interval. Here the amount moved is four in plus two out, a total of six. If the second rate were −2, the net change would be zero and total movement eight.", math: tex`\int_0^4 |r(t)|\,dt=4+2=6`, plain: "Integrate the absolute rate to count both directions positively." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Estimate outputs from a changing processing rate", scenario: "Processing runs at 30 examples per second for two seconds and 20 per second for the next three.", steps: ["The first interval contributes 30 × 2 = 60 examples.", "The next contributes 20 × 3 = 60.", "The rate integral models a total of 120 examples over five seconds."] },
    { domain: "Technology", title: "Measure movement in a tank", scenario: "Water enters at 2 L/min for two minutes and leaves at 1 L/min for two minutes.", steps: ["Inflow is 4 L and outflow is 2 L.", "The tank quantity increases by 4 − 2 = 2 L.", "A meter counting movement in either direction registers 4 + 2 = 6 L."] },
    { domain: "Business", title: "Accumulate a varying machine cost rate", scenario: "A model gives a machine cost rate of 1 + t dollars per minute for 0 ≤ t ≤ 2.", steps: ["The endpoint rates are one and three dollars per minute.", "For a straight line, the region’s average height is two dollars per minute.", "Over two minutes the integrated cost is four dollars, exactly the one-rectangle midpoint estimate."] },
    { domain: "Finance", title: "Distinguish net and gross modeled cash flows", scenario: "A toy cash-flow model has +$100 per month for three months, followed by −$60 per month for two months.", steps: ["Positive flow contributes $300. Negative flow contributes −$120.", "Net change is $180.", "Gross movement is $420 when the direction of each flow is ignored."] },
  ],
  python: {
    file: "assets/python/accumulated_change.py",
    description: "Compare sampling rules over equal subintervals, then account for both directions of flow.",
    output: "Square with four left samples = 1.75\nSquare with four midpoint samples = 2.625\nSquare with four right samples = 3.75\nSigned example: net 2 L, total 6 L",
    task: "Change the rectangle count from four to eight. Watch the upper and lower estimates approach each other.",
    taskAnswer: "The left estimate becomes 2.1875 and the right estimate 3.1875. The gap between the estimates is one unit of accumulated amount, down from two.",
  },
  exercises: [
    { id: "rectangle-rate-width", kind: "number", unit: "number", tolerance: 0, title: "Turn a height and width into an amount", prompt: "A rectangle is 0.5 minutes wide and has height 6 L/min. How many liters does it contribute?", answer: 3, distractors: [{ value: 6, feedback: "Six is the rate. Multiply by the duration." }, { value: 12, feedback: "Multiply by the time width to recover liters." }], hints: ["A rectangle’s contribution is height times width.", "Compute 6 × 0.5."], explanation: "The contribution is 3 L." },
    { id: "rectangle-increasing-left", kind: "choice", title: "Compare a left sum with an increasing rate", prompt: "A continuous rate is strictly increasing on the interval. What does the left-edge rule do at finite n?", answer: "under", options: [{ id: "under", text: "Underestimates the integral." }, { id: "over", text: "Overestimates the integral." , feedback: "The sampled height is the lowest in each subinterval." }, { id: "exact", text: "Always gives the integral exactly." , feedback: "The rate grows above the sampled height within each subinterval." }], hints: ["Locate the smallest rate in one subinterval.", "Compare its rectangle to the curve above it."], explanation: "A left-edge rectangle lies below a strictly increasing rate except at the sampling endpoint." },
    { id: "rectangle-linear-midpoint", kind: "number", unit: "number", tolerance: 0, title: "Accumulate a linear rate", prompt: "Approximate 1 + t over [0, 2] with one midpoint rectangle. What is the amount?", answer: 4, distractors: [{ value: 2, feedback: "Two is the rate at the midpoint, and the rectangle is two units wide." }, { value: 6, feedback: "Six uses the right endpoint height instead of the midpoint height." }], hints: ["At t = 1 the rate is 2.", "Multiply by the interval width two."], explanation: "The midpoint estimate is 2 × 2 = 4 and is exact for this straight line." },
    { id: "signed-flow-zero-net", kind: "choice", title: "Read zero net change", prompt: "Positive and negative rate integrals are +4 and −4 liters. What was the total movement?", answer: "eight", options: [{ id: "eight", text: "Eight liters moved in total." }, { id: "zero", text: "No water moved.", feedback: "Zero is the net change. Water moved both in and out." }, { id: "four", text: "Four liters moved in total.", feedback: "Count both four liters in and four liters out." }], hints: ["Use the magnitudes of both amounts.", "Add four and four."], explanation: "The two directions cancel in the net and add in the total." },
    { id: "square-endpoint-error-gap", kind: "number", unit: "number", tolerance: 0, title: "Compare endpoint estimates", prompt: "For r(t) = t² on [0, 2] the right sum minus the left sum is 8/n. What is their difference at n = 4?", answer: 2, distractors: [{ value: 8, feedback: "Eight is the numerator. Divide by the count of rectangles." }, { value: 0.5, feedback: "One half is the interval width, not the difference between whole sums." }], hints: ["Substitute n = 4.", "Compute 8 divided by 4."], explanation: "The upper and lower estimates differ by two." },
    { id: "integral-definite-limit", kind: "choice", title: "Identify the definite integral", prompt: "How do rectangle sums for a continuous rate give the definite integral?", answer: "limit", options: [{ id: "limit", text: "Take their limit as the subinterval widths shrink to zero." }, { id: "sample", text: "Use the rate at the last sample." , feedback: "That is one rate and has rate units. The integral combines rates with durations." }, { id: "average", text: "Average the rates and always stop there." , feedback: "The average alone has rate units. An amount also uses the interval duration." }], hints: ["Finite rectangle sums are approximations.", "Refine the partition to find the accumulated amount."], explanation: "The limit of the rate-times-width sums is the definite integral." },
  ],
  checklist: [
    { id: "construct-rectangle-sum", text: "I can choose a sample location and compute a Riemann sum with the correct units." },
    { id: "reason-about-endpoint-error", text: "I can compare left and right estimates for increasing rates." },
    { id: "take-accumulation-limit", text: "I can explain how refinement gives a definite integral." },
    { id: "separate-net-and-total-flow", text: "I can compute net and total movement in a signed rate example." },
  ],
  formulas: [
    { id: "riemann-equal-width-sum", title: "Equal-width Riemann sum", tex: tex`\begin{gathered}\Delta t=(b-a)/n\\S_n=\sum_i r(t_i^*)\,\Delta t\end{gathered}`, plain: "Multiply a sample rate by each interval width and sum.", meaning: "Rate units times input units give accumulated amount units.", keywords: "Riemann sum rectangle left right midpoint rate" },
    { id: "accumulation-integral-limit", title: "Definite integral as accumulation", tex: tex`\int_a^b r(t)\,dt=\lim_{n\to\infty} S_n`, plain: "Refine the rectangles and take the limit.", meaning: "The example uses continuous rates or finite jumps with well-defined signed areas.", keywords: "definite integral limits area net change accumulation" },
    { id: "net-total-movement-integrals", title: "Net and total movement", tex: tex`\begin{gathered}\text{Net}=\int_a^b r(t)\,dt\\\text{Total}=\int_a^b |r(t)|\,dt\end{gathered}`, plain: "Keep the sign for net change and use magnitudes for total movement.", meaning: "Opposite directions may cancel in net change.", keywords: "signed integral total absolute flow distance displacement" },
  ],
};
