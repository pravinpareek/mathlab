import { combinedRate, effectiveAnnualRate, equivalentConstantRate, equivalentPeriodRate } from "../compounding.js";

const tex = String.raw;

export const lesson = {
  id: "w03-l05",
  summary: "Compare rates on the same time basis, convert between nominal and effective rates, and find one constant rate that matches a series of changes.",
  opening: "Two balances start at $1,000 with the same nominal annual rate of 12%. One posts the full 12% at year-end. The other posts 1% each month. What balance does each reach after a year?",
  objectives: [
    "Convert a nominal annual rate and posting frequency into an effective annual rate.",
    "Find the shorter-period rate that compounds to a given effective rate.",
    "Combine different period rates and calculate their equivalent constant rate.",
  ],
  sections: [
    { id: "intuition", title: "Give every rate a time basis", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rate conversions", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A rate comes with a time interval", text: "A 1% monthly rate means each monthly posting multiplies the latest balance by 1.01. A 12% effective annual rate means a year multiplies the balance by 1.12. To compare the two, convert both into growth factors over the same interval." },
    { title: "A nominal quote specifies how to get the posting rate", text: "In this lesson, a nominal annual rate of 12% with monthly posting specifies 12% divided by 12, or 1% per month. Starting from $1,000, the first month adds $10. The next adds $10.10 because the rate applies to $1,010. After 12 months the balance is $1,126.83, rounded to cents." },
    { title: "Two percentages can act on different starting values", text: "A 50% rise takes 100 to 150. A 50% fall then takes half of 150, leaving 75. The two growth factors multiply to 0.75. The arithmetic average of those signed rates is 0%, but applying a constant rate of 0% leaves the starting value at 100." },
  ],
  labs: ["compare-posting-schedules", "explore-equivalent-rate"],
  derivations: [
    {
      title: "From the nominal quote to the effective rate",
      steps: [
        { text: "Let j be the nominal annual quote as a decimal and m be the number of equally spaced postings per year. Under this convention the rate per posting is i = j/m. Each posting multiplies the current value by 1 + i, which we take to be positive. With no deposits or withdrawals, the year-end balance is the starting balance multiplied by that factor m times.", math: tex`\begin{gathered}i=j/m\\B_1=B_0(1+i)^m\end{gathered}`, plain: "Divide the nominal annual rate by the number of postings to get the periodic rate. Apply its growth factor once per posting." },
        { text: "Divide the ending balance by the starting balance to get the annual growth factor. Subtract one to get the effective annual rate E. At a 12% nominal annual rate with monthly posting, the factor is about 1.126825, so the effective rate is about 12.68%. With one posting it is exactly 12%.", math: tex`\begin{gathered}1+E=(1+j/m)^m\\E=(1+j/m)^m-1\end{gathered}`, plain: "The effective annual rate is the factor for one year minus one. For a nominal quote j, compound j divided by m over m periods." },
      ],
    },
    {
      title: "From the effective rate back to the periodic rate",
      steps: [
        { text: "Start with the target factor 1 + E. To find the factor for one of m equal periods, take the positive mth root. Subtract one to recover the rate per period. For example, 21% effective annually corresponds to 10% per half-year because 1.10 × 1.10 = 1.21.", math: tex`\begin{gathered}(1+i)^m=1+E\\i=(1+E)^{1/m}-1\end{gathered}`, plain: "Take the mth root of the effective growth factor and subtract one to find the periodic rate." },
        { text: "Use the factor from one interval T and raise it to the number of those intervals in the target horizon H. Use the same units for T and H. When the target includes a fractional interval, the formula gives an equivalent rate under the constant-factor model. The posting schedule determines when a balance actually changes.", math: tex`\begin{gathered}\text{Interval count}=H/T\\1+r_H=(1+r_T)^{H/T}\end{gathered}`, plain: "Raise the source interval’s factor to the target horizon divided by the source interval length." },
      ],
    },
    {
      title: "Replace a sequence of rates with one matching rate",
      steps: [
        { text: "Use r₁ through rₙ for successive percentage changes. Each acts on the previous result, so the total factor is their product. For a rise of 50% and a fall of 50%, multiply 1.50 × 0.50 = 0.75. The total change is −25%.", math: tex`\begin{gathered}F=(1+r_1)\cdots(1+r_n)\\R=F-1\end{gathered}`, plain: "Multiply the successive growth factors to get the overall factor. Subtract one to get the overall rate." },
        { text: "For n periods of equal length, the equivalent constant rate g must reproduce the same factor. Solve the power equation by taking the nth root. The root of the product is the geometric mean of the factors. In the two-period example, the constant rate is about −13.40% per period.", math: tex`\begin{gathered}(1+g)^n=F\\g=F^{1/n}-1\\g=\sqrt{0.75}-1\approx-0.1340\end{gathered}`, plain: "The constant rate is the nth root of the overall factor minus one. Multiplying that same factor n times reproduces the ending value." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Combine compression passes on a checkpoint",
      scenario: "A 400 MB checkpoint shrinks by 25% in one compression pass. The next pass cuts 20% from the resulting size.",
      steps: ["The first pass leaves 400 × 0.75 = 300 MB. The second leaves 300 × 0.80 = 240 MB.", "The combined factor is 0.75 × 0.80 = 0.60. The total size change is −40%.", "An equivalent constant factor per pass is √0.60, or about 0.7746. That corresponds to a reduction of about 22.54% per pass."],
    },
    {
      domain: "Technology", title: "Turn weekly storage growth into a forecast",
      scenario: "Storage consumption starts at 1,000 GB and grows by 1% each week for four weeks.",
      steps: ["Four weeks apply the multiplier 1.01 four times.", "The effective four-week growth is 1.01⁴ − 1 = 0.04060401, or about 4.06%.", "The four-week forecast is 1,000 × 1.01⁴ = 1,040.60401 GB, or about 1,040.60 GB."],
    },
    {
      domain: "Business", title: "Align growth forecasts to the same horizon",
      scenario: "One plan forecasts 4% growth each quarter for two quarters. Another forecasts 8% growth over the full six months.",
      steps: ["The quarterly plan gives a six-month factor of 1.04 × 1.04 = 1.0816.", "The other plan gives a six-month factor of 1.08. The effective rates over the same horizon are 8.16% and 8.00%.", "The first forecast is higher by 0.16 percentage points over six months."],
    },
    {
      domain: "Finance", title: "Compare illustrative balances after one year",
      scenario: "One $1,000 balance has a 12% nominal annual rate with monthly posting. Another has a 12.5% effective annual rate. Assume no cash flows, fees, or rounding at individual postings.",
      steps: ["The nominal quote gives a 1% monthly posting rate. Twelve postings give a factor of 1.01¹², or about 1.126825.", "The second balance already has an annual factor of 1.125.", "The model yields about $1,126.83 and exactly $1,125.00, respectively. On the same annual basis the difference is about $1.83."],
    },
  ],
  python: {
    file: "assets/python/compounding_effective_rates.py",
    description: "Use decimal arithmetic to turn a nominal quote into an effective annual rate, invert an effective rate, and combine two different changes. The script rounds the displayed results after computing them.",
    output: "Postings per year = 1 | effective 12.0000% | ending 1120.00\nPostings per year = 12 | effective 12.6825% | ending 1126.83\n21% effective annually: 10.00% per half-year\n+50% then -50%: total -25.00% | equivalent -13.3975% per period",
    task: "Add four postings per year to the first comparison. Predict the quarterly posting rate, the effective annual rate, and the ending balance before running it.",
    taskAnswer: "The posting rate is 12% ÷ 4 = 3%. The effective annual rate is 1.03⁴ − 1 = 12.550881%, and the ending balance is $1,125.51 to the nearest cent.",
  },
  exercises: [
    {
      id: "periodic-from-nominal", kind: "number", unit: "percent", tolerance: 1e-9,
      title: "Find the rate at each posting",
      prompt: "A nominal annual rate is 18%, with four equally spaced postings per year. What percentage rate is applied each quarter?",
      answer: 18 / 4,
      hints: ["The quote is nominal and annual. Count the postings in a year.", "Divide 18% by four."],
      distractors: [
        { value: 18, feedback: "That is the annual quote. Divide it by the number of posting periods." },
        { value: 1.5, feedback: "That would divide by 12 monthly postings. There are four quarterly postings in this example." },
      ],
      explanation: "The quarterly posting rate is the 18% nominal annual quote divided by four, or 4.5%.",
    },
    {
      id: "effective-annual-monthly", kind: "number", unit: "percent", tolerance: 1e-9,
      title: "Calculate the effective annual rate",
      prompt: "A nominal annual rate of 12% is posted monthly. What is the effective annual rate? Round the percentage to the nearest hundredth.",
      answer: Number((100 * effectiveAnnualRate(0.12, 12)).toFixed(2)),
      hints: ["Divide the nominal quote by 12 to get the monthly posting rate.", "Apply the factor 1.01 twelve times. Subtract 1, convert to percent, and round at the end."],
      distractors: [
        { value: 12, feedback: "That is the nominal quote. For the effective rate, apply twelve multipliers to the growing balance." },
        { value: 1, feedback: "That is the rate for a single month. Combine all twelve months to get the annual rate." },
        { value: 112.68, feedback: "That expresses the ending balance as a percent of the start. Subtract the original 100% to get the percentage increase." },
      ],
      explanation: "The annual factor is 1.01¹² ≈ 1.126825. The effective annual increase is about 12.68%.",
    },
    {
      id: "effective-to-periodic", kind: "number", unit: "percent", tolerance: 1e-9,
      title: "Invert an effective annual rate",
      prompt: "A value grows by 21% over a year. What constant percentage change per half-year gives the same growth after two half-years?",
      answer: 100 * equivalentPeriodRate(0.21, 2),
      hints: ["The two half-year factors must multiply to 1.21.", "Find the positive square root of 1.21, then subtract 1."],
      distractors: [
        { value: 10.5, feedback: "Dividing the effective rate by two ignores compounding. A factor of 1.105 twice would give more than 21%." },
        { value: 21, feedback: "That is the rate for the full year. Find the factor that, applied twice, matches the annual factor." },
      ],
      explanation: "The square root of 1.21 is 1.10. Each half-year must grow by 10%.",
    },
    {
      id: "gain-then-loss", kind: "number", unit: "percent", tolerance: 1e-9,
      title: "Combine a gain and a loss",
      prompt: "A value rises by 20% in the first period and falls by 20% in the second. What is the signed total percentage change from the starting value?",
      answer: 100 * combinedRate([0.20, -0.20]),
      hints: ["Convert the two changes to factors 1.20 and 0.80.", "Multiply the factors and subtract 1 to find the signed change."],
      distractors: [
        { value: 0, feedback: "Adding the rates ignores the larger base of the second change. Multiply the factors to see what remains." },
        { value: 4, feedback: "The ending factor is 0.96. It is below 1, so the total change is negative." },
        { value: 96, feedback: "The final value is 96% of the start. The change is 96% minus 100%." },
      ],
      explanation: "The factor is 1.20 × 0.80 = 0.96. The total percentage change is −4%.",
    },
    {
      id: "equivalent-two-periods", kind: "number", unit: "percent", tolerance: 1e-9,
      title: "Match two periods with one constant rate",
      prompt: "A metric grows by 44% in one period and stays flat in the next period of equal length. What constant percentage rate per period matches the ending value?",
      answer: 100 * equivalentConstantRate([0.44, 0]),
      hints: ["The two chosen factors give an overall factor of 1.44 × 1.00.", "Find the factor that gives 1.44 when squared. Then subtract 1 and convert to percent."],
      distractors: [
        { value: 22, feedback: "That is the arithmetic average. Applying 22% twice gives a factor of 1.4884, above the target of 1.44." },
        { value: 44, feedback: "That is the total change across both periods. Find one rate that you can apply twice." },
      ],
      explanation: "The matching factor solves (1 + g)² = 1.44. Its positive root is 1.20, so the constant rate is 20% per period.",
    },
    {
      id: "compare-six-month-rates", kind: "choice",
      title: "Compare two forecasts over six months",
      prompt: "Forecast A gives 10% growth over six months. Forecast B gives 4.9% growth in each of two successive quarters. Which forecast has the higher effective six-month rate?",
      answer: "b-higher",
      options: [
        { id: "a-higher", text: "Forecast A, because 4.9% twice gives 9.8%.", feedback: "The second 4.9% applies to the new total. Compare 1.049² with 1.10." },
        { id: "b-higher", text: "Forecast B, because its two growth factors multiply to more than 1.10." },
        { id: "same", text: "The forecasts have exactly the same growth.", feedback: "Rounding too early hides the difference. The two-quarter factor is 1.100401." },
      ],
      hints: ["Use factors for the same six-month horizon.", "Calculate 1.049 × 1.049 without rounding before you compare it with 1.10."],
      explanation: "Forecast B has a factor of 1.100401, or 10.0401% growth, slightly above A’s 10%.",
    },
  ],
  checklist: [
    { id: "name-the-period", text: "I can identify the time interval and posting convention behind a quoted rate." },
    { id: "convert-nominal-effective", text: "I can convert between a nominal quote, a posting rate, and an effective annual rate." },
    { id: "align-horizons", text: "I can compare two rates by converting their growth factors to the same horizon." },
    { id: "match-constant-rate", text: "I can find the total change from successive rates and the equivalent constant rate per period." },
  ],
  formulas: [
    { id: "effective-annual-rate", title: "Effective annual rate from a nominal quote", tex: tex`\begin{gathered}i=j/m\\E=(1+i)^m-1\end{gathered}`, plain: "Divide the nominal annual quote by its number of postings per year. Apply the resulting factor once per posting and subtract one.", meaning: "With the same nominal quote, different posting frequencies can give different effective annual rates.", keywords: "effective annual nominal periodic compounding frequency posting annualize" },
    { id: "convert-rate-horizons", title: "Equivalent rate over a different horizon", tex: tex`r_H=(1+r_T)^{H/T}-1`, plain: "Raise the source interval’s growth factor to the number of source intervals in the target horizon. Subtract one.", meaning: "Use a consistent unit for both time lengths. To convert an annual effective rate to a half-year rate, the exponent is one half.", keywords: "effective periodic convert quarter month annual equivalent root duration time period" },
    { id: "combine-period-rates", title: "Total change from successive rates", tex: tex`\begin{gathered}F=(1+r_1)\cdots(1+r_n)\\R=F-1\end{gathered}`, plain: "Multiply the factors for each change. Subtract one from the product to get the total change.", meaning: "Each percentage acts on a base that reflects the earlier changes.", keywords: "compound successive gains losses growth factors product cumulative return" },
    { id: "equivalent-constant-rate", title: "Equivalent constant rate across equal periods", tex: tex`\begin{gathered}(1+g)^n=F\\g=F^{1/n}-1\end{gathered}`, plain: "Take the nth root of the total growth factor and subtract one.", meaning: "The geometric mean of the factors gives the same ending value when applied repeatedly for the same number of equal-length periods.", keywords: "geometric mean equivalent constant rate arithmetic average equal periods growth" },
  ],
};
