import { applyChange, changeStages, percentagePointChange, relativeChange, share } from "../math.js";

const tex = String.raw;

export const lesson = {
  id: "w01-l01",
  summary: "Make sense of quantities, compare them fairly, and explain what a percentage really measures.",
  opening: "A signup rate rises from 8% to 10%. Your teammate reports a 2-point increase and the dashboard says growth was 25%. How can both be right?",
  objectives: [
    "Name the unit, whole, and baseline behind a number.",
    "Distinguish a share, a percentage-point change, and a relative change.",
    "Predict how successive changes combine and how to undo one.",
  ],
  sections: [
    { id: "intuition", title: "Think in quantities", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A number answers a question", text: "If latency changes by −12 ms, the sign says it fell, 12 gives the magnitude, and milliseconds give the unit. The original measurement is a separate quantity. Counts of events are whole numbers. Ratios of counts can be fractional. A time measurement can lie between whole milliseconds." },
    { title: "Division measures one quantity in units of another", text: "If 18 of 60 requests are slow, imagine sorting the requests into six bundles of ten. On average there are three slow requests per bundle. The ratio is 18/60 = 3/10 = 0.3. Put the same share on a scale of 100 and you get 30%. A ratio comparing 18 slow to 42 other requests answers a different question." },
    { title: "Decide what counts as a fair comparison", text: "Double both counts and the share stays the same. Keep the numerator fixed and double the whole, and the share halves. To compare two rates, decide whether the question asks for the gap on the same scale or for the gap as a fraction of where you started." },
  ],
  labs: ["share-grid", "change-bars"],
  derivations: [
    {
      title: "Put a share on a scale of 100",
      steps: [
        { text: "Let a be the number in the group of interest and b be the number in the whole. Here b > 0 and 0 ≤ a ≤ b. Partition the whole into b equal shares. Each contributes 1/b, so a of them contribute a/b.", math: tex`f=\frac{a}{b}`, plain: "f = a ÷ b" },
        { text: "To express the share per hundred, multiply by 100 to get the percentage number p. The percent symbol means divide by 100, so p% and f represent the same share.", math: tex`p=100f,\quad 18/60=0.30=30\%`, plain: "p = 100 × f. 18 ÷ 60 = 0.30 = 30%." },
        { text: "If both counts grow by the same positive factor k, that factor cancels. This is how we can rescale from 18 of 60 to 30 of 100 without changing the share.", math: tex`\frac{ka}{kb}=\frac{a}{b}\quad(k>0)`, plain: "(k × a) ÷ (k × b) = a ÷ b for k > 0." },
      ],
    },
    {
      title: "Separate percentage points from relative change",
      steps: [
        { text: "Subtract the old value x from the new value y to get a signed difference. The difference carries the original unit. For two proportion rates, multiply the difference by 100 to express the gap in percentage points.", math: tex`\Delta=y-x,\quad \Delta_{\text{pp}}=100(y-x)`, plain: "Difference = y − x. With proportion rates, points = 100 × (y − x)." },
        { text: "For a proportional comparison with a positive starting value, divide the difference by x. Units cancel. Multiplying by 100 gives the numerical percent change.", math: tex`r=\frac{y-x}{x},\quad 100r\text{ is the percent change}`, plain: "Relative change r = (y − x) ÷ x. Multiply r by 100 for percent change." },
        { text: "From 8% to 10%, the gap is 2 percentage points. The same gap occupies one quarter of the old rate, since 2 ÷ 8 = 0.25. At a zero baseline there is a difference, but relative change is undefined. For scales with an arbitrary zero, such as Celsius, report the difference in units.", math: tex`10-8=2\text{ pp},\quad (10-8)/8=0.25=25\%`, plain: "10 − 8 = 2 percentage points. (10 − 8) ÷ 8 = 25%." },
      ],
    },
    {
      title: "Multiply successive change factors",
      steps: [
        { text: "Start from the definition of relative change. Multiply by the positive baseline x and add x to both sides. Factor x out. The change rate r is a proportion, so a 20% increase uses r = 0.20.", math: tex`r=\frac{y-x}{x}\quad\Longrightarrow\quad y=x+xr=x(1+r)`, plain: "r = (y − x) ÷ x, so y = x + xr = x(1 + r)." },
        { text: "Apply the same rule to the new baseline after the first change. The overall multiplier is the product of the two change factors. Subtract 1 to recover the overall relative change.", math: tex`\frac{z}{x}=(1+r_1)(1+r_2),\quad r_{\text{overall}}=\frac{z}{x}-1`, plain: "z ÷ x = (1 + r₁)(1 + r₂). Overall change = z ÷ x − 1." },
        { text: "To undo a change, divide by its multiplier when that multiplier is nonzero. A 20% drop uses 0.8. Dividing by 0.8 multiplies by 1.25, so recovering the original amount takes a 25% increase from the smaller baseline.", math: tex`x=\frac{y}{1+r}\quad(1+r\ne 0),\qquad 1/0.8=1.25`, plain: "Original = new ÷ (1 + r) when 1 + r is nonzero. 1 ÷ 0.8 = 1.25." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Pool errors across evaluation sets",
      scenario: "A model makes 12 errors on 200 short prompts and 8 errors on 50 long prompts. What is the error rate across all 250 prompts?",
      steps: ["The separate rates are 12 ÷ 200 = 6% and 8 ÷ 50 = 16%.", "Pool the counts using (12 + 8) ÷ (200 + 50) = 20 ÷ 250 = 8%.", "The arithmetic average of 6% and 16% is 11%. It gives the two sets equal weight. The pooled 8% gives each prompt equal weight."],
    },
    {
      domain: "Technology", title: "Report a latency improvement",
      scenario: "Median latency for the same endpoint measures 250 ms before a change and 200 ms after it.",
      steps: ["Subtract 250 from 200 to get −50 ms.", "Divide −50 ms by the 250 ms baseline to get −0.20, a 20% latency reduction.", "Say “median latency fell by 50 ms, or 20%.” Throughput is a separate measurement and needs its own baseline."],
    },
    {
      domain: "Business", title: "Explain what moved in conversion",
      scenario: "A signup rate moves from 8 signups per 100 visits to 10 signups per 100 visits.",
      steps: ["The difference is 10% − 8% = 2 percentage points.", "The relative change uses the original rate. Divide 2 by 8 to get 25%.", "For every 100 visits at these rates, the new rate corresponds to two additional signups. The arithmetic describes the observed rates. A causal claim needs an experiment or another identification strategy."],
    },
    {
      domain: "Finance", title: "Follow the changing balance",
      scenario: "A hypothetical balance of $1,000 grows 20%, then falls 20%, with no fees or cash flows.",
      steps: ["First multiply $1,000 by 1.20 to get $1,200.", "Then multiply $1,200 by 0.80 to get $960. The first change adds $200 and the second subtracts $240.", "The difference is −$40 on the $1,000 starting balance, a 4% overall loss."],
    },
  ],
  python: {
    file: "assets/python/numbers_ratios.py",
    description: "Run this file with Python 3. Fraction keeps the ratios exact, so the two-point and 25% results come straight from rational arithmetic.",
    output: "Conversion change: 2 pp\nRelative change: 25%\n100 after +20% and −20%: 96\nOverall change: -4%",
    task: "Change the starting rate from 8% to 5% and keep the new rate at 10%. Predict both changes, then run the file and compare.",
    taskAnswer: "The gap grows to 5 percentage points. The new rate is twice the old rate, a 100% increase.",
  },
  exercises: [
    {
      id: "units", kind: "choice", title: "Separate the sign from the unit",
      prompt: "Median latency changes from 85 ms to 73 ms. Which statement reports the signed change in milliseconds?",
      answer: "signed",
      options: [
        { id: "percent", text: "−12%", feedback: "Subtracting two times gives another time. To express a percent, divide by 85 ms first." },
        { id: "signed", text: "−12 ms" },
        { id: "magnitude", text: "+12 ms", feedback: "12 ms gives the magnitude. Use a negative sign to show that latency decreased." },
      ],
      hints: ["Compute new minus old.", "Both readings are in milliseconds, so their difference is also in milliseconds."],
      explanation: "73 ms − 85 ms = −12 ms. The sign gives the direction and milliseconds give the unit.",
    },
    {
      id: "share", kind: "number", unit: "percent", tolerance: 1e-9, title: "Choose the whole",
      prompt: "A classifier makes 18 errors in 120 evaluations. What percent of the evaluations were errors?",
      answer: 100 * share(18, 120),
      hints: ["Count every evaluation in the whole, including correct ones.", "Divide 18 by 120, then scale the result to a whole of 100."],
      distractors: [
        { value: 0.15, feedback: "0.15 is the proportion. Multiply by 100 to write the percentage number." },
        { value: 18, feedback: "18 is the error count. Divide it by the total number of evaluations before converting to percent." },
      ],
      explanation: "The whole is 120 evaluations. 18 ÷ 120 = 0.15, so 15% of evaluations were errors.",
    },
    {
      id: "points", kind: "number", unit: "points", tolerance: 1e-9, title: "Measure the gap",
      prompt: "Activation rises from 12% to 15%. What is the change in percentage points?",
      answer: percentagePointChange(12, 15),
      hints: ["Percentage points measure the difference between two percentages.", "Subtract the old percentage number 12 from the new percentage number 15."],
      distractors: [{ value: 25, feedback: "25% is the relative increase. This question asks for the difference on the original percent scale." }],
      explanation: "15% − 12% is a gap of 3 percentage points. Each percentage point corresponds to 0.01 as a proportion.",
    },
    {
      id: "relative", kind: "number", unit: "percent", tolerance: 1e-9, title: "Use the original baseline",
      prompt: "Activation rises from 12% to 15%. What is the relative percent increase?",
      answer: 100 * relativeChange(12, 15),
      hints: ["Use the three-point change as the numerator.", "Use the original 12% as the baseline. Find what percent 3 is of 12."],
      distractors: [
        { value: 3, feedback: "3 gives the percentage-point gap. Compare that gap to the original rate to get relative change." },
        { value: 20, feedback: "3 ÷ 15 uses the final rate. Percent increase is measured against the starting rate." },
      ],
      explanation: "(15 − 12) ÷ 12 = 3 ÷ 12 = 0.25. The activation rate increased by 25% relative to its old value.",
    },
    {
      id: "compound", kind: "number", unit: "percent", tolerance: 1e-9, title: "Track a changing baseline",
      prompt: "A cost grows by 10%, then falls by 10%. What is its overall percent change? Include the sign.",
      answer: 100 * changeStages(100, 0.1, -0.1).overall,
      hints: ["Start with 100 units so each stage is easy to compare.", "The first change takes 100 to 110. Apply the 10% decrease to 110."],
      distractors: [{ value: 0, feedback: "The 10% decrease uses the larger value after the increase. Its size is 11 units, compared with the first change of 10 units." }],
      explanation: "100 × 1.10 × 0.90 = 99. The cost fell by 1 on a baseline of 100, so the overall change is −1%.",
    },
    {
      id: "reverse", kind: "number", unit: "number", tolerance: 1e-9, title: "Undo a discount",
      prompt: "A license costs $84 after a 30% discount. What was the original price in dollars?",
      answer: 84 / applyChange(1, -0.3),
      hints: ["A 30% discount leaves 70% of the original price.", "If 0.70 × original = 84, divide 84 by 0.70."],
      distractors: [{ value: 109.2, feedback: "Adding 30% to $84 takes 30% of the discounted amount. The discount was taken from the larger original price." }],
      explanation: "$84 ÷ 0.70 = $120. Check by taking 30% of $120 ($36) and subtracting it to get $84.",
    },
  ],
  checklist: [
    { id: "identify", text: "I can identify a measurement’s unit, numerator, whole, and baseline where they apply." },
    { id: "explain", text: "I can explain why 8% to 10% is both a 2-point and a 25% increase." },
    { id: "apply", text: "I can combine percent changes and explain which baseline each step uses." },
    { id: "reverse", text: "I can recover the original value after a percentage change." },
  ],
  formulas: [
    { id: "share", title: "Part-to-whole share", tex: tex`f=\frac{a}{b}`, plain: "share = part ÷ whole", meaning: "Divide the part a by its whole b. Use b > 0 and 0 ≤ a ≤ b.", keywords: "fraction ratio proportion denominator normalize" },
    { id: "percentage", title: "Percentage from a share", tex: tex`p=100f`, plain: "percentage number = 100 × share", meaning: "Write p followed by %. A share of 0.30 is 30%.", keywords: "percent scale per hundred decimal" },
    { id: "points", title: "Percentage-point change", tex: tex`\Delta_{\mathrm{pp}}=100(y-x)`, plain: "points = 100 × (new rate − old rate)", meaning: "Use proportion rates such as 0.08 and 0.10 to measure their absolute gap in points.", keywords: "pp absolute difference rates" },
    { id: "relative", title: "Relative change", tex: tex`r=\frac{y-x}{x}`, plain: "relative change = (new − old) ÷ old", meaning: "Compare the signed difference with a positive baseline x. Multiply r by 100 to report the number in percent.", keywords: "percentage growth decrease baseline comparison" },
    { id: "multiplier", title: "Changing a value by a rate", tex: tex`y=x(1+r)`, plain: "new = old × (1 + rate)", meaning: "Use a proportion rate such as −0.2 for a 20% decrease. To recover x, divide y by the multiplier if it is nonzero.", keywords: "factor multiplier inverse discount reverse recovery" },
    { id: "compound", title: "Successive percent changes", tex: tex`r_{\mathrm{overall}}=(1+r_1)(1+r_2)-1`, plain: "overall rate = (1 + first rate)(1 + second rate) − 1", meaning: "Multiply the two proportional change factors, then subtract one. Each change uses the latest value.", keywords: "compound successive multiplicative returns compounding" },
  ],
};
