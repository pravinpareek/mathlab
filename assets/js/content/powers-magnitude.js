import { scalingComparison, scientificParts, scientificValue } from "../powers.js";

const tex = String.raw;

export const lesson = {
  id: "w01-l04",
  summary: "Use powers of ten to read large and small quantities, compare their scales, and estimate what happens as a workload grows.",
  opening: "A job takes 8 ms to compare every ordered pair in a set of 2,000 records. If the set grows to 20,000 records, will the same job take 80 ms or 800 ms? Both estimates start from the same tenfold increase.",
  objectives: [
    "Use integer powers and normalized scientific notation to represent a quantity.",
    "Calculate a ratio and distinguish the actual factor from a change in decade.",
    "Estimate the time, storage, or cost of a workload using an explicit scaling assumption.",
  ],
  sections: [
    { id: "intuition", title: "Think in factors of ten", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "An exponent counts multiplicative steps", text: "Starting from 1, multiply by 10 three times to get 1,000. Divide by 10 three times to get 0.001. Both numbers are positive, and the exponent tells you the direction and number of steps." },
    { title: "Separate the leading digits from the scale", text: "The quantities 4,200 and 0.0042 share the leading digits 4.2. Their powers of ten are 10³ and 10⁻³. The powers place them six steps apart on a scale where each step is a factor of ten. Since the leading values match, the ratio is exactly one million." },
    { title: "Ask what grows with the input", text: "Imagine a grid with a row and a column for every record. A job that reads each record once follows the number of rows. A job that visits every cell follows rows times columns. Multiply the number of records by ten and the grid grows tenfold in each direction. It now has a hundred times as many cells." },
  ],
  labs: ["magnitude-ladder", "workload-scaling"],
  derivations: [
    {
      title: "Combine powers with the same base",
      steps: [
        { text: "Write each positive power as repeated multiplication. Joining a group of m copies and a group of n copies gives m+n copies. In a quotient, cancel matching factors in the numerator and denominator.", math: tex`\begin{gathered}10^m10^n=10^{m+n}\\ \frac{10^m}{10^n}=10^{m-n}\end{gathered}`, plain: "Multiply powers of ten by adding exponents. Divide them by subtracting the denominator’s exponent." },
        { text: "Equal powers cancel to give one. When the denominator has more factors of ten, the extra factors remain underneath the fraction bar. This gives the meanings of exponent zero and negative exponents.", math: tex`\begin{aligned}10^0&=1\\ \frac{10^2}{10^5}&=\frac{1}{10^3}=10^{-3}\\&=0.001\end{aligned}`, plain: "10 to the power 0 is 1. 10² ÷ 10⁵ = 1/10³ = 10⁻³ = 0.001." },
        { text: "Raising a power to a positive whole number repeats that entire power. Squaring 10³ joins two groups of three factors of ten, giving six factors. The integer exponent rules follow by using the same reciprocal definition for negative powers.", math: tex`\begin{gathered}(10^m)^n=10^{mn}\\ (10^3)^2=10^6\end{gathered}`, plain: "A power raised to another power multiplies the exponents. (10³)² = 10⁶." },
      ],
    },
    {
      title: "Normalize the coefficient and compare decades",
      steps: [
        { text: "For a positive x, find the lower power of ten bounding its decade. Divide x by that power to get a coefficient from 1 up to 10. The upper endpoint belongs to the next decade.", math: tex`\begin{gathered}10^k\le x<10^{k+1}\\ x=a\,10^k,\quad 1\le a<10\end{gathered}`, plain: "If 10ᵏ ≤ x < 10ᵏ⁺¹, write x = a × 10ᵏ with 1 ≤ a < 10." },
        { text: "When multiplying two normalized scientific terms, multiply the coefficients and add the exponents. If the new coefficient is 10 or larger, divide it by ten and increase the exponent by one to preserve the value.", math: tex`\begin{gathered}(4\times10^3)(3\times10^2)\\=12\times10^5=1.2\times10^6\end{gathered}`, plain: "(4 × 10³)(3 × 10²) = 12 × 10⁵ = 1.2 × 10⁶." },
        { text: "To get the actual factor from one positive quantity to another, divide their coefficients as well as their powers of ten. In this lesson, order of magnitude refers to the decade exponent. Values in adjacent decades can be close. For example, 9 × 10⁵ and 1.2 × 10⁶ differ by a factor of 4/3.", math: tex`\begin{gathered}\frac{a\,10^m}{b\,10^n}=\frac{a}{b}\,10^{m-n}\\ \frac{1.2\times10^6}{9\times10^5}=\frac43\end{gathered}`, plain: "Divide coefficients and subtract exponents. 1.2 million ÷ 900,000 = 4/3." },
      ],
    },
    {
      title: "Predict how time scales with input",
      steps: [
        { text: "Let n be the number of records and g be the factor by which it grows. If the job costs the same time per record, the time is a fixed constant times n. The constant cancels when you divide the new time by the old time.", math: tex`\begin{gathered}T(n)=cn\\ \frac{T(gn)}{T(n)}=\frac{cgn}{cn}=g\end{gathered}`, plain: "For T(n) = cn, multiplying the input by g multiplies time by g." },
        { text: "If the job compares every ordered pair, including self-pairs, there are n choices for the first record and n for the second. At a fixed time per comparison, the new-to-old time ratio is g squared. The same tenfold input increase gives a hundredfold increase in this workload.", math: tex`\begin{gathered}T(n)=cn^2\\ \frac{T(gn)}{T(n)}=\frac{c(gn)^2}{cn^2}=g^2\end{gathered}`, plain: "For T(n) = cn², multiplying input by g multiplies time by g²." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Estimate memory for model weights",
      scenario: "A model stores 3 × 10⁸ weights, each using 2 bytes. Estimate how much memory the weights alone need.",
      steps: ["Multiply the count of weights by the bytes per weight to get 6 × 10⁸ bytes.", "A decimal megabyte is 10⁶ bytes. Divide by that scale to get 6 × 10² MB, or 600 MB.", "Raising the count to 1.2 × 10⁹ weights quadruples the weight storage to 2.4 GB at the same bytes per weight. Activations and runtime buffers are separate quantities."],
    },
    {
      domain: "Technology", title: "Estimate time for all pairs",
      scenario: "A job compares all ordered pairs, including self-pairs. Each comparison takes 10 microseconds, and execution is serial with negligible overhead.",
      steps: ["10 microseconds is 10⁻⁵ seconds. For 10³ records, the job makes (10³)² = 10⁶ comparisons.", "Multiply 10⁶ comparison operations by 10⁻⁵ seconds per comparison to get 10 seconds.", "At 10⁴ records, the comparison count is 10⁸. Time grows to 10³ seconds, or 16 minutes and 40 seconds."],
    },
    {
      domain: "Business", title: "Budget a month of event storage",
      scenario: "A product records 1.8 × 10⁶ events per day for 30 days. Each stored event is 250 bytes. Assume a steady rate and omit storage overhead.",
      steps: ["Multiply 1.8 × 10⁶ events/day by 3 × 10¹ days to get 5.4 × 10⁷ events.", "Write 250 bytes per event as 2.5 × 10². The total is (5.4 × 2.5) × 10⁹ = 13.5 × 10⁹ bytes.", "That is 13.5 decimal GB. The units cancel down to bytes, and the scale follows the event count."],
    },
    {
      domain: "Finance", title: "Translate token volume into a budget",
      scenario: "A hypothetical API costs $2.50 per million tokens at a fixed rate. You forecast 6 × 10⁸ billable tokens in a month.",
      steps: ["Divide the token count by 10⁶ tokens per billing unit to get 6 × 10², or 600 billing units.", "Multiply 600 by $2.50 to estimate $1,500 for the month.", "At 6 × 10⁹ tokens, the usage is ten times larger. At the same rate, the estimate grows tenfold to $15,000."],
    },
  ],
  python: {
    file: "assets/python/powers_magnitude.py",
    description: "Run this file with Python 3. The code uses ** for exponentiation and Decimal for the exact decimal estimate of seconds per comparison. The pairwise example assumes serial execution and a fixed time per comparison.",
    output: "Weight storage: 600000000 bytes\nPairwise time at 1000: 10 s\nPairwise time at 10000: 1000 s\nTime multiplier: 100x",
    task: "Change the larger record count from 10,000 to 4,000. Predict that run’s time and how many times longer it takes than the 1,000-record run.",
    taskAnswer: "The input multiplier is 4. The pairwise multiplier is 4² = 16, so the larger run takes 160 seconds.",
  },
  exercises: [
    {
      id: "reciprocal", kind: "choice", title: "Read a negative exponent",
      prompt: "Which number equals 10⁻³?",
      answer: "reciprocal",
      options: [
        { id: "negative", text: "−1,000", feedback: "The negative exponent gives the reciprocal of the positive power. The base remains positive." },
        { id: "reciprocal", text: "0.001" },
        { id: "three", text: "0.003", feedback: "The exponent counts factors of ten. Three tells you to divide by ten three times." },
      ],
      hints: ["Begin at 1 and move three multiplicative steps in the direction indicated by the exponent.", "10⁻³ is the reciprocal of 10³, so calculate one divided by a thousand."],
      explanation: "10⁻³ = 1/10³ = 1/1,000 = 0.001.",
    },
    {
      id: "normalize", kind: "number", unit: "scientific", tolerance: 1e-12, title: "Write a small value in scientific notation",
      prompt: "Write 0.000072 in normalized scientific notation. Use a coefficient at least 1 and strictly below 10.",
      answer: scientificParts(0.000072),
      hints: ["Start with the leading digits and put the decimal point just after the first nonzero digit.", "Multiplying 0.000072 by 10 five times gives 7.2. The original value is five steps below 7.2."],
      distractors: [
        { value: { coefficient: 7.2, exponent: -4 }, feedback: "7.2 × 10⁻⁴ is 0.00072. Use one additional step toward smaller values." },
        { value: { coefficient: 7.2, exponent: 5 }, feedback: "A positive exponent makes 7.2 larger. The original value is smaller than 1." },
      ],
      explanation: "0.000072 = 7.2 × 10⁻⁵. Multiplying 7.2 by one hundred-thousandth returns the original value.",
    },
    {
      id: "product", kind: "number", unit: "scientific", tolerance: 1e-12, title: "Multiply and renormalize",
      prompt: "A job handles 4 × 10³ items per second for 3 × 10² seconds. Give the total item count in normalized scientific notation.",
      answer: scientificParts(4 * 3, 3 + 2),
      hints: ["Seconds cancel. Multiply the leading numbers and add the exponents of ten.", "12 × 10⁵ has coefficient 12. Write 12 as 1.2 × 10 and combine that extra factor of ten."],
      distractors: [
        { value: { coefficient: 1.2, exponent: 5 }, feedback: "Changing the coefficient from 12 to 1.2 divides it by ten. Increase the exponent by one to keep the value." },
        { value: { coefficient: 1.2, exponent: 7 }, feedback: "Add 3 and 2 to get 5 before normalization. Moving from 12 to 1.2 contributes one more power of ten." },
      ],
      explanation: "(4 × 10³) × (3 × 10²) = 12 × 10⁵ = 1.2 × 10⁶ items.",
    },
    {
      id: "ratio", kind: "number", unit: "number", unitSymbol: "×", answerLabel: "Answer as a multiplier", tolerance: 1e-9, title: "Compute the actual scale factor",
      prompt: "A new job uses 4 × 10⁹ operations. Its baseline uses 2 × 10⁶ operations. How many times as many operations does the new job use?",
      answer: scientificValue(4 / 2, 9 - 6),
      hints: ["Divide the new workload by the baseline in the same units.", "Divide 4 by 2 and subtract 6 from 9 to get the factor’s coefficient and exponent."],
      distractors: [
        { value: 1000, feedback: "10³ accounts for the scale change from the powers. Also divide the leading coefficients, 4 ÷ 2." },
        { value: 2, feedback: "4 ÷ 2 accounts for the leading coefficients. The ratio also includes 10⁹ ÷ 10⁶." },
        { value: 3, feedback: "Three is the exponent gap. Turn it into a factor of 10³ and include the ratio of coefficients." },
      ],
      explanation: "(4 × 10⁹) ÷ (2 × 10⁶) = 2 × 10³. The new workload uses 2,000 times as many operations.",
    },
    {
      id: "decade", kind: "choice", title: "Interpret a decade boundary",
      prompt: "A counter increases from 9 × 10⁵ to 1 × 10⁶. Which statement describes the change?",
      answer: "adjacent",
      options: [
        { id: "tenfold", text: "It entered the next decade and increased tenfold.", feedback: "A decade tick is ten times the previous decade tick. These values are close to the same decade boundary." },
        { id: "adjacent", text: "It entered the next decade and increased by a factor of 10/9." },
        { id: "same", text: "It stayed in the same decade and increased by a factor of 10/9.", feedback: "The ratio is right. The value 1 × 10⁶ is the first value in decade 6, so the counter crossed the boundary." },
      ],
      hints: ["Check the interval for each value using 10ᵏ ≤ x < 10ᵏ⁺¹.", "To get the actual factor, divide 1,000,000 by 900,000."],
      explanation: "900,000 lies in decade 5 and 1,000,000 is in decade 6. Their ratio is 1,000,000 ÷ 900,000 = 10/9, about 1.11×.",
    },
    {
      id: "pairwise", kind: "number", unit: "number", unitSymbol: "ms", tolerance: 1e-9, title: "Scale a pairwise workload",
      prompt: "A job compares every ordered pair, including self-pairs. It takes 8 ms at 2,000 records. Assume constant time per comparison and negligible overhead. What time do you estimate at 20,000 records?",
      answer: scalingComparison(20_000 / 2000, 8).quadratic.time,
      hints: ["Compute the multiplier in the number of records.", "The grid grows by that factor in each direction. Square the input multiplier and apply it to 8 ms."],
      distractors: [
        { value: 80, feedback: "80 ms assumes work grows with the count of records. Every ordered pair makes the work grow with the square of that count." },
        { value: 100, feedback: "100 is the time multiplier. Apply it to the original 8 ms." },
      ],
      explanation: "The input multiplier is 20,000 ÷ 2,000 = 10. The pairwise work grows by 10² = 100, so the estimate is 8 ms × 100 = 800 ms.",
    },
  ],
  checklist: [
    { id: "powers", text: "I can use zero and negative powers of ten and combine powers with the same base." },
    { id: "normalize", text: "I can write a positive value in normalized scientific notation." },
    { id: "ratio", text: "I can calculate the actual ratio between values in different decades." },
    { id: "workload", text: "I can explain which assumption gives linear or quadratic growth in a workload." },
  ],
  formulas: [
    { id: "integer-powers", title: "Rules for powers of ten", tex: tex`\begin{aligned}10^m10^n&=10^{m+n}\\ \frac{10^m}{10^n}&=10^{m-n}\\ (10^m)^n&=10^{mn}\end{aligned}`, plain: "Multiply same-base powers by adding exponents. Divide them by subtracting exponents. Raising one power to another multiplies the exponents.", meaning: "The rules use integer exponents. A negative exponent gives a reciprocal, and 10 to the zero power equals 1.", keywords: "integer exponents negative powers product quotient reciprocal exponential" },
    { id: "normalized-notation", title: "Normalized scientific notation", tex: tex`\begin{gathered}x=a\,10^k,\quad 1\le a<10\\ 10^k\le x<10^{k+1}\end{gathered}`, plain: "A positive value x = a × 10ᵏ, with 1 ≤ a < 10, is in decade k.", meaning: "The coefficient gives the leading digits and the power of ten locates the decimal decade.", keywords: "base ten mantissa scientific notation scale decade orders of magnitude" },
    { id: "magnitude-ratio", title: "Ratio of scientific quantities", tex: tex`\frac{a\,10^m}{b\,10^n}=\frac{a}{b}\,10^{m-n}`, plain: "Ratio = (numerator coefficient ÷ denominator coefficient) × 10 raised to their exponent difference.", meaning: "Divide the coefficients as well as subtracting the exponents to recover the actual factor.", keywords: "comparison ratio two decades factor scale multiplier order of magnitude" },
    { id: "workload-scaling", title: "Linear and quadratic workload multipliers", tex: tex`\begin{gathered}\frac{c(gn)}{cn}=g\\ \frac{c(gn)^2}{cn^2}=g^2\end{gathered}`, plain: "Multiplying input by g scales linear work by g and quadratic work by g².", meaning: "Compare a job whose work grows with the record count to one whose work grows with the count of all ordered pairs.", keywords: "scaling linear quadratic pairwise workload time compute complexity" },
  ],
};
