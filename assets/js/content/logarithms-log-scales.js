import { logDistance, logarithm } from "../logarithms.js";

const tex = String.raw;

export const lesson = {
  id: "w03-l02",
  summary: "Recover an exponent, read ratios as distances on a logarithmic axis, and solve for the time needed to reach a target.",
  opening: "A service recorded 100, 1,000, and 10,000 requests in three equally spaced periods. The first increase adds 900 requests and the second adds 9,000. Why would the same data form a straight line on a different scale?",
  objectives: [
    "Read and verify a logarithm by raising its base to the indicated exponent.",
    "Interpret spacing and slopes on a base-10 logarithmic axis.",
    "Use logarithms to solve for an unknown number of periods in a growth or decay model.",
  ],
  sections: [
    { id: "intuition", title: "Read logs as exponents", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the log rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A logarithm answers “to what power?”", text: "If you know that 2³ = 8, you already know that the base-2 logarithm of 8 is 3. You can read both statements from the same power table. To find the exponent for a value between consecutive powers, look between their exponents." },
    { title: "Track ratios over a wide range", text: "On a linear axis, a step adds a fixed amount. On a base-10 log axis, each full step multiplies the value by 10. Going from 10 to 100 covers the same distance as going from 100 to 1,000. The axis labels can still show 10, 100, and 1,000." },
    { title: "The input has to be positive", text: "Powers of a positive base are positive, so a real logarithm needs a positive input. The exponent can still be negative. For example, 10⁻² = 0.01, which puts 0.01 two steps below 1 on a base-10 axis. A raw value of zero has no position on that axis." },
  ],
  labs: ["recover-log-exponent", "compare-log-scales"],
  derivations: [
    {
      title: "Undo exponentiation",
      steps: [
        { text: "Fix a positive base b other than 1. With b above 1 the powers increase, and with b between 0 and 1 they decrease. Either way, each positive input x corresponds to exactly one exponent p. Base 1 only produces 1, so it cannot recover a unique exponent.", math: tex`\begin{gathered}b^p=x\ \Longleftrightarrow\ p=\log_b x\\b>0,\quad b\ne1,\quad x>0\end{gathered}`, plain: "The base-b logarithm of x is the exponent that produces x. The base is positive and different from one, and x is positive." },
        { text: "A negative exponent gives a reciprocal. As 2³ gives 8, the exponent −3 gives one-eighth. Replacing the base with its reciprocal reverses which exponent gives the same value.", math: tex`\begin{gathered}2^{-3}=1/8\\\log_2(1/8)=-3\\[.4em](1/2)^3=1/8\\\log_{1/2}(1/8)=3\end{gathered}`, plain: "One-eighth is two to the power minus three, or one-half to the power three." },
      ],
    },
    {
      title: "Turn a ratio into a distance",
      steps: [
        { text: "Write positive values u and v as powers bᵖ and bᑫ. Their ratio is v divided by u. Dividing powers of the same base subtracts their exponents. The logarithm of the ratio therefore gives the signed distance from u to v.", math: tex`\begin{gathered}v/u=b^q/b^p=b^{q-p}\\\log_b(v/u)=q-p\\=\log_b v-\log_b u\end{gathered}`, plain: "Subtract the log positions of v and u to get the log of their ratio, v divided by u." },
        { text: "In an exponential series, the ratio between consecutive values equals the same multiplier m. On a chart with linear time and a log quantity axis, every step in time changes the vertical position by the same amount. For base 10, a slope of one step per period means ×10 each period.", math: tex`\begin{gathered}Q_{n+1}/Q_n=m\\\log_{10}Q_{n+1}-\log_{10}Q_n\\=\log_{10}m\end{gathered}`, plain: "A constant multiplier m gives a constant vertical change of log base ten of m per period on a log quantity axis." },
      ],
    },
    {
      title: "Solve for the time in an exponent",
      steps: [
        { text: "For a positive starting amount and a positive target, divide the target by the start to find the required factor. With a positive per-period multiplier m different from 1, take logs in any common base on both sides. Divide by the log of m. The notation ln means log base e, where e is approximately 2.718.", math: tex`\begin{gathered}Q(t)=Q_0m^t\\Q(t)/Q_0=m^t\\\ln(Q(t)/Q_0)=t\ln m\\t=\frac{\ln(Q(t)/Q_0)}{\ln m}\end{gathered}`, plain: "Divide the log of the target-to-start ratio by the log of the per-period multiplier. Use the same log base for both." },
        { text: "Start at 100, double every period, and aim for 500. The required factor is 5, between 2² and 2³. The smooth model reaches the target after about 2.32 periods. If updates happen at whole periods only, period 2 gives 400 and period 3 gives 800, so the first qualifying update is period 3.", math: tex`\begin{gathered}m^t=5,\quad m=2\\t=\log_2 5=\ln(5)/\ln(2)\\\approx2.32\end{gathered}`, plain: "The base-two logarithm of five is approximately 2.32. For whole-period updates, the target is first met at period three." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Compare training loss across checkpoints",
      scenario: "At three equally spaced checkpoints a training run has positive losses 0.80, 0.40, and 0.20.",
      steps: ["The first decrease is 0.40 and the second is 0.20. Both moves multiply the loss by 0.5.", "Each move changes the base-10 log position by log₁₀(0.5), about −0.301. Plotting log-scaled loss against checkpoint index places these points on a falling line.", "The line describes the observed checkpoints. If later points flatten, the ratio has moved closer to one and the loss is falling more slowly in proportional terms."],
    },
    {
      domain: "Technology", title: "Compare latency ratios across units",
      scenario: "Three independent latency measurements in milliseconds are 0.2, 2, and 20. Display them on a base-10 log scale.",
      steps: ["Each neighboring pair has a ratio of 10, so the gap is one log step.", "In seconds the same values are 0.0002, 0.002, and 0.020. The ratios stay 10 because both entries in each ratio shrink by the same factor.", "The tick labels change with the unit. The distances between these points stay the same."],
    },
    {
      domain: "Business", title: "Read a growth factor from a dashboard",
      scenario: "Monthly active accounts rise from 100 to 1,000 to 10,000 over two months. A dashboard uses a log quantity axis.",
      steps: ["The two changes add 900 and 9,000 accounts. Equal absolute differences would be equal distances on a linear axis.", "The log positions are 2, 3, and 4 on a base-10 scale. Each month moves one step, which means a factor of 10 or a 900% increase.", "Use the raw labels when reporting the headcount. The spacing helps compare growth factors."],
    },
    {
      domain: "Finance", title: "Distinguish modeled time from posting dates",
      scenario: "An illustrative $1,000 balance grows by a factor of 1.08 at each year-end, with a target balance of $1,500.",
      steps: ["The required factor is 1,500 ÷ 1,000 = 1.5. Solving 1.08ᵗ = 1.5 gives ln(1.5) ÷ ln(1.08) ≈ 5.27 years in a smooth model.", "The actual posting schedule uses whole years. After five postings the balance is about $1,469.33, and after six it is about $1,586.87.", "The modeled crossing lies between postings. The first year-end at or above the target is year six."],
    },
  ],
  python: {
    file: "assets/python/logarithms_log_scales.py",
    description: "Use Python’s logarithms to recover an exponent, compare equal-ratio intervals, and solve for the time to a target. The program rounds its display after the calculations.",
    output: "log base 2 of 0.125 = -3\n10 to 100: +1.00 base-10 steps\n100 to 1000: +1.00 base-10 steps\n100 to 500 at a factor of 2 per period: 2.32 periods",
    task: "Change the target from 500 to 250 in the final calculation and its print label. Predict the smooth crossing time and the first whole-period update that meets the new target.",
    taskAnswer: "The required factor is 2.5. Its base-2 logarithm is about 1.32. The first whole-period update to reach 250 is period 2, since periods 1 and 2 give 200 and 400.",
  },
  exercises: [
    {
      id: "negative-exponent", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Recover a negative exponent",
      prompt: "What is the base-2 logarithm of 1/8?",
      answer: logarithm(1 / 8, 2),
      hints: ["Rewrite the question as “2 to what power equals 1/8?”", "Since 2³ = 8, use the exponent that gives its reciprocal."],
      distractors: [
        { value: 3, feedback: "Two to the power 3 gives 8. To get the reciprocal, reverse the sign of the exponent." },
        { value: 0.125, feedback: "That is the input to the logarithm. The output is the exponent that produces it." },
      ],
      explanation: "Because 2 raised to −3 equals 1/2³ = 1/8, the base-2 logarithm of 1/8 is −3.",
    },
    {
      id: "log-domain", kind: "choice",
      title: "Distinguish a negative exponent from a negative input",
      prompt: "Which input has a real base-10 logarithm of −1?",
      answer: "one-tenth",
      options: [
        { id: "negative-tenth", text: "−0.1", feedback: "A power of positive 10 is always positive. A negative exponent gives a reciprocal." },
        { id: "zero", text: "0", feedback: "Powers of 10 can get arbitrarily close to zero but never equal it at a finite exponent." },
        { id: "one-tenth", text: "0.1" },
      ],
      hints: ["Translate the log statement into a power of 10.", "A power of −1 gives the reciprocal of its base."],
      explanation: "The input is 10⁻¹ = 0.1. A real base-10 logarithm takes a positive input and can return a negative exponent.",
    },
    {
      id: "signed-log-distance", kind: "number", unit: "number", unitSymbol: "base-10 steps", unitAliases: ["base-10 step", "steps"], tolerance: 1e-9,
      title: "Measure a downward move on a log scale",
      prompt: "A metric falls from 800 to 200. What is the signed change in its base-10 log position? Round to the nearest hundredth.",
      answer: Number(logDistance(800, 200, 10).toFixed(2)),
      hints: ["Divide the ending value by the starting value to find the ratio.", "Take the base-10 log of 200 ÷ 800. The ratio is below 1, so the change is negative."],
      distractors: [
        { value: 0.60, feedback: "That measures the reverse move from 200 to 800. Use the ending value divided by the starting value." },
        { value: -600, feedback: "That is the change in the raw value. On the log scale, use the log of the ratio." },
        { value: 0.25, feedback: "That is the ratio. Take its base-10 logarithm to find the signed distance." },
      ],
      explanation: "The log position changes by log₁₀(200 ÷ 800) = log₁₀(0.25) ≈ −0.60 base-10 steps.",
    },
    {
      id: "log-midpoint", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Find the midpoint on a log axis",
      prompt: "What value sits halfway from 10 to 100 on a base-10 log axis? Round to the nearest hundredth.",
      answer: Number((10 ** ((logarithm(10, 10) + logarithm(100, 10)) / 2)).toFixed(2)),
      hints: ["Find the base-10 log positions of 10 and 100.", "Their midpoint in exponent coordinates is 1.5. Raise 10 to that power to get the value on the axis."],
      distractors: [
        { value: 55, feedback: "That is halfway on a linear axis. Average the exponents first for a log axis." },
        { value: 1.5, feedback: "That is the midpoint in log coordinates. Convert it back to the original value." },
      ],
      explanation: "The log positions are 1 and 2. The midpoint is 1.5, which represents 10 to the power 1.5, approximately 31.62.",
    },
    {
      id: "slope-to-factor", kind: "choice",
      title: "Read a multiplier from a log-scale slope",
      prompt: "On a base-10 log quantity axis, a line rises two steps over four equal periods. What is the multiplier per period?",
      answer: "root-ten",
      options: [
        { id: "half", text: "0.5", feedback: "Half a step per period is the change in the log coordinate. A multiplier of 0.5 would shrink the original quantity." },
        { id: "root-ten", text: "√10, or about 3.16" },
        { id: "ten", text: "10", feedback: "A factor of 10 would give one step per period, or four steps over the full interval." },
      ],
      hints: ["Divide the two log steps by the four periods.", "The rise is half a base-10 step per period. Convert that exponent into a factor."],
      explanation: "The change per period is 2 ÷ 4 = 0.5 log steps. The multiplier is 10 to the power 0.5, or √10.",
    },
    {
      id: "time-to-quadruple", kind: "number", unit: "number", unitSymbol: "periods", unitAliases: ["period"], tolerance: 1e-9,
      title: "Solve for a fractional crossing time",
      prompt: "A smooth model starts at 80 units and multiplies by 3 per period. When does it reach 320 units? Round to the nearest hundredth of a period.",
      answer: Number(logDistance(80, 320, 3).toFixed(2)),
      hints: ["Divide 320 by 80 to find the required factor of 4.", "Solve 3ᵗ = 4 using ln(4) ÷ ln(3), then round at the end."],
      distractors: [
        { value: 4, feedback: "Four is the required factor. The time is the exponent that produces that factor with base 3." },
        { value: 2, feedback: "Period 2 would be the first whole update past the target. The question asks for the smooth crossing between periods 1 and 2." },
      ],
      explanation: "The target is 4 times the start. The time is log base 3 of 4, or approximately 1.26 periods.",
    },
  ],
  checklist: [
    { id: "recover-power", text: "I can translate between a logarithm and a power and check the input and base." },
    { id: "compare-ratios", text: "I can use a ratio to compare two distances on a log scale." },
    { id: "read-slope", text: "I can convert a constant log-scale slope into a multiplier per period." },
    { id: "solve-time", text: "I can solve for a fractional growth time and check the first whole update when the model calls for one." },
  ],
  formulas: [
    { id: "log-inverse", title: "Logarithm as an inverse power", tex: tex`\begin{gathered}\log_b x=p\ \Longleftrightarrow\ b^p=x\\b>0,\quad b\ne1,\quad x>0\end{gathered}`, plain: "A logarithm returns the exponent that raises the base to the input value.", meaning: "A power of a positive base is positive, so real logarithms take positive inputs.", keywords: "logarithm exponent inverse power domain negative exponent" },
    { id: "log-ratio-distance", title: "Log-scale distance from a ratio", tex: tex`\begin{gathered}\Delta=\log_b(v/u)\\=\log_b v-\log_b u\end{gathered}`, plain: "The signed distance from u to v equals the log of v divided by u.", meaning: "On a base-10 axis, a tenfold increase moves one unit and a tenfold decrease moves minus one unit.", keywords: "log axis log scale ratio quotient difference signed distance decade" },
    { id: "log-slope-factor", title: "Multiplier from log-scale slope", tex: tex`\begin{gathered}s=\log_{10}m\\m=10^s\end{gathered}`, plain: "On a base-10 log quantity axis, the slope per period is the log of the multiplier. Raise ten to the slope to recover the multiplier.", meaning: "Use periods on a linear time axis. Equal slopes mean equal growth factors per period.", keywords: "semilog straight line slope multiplier growth factor exponential" },
    { id: "log-time-to-target", title: "Time to reach an exponential target", tex: tex`t=\frac{\ln(Q_{\mathrm{target}}/Q_0)}{\ln m}`, plain: "Divide the natural log of target divided by start by the natural log of the multiplier per period.", meaning: "Both quantities must be positive and the multiplier must be positive and different from one. Check that the time is in the modeled interval.", keywords: "growth decay time threshold solve exponent change of base natural logarithm" },
  ],
};
