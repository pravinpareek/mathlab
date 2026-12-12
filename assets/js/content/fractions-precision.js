import { compareRounding, decimalExpansion, roundDecimal } from "../precision.js";

const tex = String.raw;

export const lesson = {
  id: "w01-l03",
  summary: "Convert between fractions and decimals, recognize when digits repeat, and predict how rounding affects a result.",
  opening: "Three usage charges are exactly $1.004 each. One dashboard shows a total of $3.00 and another shows $3.01. Which rounding rule produced each total?",
  objectives: [
    "Use place value and long division to move between fractions and decimals.",
    "Round an exact decimal to a stated place and bound the resulting error.",
    "Compare the effects of rounding each input and rounding a final result.",
  ],
  sections: [
    { id: "intuition", title: "Read the digits", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A fraction and a decimal can name the same point", text: "On a number line from 0 to 1, split the interval into eight equal parts and mark the third part. Splitting into a thousand equal parts would put the same mark at the 375th tick. The fraction 3/8 and the decimal 0.375 name that exact value." },
    { title: "Remainders tell you what happens next", text: "In long division, the current remainder determines the next digit and the next remainder. Zero ends the calculation. If a nonzero remainder comes back, the same digits follow it again. That is why one third has an exact fraction representation and an endless repeating decimal." },
    { title: "A rounded number stands in for a range", text: "Think of the displayed values 1.23, 1.24, and 1.25 as equally spaced ticks. Rounding to the nearest hundredth sends nearby values to the closest tick. The tick is at most half a step away. More displayed digits reduce the rounding step. The accuracy of the original measurement depends on how it was made." },
  ],
  labs: ["decimal-expansion", "rounding-order"],
  derivations: [
    {
      title: "Turn place value into a denominator",
      steps: [
        { text: "A decimal digit counts tenths, hundredths, thousandths, and so on. Write each term in thousandths and reduce the fraction.", math: tex`0.375=\frac{3}{10}+\frac{7}{100}+\frac{5}{1000}=\frac{375}{1000}=\frac{3}{8}`, plain: "0.375 = 3/10 + 7/100 + 5/1,000 = 375/1,000 = 3/8." },
        { text: "Every finite decimal can be written with a power of 10 in the denominator. If you reduce that fraction, its denominator still divides that power of 10. Since 10 = 2 × 5, the only allowed prime factors are 2 and 5. Conversely, any denominator made from those factors divides a large enough power of 10.", math: tex`10^k=2^k5^k,\qquad \frac{6}{15}=\frac{2}{5}=\frac{4}{10}=0.4`, plain: "10 to the kth power equals 2 to the kth power times 5 to the kth power. 6/15 = 2/5 = 4/10 = 0.4." },
      ],
    },
    {
      title: "Generate decimal digits by long division",
      steps: [
        { text: "First divide the numerator by the denominator d to find the whole part and starting remainder. For every decimal digit, multiply the previous remainder by 10. The quotient a is the new digit and the leftover r is the next remainder.", math: tex`10r_{\text{old}}=d\,a+r_{\text{new}},\qquad 0\le r_{\text{new}}<d`, plain: "10 times the old remainder equals denominator times the next digit plus the new remainder. The new remainder lies from 0 through d − 1." },
        { text: "For 3/8, the starting remainder is 3. The next three quotients are 3, 7, and 5. A remainder of 0 makes all further digits zero, so 0.375 is exact.", math: tex`30=8\cdot3+6,\quad 60=8\cdot7+4,\quad 40=8\cdot5+0`, plain: "30 = 8 × 3 + 6, 60 = 8 × 7 + 4, and 40 = 8 × 5 + 0." },
        { text: "For 7/12, follow the first three digits. The remainder 4 repeats, so the digit 3 follows it indefinitely. In general there are finitely many remainders. If none is zero, eventually one repeats.", math: tex`7\xrightarrow{\;5\;}10\xrightarrow{\;8\;}4\xrightarrow{\;3\;}4,\qquad \frac{7}{12}=0.58\overline{3}`, plain: "Remainders 7, 10, 4, 4 produce the digits 5, 8, 3, followed by more threes. 7/12 = 0.58333…" },
      ],
    },
    {
      title: "Bound the rounding error",
      steps: [
        { text: "Rounding to d decimal places means choosing the nearest multiple of the step h = 10 to the power −d. At an exact tie this lesson chooses the value farther from zero. The two nearest grid points are at most one step apart, so the nearest one is at most half a step away.", math: tex`h=10^{-d},\qquad |\widehat{x}-x|\le \frac{h}{2}`, plain: "Step h = 10 to the power −d. Absolute rounding error is at most h/2." },
        { text: "At the hundredths place the step is 0.01. The exact decimal 2.675 is midway between 2.67 and 2.68. The rule gives 2.68, with signed error +0.005. The same rule sends −2.675 to −2.68.", math: tex`\widehat{x}=2.68,\qquad \widehat{x}-x=2.68-2.675=0.005`, plain: "The rounded value is 2.68. Its signed error is 2.68 − 2.675 = 0.005." },
        { text: "When you round each of n entries, their signed errors add. They can offset or reinforce one another. The largest possible absolute total error is bounded by the sum of the individual absolute errors. Rounding the exact total once applies the half-step bound just once.", math: tex`\left|\sum_{i=1}^{n}\widehat{x}_i-\sum_{i=1}^{n}x_i\right|=\left|\sum_{i=1}^{n}e_i\right|\le\sum_{i=1}^{n}|e_i|\le \frac{nh}{2}`, plain: "The absolute error after adding n rounded entries is at most the sum of the individual absolute errors, which is at most n × h/2." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Compare a model score to a threshold",
      scenario: "A workflow accepts scores of 0.915 or higher. Two underlying scores are 0.9149 and 0.9151, and the dashboard rounds both to three decimal places.",
      steps: ["Both scores display as 0.915 at that precision.", "Compare the underlying scores to 0.915. The first is below the threshold and the second is above it.", "Apply the threshold before formatting for display when the rule uses the underlying score. Store enough digits to reproduce that decision."],
    },
    {
      domain: "Technology", title: "Choose arithmetic that matches the problem",
      scenario: "A Python service adds 0.1 and 0.2 as binary floats and displays 0.30000000000000004.",
      steps: ["The exact decimal calculation is 1/10 + 2/10 = 3/10.", "A finite binary fraction has a power of 2 as its denominator. Since the reduced denominator of 1/10 includes 5, a binary float stores a nearby value.", "Use Decimal from string inputs or integer minor units when exact decimal rules matter. For approximate measurements, choose a comparison tolerance that fits the measurement."],
    },
    {
      domain: "Business", title: "Sum work estimates before displaying them",
      scenario: "Eight tasks are estimated at 2.45 minutes each. A planning board displays whole minutes.",
      steps: ["Rounding each estimate to 2 minutes gives a total of 16 minutes.", "Using the original estimates gives 8 × 2.45 = 19.60 minutes. Rounding this once gives 20 minutes.", "The two displayed totals differ by 4 minutes. Summing the original estimates preserves the information available to the planner."],
    },
    {
      domain: "Finance", title: "Check which amount a billing rule rounds",
      scenario: "Three line items are exactly $1.005 each. Assume decimal arithmetic and rounding to cents with ties away from zero.",
      steps: ["Round each line to $1.01 and add them to get $3.03.", "Add the exact values to get $3.015. Round the total once to get $3.02.", "The one-cent gap comes from the stage at which rounding is applied. Apply the specified billing rule consistently and record which stage it uses."],
    },
  ],
  python: {
    file: "assets/python/fractions_precision.py",
    description: "Run this file with Python 3. Fraction converts the decimal string to an exact fraction. Decimal preserves the base-10 inputs and ROUND_HALF_UP applies the lesson’s ties-away-from-zero rule.",
    output: "0.375 as a fraction: 3/8\nBinary float: 0.30000000000000004\nDecimal sum: 0.3\nRound each first: 3.00\nRound total: 3.01",
    task: "Change the charge from 1.004 to 1.005. Keep three charges and two decimal places. Predict the two totals before rerunning the script.",
    taskAnswer: "Rounding each $1.005 gives $1.01 and a total of $3.03. Adding first gives $3.015, which rounds to $3.02.",
  },
  exercises: [
    {
      id: "terminating", kind: "choice", title: "Predict which decimal terminates",
      prompt: "Which fraction has a terminating decimal expansion?",
      answer: "twenty",
      options: [
        { id: "seven", text: "2/7", feedback: "The reduced denominator contains 7. No power of 10 is divisible by 7." },
        { id: "twenty", text: "9/60" },
        { id: "twelve", text: "7/12", feedback: "12 contains the prime factor 3. It survives reduction, so the decimal eventually repeats." },
      ],
      hints: ["Reduce each fraction before checking its denominator.", "A reduced denominator with only factors of 2 and 5 divides a power of 10."],
      explanation: "9/60 reduces to 3/20. The denominator 20 = 2² × 5 divides 100, so 3/20 = 0.15 exactly.",
    },
    {
      id: "fraction", kind: "number", unit: "fraction", title: "Write a decimal as a fraction",
      prompt: "Write 0.375 as a fraction. Any equivalent fraction with integer numerator and denominator is accepted.",
      answer: "3/8",
      hints: ["The decimal has three places. Count how many thousandths it represents.", "Start with 375/1000. Dividing the numerator and denominator by 125 gives an equivalent fraction with smaller terms."],
      distractors: [
        { value: "3/10", feedback: "3/10 accounts for the tenths digit. Include the hundredths and thousandths too." },
        { value: "375/100", feedback: "The last digit is in the thousandths place. Use 1,000 as the starting denominator." },
      ],
      explanation: "0.375 is 375 thousandths. 375/1000 reduces to 3/8.",
    },
    {
      id: "remainder", kind: "number", unit: "number", tolerance: 0, title: "Follow the remainder",
      prompt: "In the long division for 7/12, what remainder is left after finding the second decimal digit?",
      answer: decimalExpansion(7, 12, 2).steps[1].remainder,
      hints: ["Start with remainder 7. Multiply by 10 and divide 70 by 12 for the first digit and remainder.", "70 = 12 × 5 + 10 leaves remainder 10. Multiply that remainder by 10 and work out what is left after the next division."],
      distractors: [
        { value: 8, feedback: "8 is the second digit, the quotient of 100 divided by 12. Subtract 12 times that digit from 100 to get the remainder." },
        { value: 10, feedback: "10 is the remainder after the first digit. Use that remainder to generate the second digit and its leftover." },
      ],
      explanation: "70 = 12 × 5 + 10 and 100 = 12 × 8 + 4. The second remainder is 4.",
    },
    {
      id: "tie", kind: "number", unit: "number", tolerance: 1e-12, title: "Handle an exact halfway value",
      prompt: "Round the exact decimal 2.675 to the nearest hundredth. Use ties away from zero.",
      answer: Number(roundDecimal("2.675", 2)),
      hints: ["The adjacent hundredth marks are 2.67 and 2.68.", "2.675 is exactly halfway. Choose the hundredth farther from zero."],
      distractors: [
        { value: 2.67, feedback: "2.675 is exactly between the two hundredths. With ties away from zero use the larger value for this positive input." },
        { value: 2.675, feedback: "The input has three decimal places. Choose a value on the hundredths grid." },
      ],
      explanation: "2.675 is 0.005 away from both neighboring hundredths. Of those two, 2.68 is farther from zero.",
    },
    {
      id: "bound", kind: "number", unit: "number", unitSymbol: "s", tolerance: 1e-12, title: "Bound the absolute error",
      prompt: "A latency display rounds to the nearest hundredth of a second and reports 1.24 s. Using ties away from zero, what is the largest possible absolute rounding error in seconds?",
      answer: 0.005,
      hints: ["Adjacent hundredth marks are 0.01 s apart.", "Every value is at most halfway from its nearest mark. The value 1.235 s rounds to 1.24 s under the stated rule."],
      distractors: [
        { value: 0.01, feedback: "0.01 s is one full step between displayed values. Rounding to the nearest step moves by at most half of that." },
        { value: 0.0005, feedback: "That would be half of a thousandth. The display rounds to a hundredth." },
      ],
      explanation: "Half of 0.01 s is 0.005 s. The error reaches that bound when the exact value is 1.235 s, which rounds to 1.24 s.",
    },
    {
      id: "order", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-12, title: "Compare the two rounding orders",
      prompt: "Five estimates are exactly $0.335 each. Round each to cents and add. Then add the exact values and round only the total. How many dollars higher is the first total? Use ties away from zero.",
      answer: Number(compareRounding("0.335", 5, 2).difference),
      hints: ["Each item rounds to $0.34. Work out that total and the exact sum as separate steps.", "The exact sum is $1.675. Round it to cents and subtract it from the total obtained by rounding the items first."],
      distractors: [
        { value: 0.025, feedback: "$0.025 compares $1.70 with the exact sum. Round the exact sum to cents before comparing the two displayed totals." },
        { value: 0, feedback: "The order can matter. Five small upward changes add up when you round each line first." },
      ],
      explanation: "Rounding each entry gives 5 × $0.34 = $1.70. Adding first gives $1.675, which rounds to $1.68. The difference is $0.02.",
    },
  ],
  checklist: [
    { id: "fraction", text: "I can use place value to write a finite decimal as an equivalent fraction." },
    { id: "repeat", text: "I can explain why a zero remainder stops a decimal and a repeated remainder creates a cycle." },
    { id: "bound", text: "I can apply a stated tie rule and bound the error by half a step." },
    { id: "order", text: "I can compare rounding each entry with rounding the final total." },
  ],
  formulas: [
    { id: "decimal-place-value", title: "Place value as a fraction", tex: tex`0.a_1a_2\ldots a_d=\sum_{i=1}^{d}\frac{a_i}{10^i}`, plain: "The decimal 0.a₁a₂…a_d is a₁/10 + a₂/100 + … + a_d/10ᵈ.", meaning: "Each digit counts a power-of-ten fraction. Write all the digits over 10 to the power d and reduce.", keywords: "fraction decimal representation tenths hundredths thousandths place value" },
    { id: "decimal-remainder", title: "Long division and repeating decimals", tex: tex`10r_{\text{old}}=d\,a+r_{\text{new}},\quad 0\le r_{\text{new}}<d`, plain: "10 × old remainder = denominator × digit + new remainder, with 0 ≤ new remainder < denominator.", meaning: "A zero remainder ends the expansion. A repeated nonzero remainder starts the same digit cycle again.", keywords: "remainder repeat repeating terminate quotient long division" },
    { id: "rounding-error", title: "Half-step bound for rounding", tex: tex`h=10^{-d},\qquad |\widehat{x}-x|\le h/2`, plain: "Step = 10⁻ᵈ. Absolute rounding error ≤ step ÷ 2.", meaning: "When rounding to the nearest of two neighboring values, the exact value is at most half a step away.", keywords: "absolute error rounding precision tie midpoint resolution" },
    { id: "accumulated-rounding", title: "Error bound when adding rounded entries", tex: tex`\left|\sum_{i=1}^{n}e_i\right|\le \frac{nh}{2}`, plain: "Absolute sum of signed rounding errors ≤ number of entries × half the step.", meaning: "With each entry rounded to the same step h, errors can offset or reinforce. Rounding the exact sum once has a half-step bound.", keywords: "error propagation accumulation billing round each total" },
  ],
};
