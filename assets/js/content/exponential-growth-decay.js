import { exponentialValue, growthFactor, intervalValue } from "../exponential.js";

const tex = String.raw;

export const lesson = {
  id: "w03-l01",
  summary: "Turn a percentage change into a multiplier, compare repeated multiplication with repeated addition, and model growth or decay over time.",
  opening: "Two forecasts start with 100 active accounts. One adds 20 accounts per week. The other grows by 20% of the current total each week. Both reach 120 after one week. What does each forecast predict after five weeks?",
  objectives: [
    "Convert a signed percentage into a multiplier and apply it over repeated periods.",
    "Distinguish a constant amount of change from a constant proportional change.",
    "Use half-life or doubling time to model a quantity and check which times the model describes.",
  ],
  sections: [
    { id: "intuition", title: "Find what stays constant", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the growth rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A percentage uses the current total", text: "The first 20% increase adds 20 to 100. The next 20% increase adds 24 to 120. Keeping the percentage constant makes the amount added grow with the total. Adding 20 each week instead gives 200 after five weeks, while compounding gives about 249." },
    { title: "A loss is a multiplier below one", text: "Losing 20% means keeping 80%. Starting at 100, the first period leaves 80 and the second leaves 64. Each equal time step loses a smaller amount as the remaining quantity shrinks. In the model, a positive starting quantity multiplied by a positive factor stays positive after any finite number of steps." },
    { title: "Check when the rule applies", text: "A weekly rule that applies at the end of each week gives a value at each whole week. To model the quantity between those checkpoints, assume that equal spans of time use equal multipliers, even within a week. Check where a constant rate is plausible before extending the model." },
  ],
  labs: ["compare-exponential-growth", "exponential-intervals"],
  derivations: [
    {
      title: "Write one update, then repeat it",
      steps: [
        { text: "Use r for the signed decimal rate and Qₙ for the amount after n periods. The new amount is the old amount plus r times the old amount. Factor out the old amount to find the multiplier b. Assume b > 0 for the exponential models in this lesson. For a 20% loss, r = −0.20 and b = 0.80.", math: tex`\begin{gathered}Q_{n+1}=Q_n+rQ_n\\=(1+r)Q_n\\b=1+r\end{gathered}`, plain: "The next quantity is the current quantity times one plus the signed decimal rate." },
        { text: "After one period, multiply the initial amount by b. After two, multiply that result by b again. Each additional period contributes one more factor of b. The starting amount Q₀ has zero elapsed periods.", math: tex`\begin{gathered}Q_1=Q_0 b\\Q_2=(Q_0 b)b=Q_0 b^2\\Q_n=Q_0 b^n\end{gathered}`, plain: "Multiply the initial quantity by the factor raised to the number of elapsed periods." },
      ],
    },
    {
      title: "Compare a constant difference with a constant ratio",
      steps: [
        { text: "If you add the same amount d each period, n periods add nd. Set d to the first change in the percentage model so the two forecasts agree at period one.", math: tex`\begin{gathered}L_n=Q_0+nd\\d=Q_0r\end{gathered}`, plain: "The linear forecast adds n fixed changes. To match the first step, set the fixed change to the initial amount times the rate." },
        { text: "For positive Q₀, consecutive exponential values always have ratio b. Their difference is r times the current value, which changes as the value changes. At r = 0 both models stay at Q₀.", math: tex`\begin{gathered}Q_{n+1}/Q_n=b\\Q_{n+1}-Q_n=rQ_n\end{gathered}`, plain: "Consecutive exponential values have a constant ratio. The difference depends on the current value." },
      ],
    },
    {
      title: "Count full and fractional intervals",
      steps: [
        { text: "If H is the length of one half-life or doubling interval, the count of elapsed intervals is t divided by H. Use the same time units for t and H. The interval multiplier b is one-half for decay and two for doubling.", math: tex`\begin{gathered}\text{Interval count}=t/H\\Q(t)=Q_0 b^{t/H}\end{gathered}`, plain: "Raise the half-life or doubling multiplier to elapsed time divided by interval length." },
        { text: "In the smooth model, two half-intervals make one full interval. If h is the positive factor for half an interval, h × h = b, so h is the square root of b. For a four-hour half-life, six hours contains one full interval and one half-interval. Starting from 100 leaves about 35.36.", math: tex`\begin{gathered}h^2=b,\quad h=\sqrt b\\Q(6)=100(0.5)\sqrt{0.5}\\\approx35.36\end{gathered}`, plain: "Each half-interval multiplies by the square root of the full-interval factor. One and a half half-lives multiply by one-half times the square root of one-half." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Track a shrinking evaluation gap",
      scenario: "A simplified model assumes each tuning round removes 25% of the remaining gap to a target score. The initial gap is 16 percentage points.",
      steps: ["Each round keeps 75% of the gap. The first round leaves 16 × 0.75 = 12 percentage points.", "The second round leaves 9 percentage points. The third leaves 16 × 0.75³ = 6.75 points.", "The first improvement is 4 points and the third is 2.25 points. Check later evaluation results before extrapolating the same factor."],
    },
    {
      domain: "Technology", title: "Forecast the remaining stale cache records",
      scenario: "A cache system begins with 800 stale records and adds none during the observation period. Suppose the expected number remaining halves every six hours.",
      steps: ["Eighteen hours is 18 ÷ 6 = 3 half-lives.", "The expected counts at 6, 12, and 18 hours are 400, 200, and 100.", "The model predicts 800 × 0.5³ = 100 stale records. An actual count should be checked against telemetry."],
    },
    {
      domain: "Business", title: "Estimate a monthly factor from endpoints",
      scenario: "Active accounts rise from 800 to 1,250 over two months. Fit a model that assumes the same factor each month.",
      steps: ["Two months give an overall factor of 1,250 ÷ 800 = 1.5625.", "The positive monthly factor solves b² = 1.5625, so b = 1.25. Under this assumption the monthly growth rate is 25%.", "If the same rate holds for a third month, the forecast is 1,250 × 1.25 = 1,562.5 accounts, or approximately 1,563. Use monthly data to check how closely the rate held."],
    },
    {
      domain: "Finance", title: "Separate growth on the balance from growth on the principal",
      scenario: "An illustrative $1,000 balance earns 10% per year, with interest added to the balance each year and no deposits or withdrawals.",
      steps: ["After year one the balance is $1,000 × 1.10 = $1,100.", "Year two adds 10% of $1,100, which is $110. The total is $1,210.", "An additive schedule that pays $100 per year reaches $1,200 after two years. The $10 difference is the second year's interest on the first year's interest."],
    },
  ],
  python: {
    file: "assets/python/exponential_growth_decay.py",
    description: "Use Decimal inputs to compare fixed additions and compounding, then evaluate a half-life at whole and fractional intervals. The script rounds only the displayed results.",
    output: "Period 1: fixed amount 120.00 | compounded 120.00\nPeriod 5: fixed amount 200.00 | compounded 248.83\nAfter 6 hours with a 4-hour half-life: 35.36 units\nAfter 12 hours with a 4-hour half-life: 12.50 units",
    task: "Change the first example's rate to −0.10. Predict the two amounts after five periods and explain the order of the results.",
    taskAnswer: "A fixed loss of 10 per period leaves 50. The compounded value is 100 × 0.9⁵ = 59.049, displayed as 59.05. The loss gets smaller each period as the base falls.",
  },
  exercises: [
    {
      id: "factor-from-loss", kind: "number", unit: "ratio", tolerance: 1e-9,
      title: "Convert a loss to a multiplier",
      prompt: "A monitor sees an 18% drop each day. What multiplier takes today's quantity to tomorrow's?",
      answer: growthFactor(-0.18),
      hints: ["After a drop, the next quantity is the part you keep.", "Start from one whole and subtract 0.18."],
      distractors: [
        { value: 0.18, feedback: "That is the fraction lost. Subtract it from one to get the fraction that remains." },
        { value: 1.18, feedback: "A factor above one gives growth. A drop of 18% leaves 82%." },
      ],
      explanation: "The multiplier is 1 − 0.18 = 0.82. Tomorrow's quantity is 82% of today's.",
    },
    {
      id: "compound-three", kind: "number", unit: "number", unitSymbol: "accounts", unitAliases: ["account"], tolerance: 1e-8,
      title: "Compound three monthly changes",
      prompt: "A model starts with 400 accounts at month 0 and multiplies the total by 1.10 each month. What does it predict at month 3? Give the model value, including any fractional part.",
      answer: exponentialValue(400, growthFactor(0.10), 3),
      hints: ["Month 0 is before any growth. Count the updates through month 3.", "Compute 400 × 1.10 × 1.10 × 1.10."],
      distractors: [
        { value: 520, feedback: "That adds 40 each month. The base grows each month, so 10% of it changes." },
        { value: 484, feedback: "That is the result after two months. Apply the multiplier once more." },
        { value: 532, feedback: "Keep the fractional part of the model prediction. The question asks for the unrounded value." },
      ],
      explanation: "The model gives 400 × 1.10³ = 532.4 accounts. The fractional value belongs to the forecast.",
    },
    {
      id: "identify-pattern", kind: "choice",
      title: "Identify the pattern in three observations",
      prompt: "A quantity measured at equally spaced times reads 200, 180, then 162. Which rule fits both changes?",
      answer: "same-ratio",
      options: [
        { id: "same-difference", text: "Subtract 20 each time.", feedback: "Subtracting 20 from 180 gives 160. The second decrease in the data is 18." },
        { id: "same-ratio", text: "Keep 90% of the current amount each time." },
        { id: "half", text: "Halve the amount every two steps.", feedback: "Two steps leave 162 out of 200. Halving would leave 100." },
      ],
      hints: ["Compare both differences and both ratios.", "Divide 180 by 200, then divide 162 by 180."],
      explanation: "Both ratios equal 0.90. The decreases are 20 and 18, so a constant subtraction fails to fit these readings.",
    },
    {
      id: "three-half-lives", kind: "number", unit: "number", unitSymbol: "units", unitAliases: ["unit"], tolerance: 1e-9,
      title: "Count the number of half-lives",
      prompt: "A quantity starts at 640 units and has a half-life of 3 hours. How many units remain after 9 hours?",
      answer: intervalValue(640, 0.5, 9, 3),
      hints: ["Divide elapsed hours by the hours in one half-life.", "There are three half-lives. Halve 640 once for each."],
      distractors: [
        { value: 320, feedback: "That is the amount after one half-life, at three hours. Apply two more halvings." },
        { value: 160, feedback: "That is the amount after six hours. Nine hours includes one more half-life." },
      ],
      explanation: "Nine hours is three half-lives, so 640 × 0.5³ = 80 units remain.",
    },
    {
      id: "fractional-double", kind: "number", unit: "number", unitSymbol: "units", unitAliases: ["unit"], tolerance: 1e-9,
      title: "Use a fractional doubling interval",
      prompt: "A smooth exponential model starts at 100 units and doubles every 4 hours. How many units does it predict after 6 hours? Round to the nearest hundredth of a unit.",
      answer: Number(intervalValue(100, 2, 6, 4).toFixed(2)),
      hints: ["Six hours is one full doubling interval and half of another.", "Multiply by 2 for the first interval and by √2 for the half-interval. Round only at the end."],
      distractors: [
        { value: 200, feedback: "That is the amount after four hours. The smooth model keeps growing during the next two hours." },
        { value: 300, feedback: "That adds half the next doubling gain. A half-interval multiplies by √2, so two half-interval factors multiply to 2." },
      ],
      explanation: "The exponent is 6 ÷ 4 = 1.5. The amount is 100 × 2¹⋅⁵ = 200√2 ≈ 282.84 units.",
    },
    {
      id: "first-below-target", kind: "number", unit: "number", unitSymbol: "periods", unitAliases: ["period"], tolerance: 1e-9,
      title: "Find the first whole period below a threshold",
      prompt: "A stock of 200 units loses 20% of what's left each period. At the end of which whole period is it first strictly below 100 units?",
      answer: 4,
      hints: ["Use a retention factor of 0.80, with the starting value at period 0.", "List the totals after periods 1, 2, 3, and 4. Find two adjacent totals on opposite sides of 100."],
      distractors: [
        { value: 3, feedback: "Period 3 leaves 102.4, which is still above 100." },
        { value: 2.5, feedback: "That uses a fixed decrease of 40. Apply 20% to the current amount and report a whole period." },
      ],
      explanation: "The next four totals are 160, 128, 102.4, and 81.92. The first total below 100 is at the end of period 4.",
    },
  ],
  checklist: [
    { id: "rate-to-factor", text: "I can convert positive and negative percentage changes into multipliers." },
    { id: "compare-patterns", text: "I can distinguish fixed differences and fixed ratios in a table or graph." },
    { id: "read-interval", text: "I can use a half-life or doubling time, including a fractional interval when the model applies." },
    { id: "check-threshold", text: "I can check consecutive totals to identify the first whole period past a threshold." },
  ],
  formulas: [
    { id: "growth-factor", title: "Multiplier from a signed rate", tex: tex`b=1+r`, plain: "Add the signed decimal rate to one. Growth gives a factor above one and decay gives a factor between zero and one.", meaning: "Use −0.20 for a 20% loss, which gives b = 0.80.", keywords: "percent increase decrease retention decay factor multiplier" },
    { id: "exponential-by-period", title: "Exponential change over whole periods", tex: tex`Q_n=Q_0 b^n`, plain: "Apply the same multiplier n times to the initial quantity.", meaning: "Count elapsed updates from zero. Each positive starting value is scaled by b at every update.", keywords: "exponential initial amount compounding discrete geometric growth decay" },
    { id: "additive-vs-proportional", title: "Fixed amount and constant percentage", tex: tex`\begin{gathered}L_{n+1}-L_n=d\\Q_{n+1}/Q_n=b\end{gathered}`, plain: "A linear sequence has a constant difference. A positive exponential sequence has a constant ratio.", meaning: "Match the first change to compare the two rules from the same starting amount.", keywords: "linear additive difference ratio compound proportional" },
    { id: "half-life-doubling", title: "Half-life and doubling time", tex: tex`\begin{gathered}Q(t)=Q_0 b^{t/H}\\b=\tfrac12\text{ or }b=2\end{gathered}`, plain: "Divide elapsed time by the interval length. Use a multiplier of one-half for a half-life or two for a doubling interval.", meaning: "Use the same time units for t and H. Fractional intervals assume the exponential model holds between checkpoints.", keywords: "half life doubling time elapsed continuous decay growth fractional interval" },
  ],
};
