import { integerBounds, minimumMarginPrice, solveLinearInequality } from "../inequalities.js";

const tex = String.raw;

export const lesson = {
  id: "w02-l02",
  summary: "Turn a cap, floor, or margin target into a range and find the values that satisfy every constraint.",
  opening: "An item costs $18 to supply. The team wants at least a 25% gross margin and a price strictly below $30. Which prices work? What changes if the cap drops to exactly $24?",
  objectives: [
    "Translate at least, at most, and strictly below into inequalities with the right endpoints.",
    "Solve a linear inequality and explain what happens when you divide by a negative.",
    "Intersect constraints and check what the range means for whole-dollar, whole-cent, or whole-item decisions.",
  ],
  sections: [
    { id: "intuition", title: "Read a constraint", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A boundary can count or be excluded", text: "At most $30 includes $30. Strictly below $30 excludes it. On a number line, a filled dot includes the boundary and a hollow dot excludes it. Shade the side of the line that satisfies the rule." },
    { title: "A negative multiplier reflects the number line", text: "Two sits to the left of three. Multiplying by −1 sends them to −2 and −3. Now −2 sits to the right of −3. A negative factor reverses order, and a boundary that was included stays included." },
    { title: "A feasible value passes every test", text: "A margin rule can set a minimum price, while a contract sets a maximum. A viable price must sit where the ranges overlap. The overlap could contain many prices, a single price, or no price. If you can only charge whole cents, check which cent prices lie in the overlap." },
  ],
  labs: ["inequality-reflection", "price-intersection"],
  derivations: [
    {
      title: "Track which steps preserve order",
      steps: [
        { text: "Adding the same amount to both sides shifts both points the same distance. A positive multiplier keeps the sign of their difference. A negative multiplier reverses that sign. Dividing by a nonzero number is multiplying by its reciprocal and follows the same rule.", math: tex`\begin{gathered}a<b\quad\Rightarrow\quad a+c<b+c\\k>0:\ ka<kb\\k<0:\ ka>kb\end{gathered}`, plain: "Add the same amount to keep order. Multiply or divide by a positive number to keep order, and by a negative number to reverse it." },
        { text: "Solve 90 − 15x ≤ 45 by subtracting 90 from both sides and then dividing by −15. The sign reverses in that last step. Substitution at the boundary x = 3 gives 45, which is allowed.", math: tex`\begin{gathered}90-15x\le45\\-15x\le-45\\x\ge3\end{gathered}`, plain: "90 − 15x ≤ 45 gives −15x ≤ −45, then x ≥ 3." },
      ],
    },
    {
      title: "Turn a margin into a minimum price",
      steps: [
        { text: "Let c be positive unit cost, p be positive selling price, and m be the target gross margin written as a proportion. Gross margin measures profit as a share of the selling price. Multiply by p, which is positive, and collect the terms in p.", math: tex`\begin{gathered}\frac{p-c}{p}\ge m\\p-c\ge mp\\(1-m)p\ge c\end{gathered}`, plain: "Gross margin (price − cost) ÷ price ≥ target. Rearrange to (1 − target) × price ≥ cost." },
        { text: "For a target below 100%, the factor 1 − m is positive. A target of 100% or more is infeasible with positive cost and price, since (1 − m)p is then nonpositive. For a feasible target, divide by 1 − m to get the minimum price. With c = 18 and m = 0.25, the minimum is 18 ÷ 0.75 = 24. At $24, the margin is $6 ÷ $24 = 25%.", math: tex`\begin{gathered}p\ge\frac{c}{1-m}\\p\ge\frac{18}{0.75}=24\end{gathered}`, plain: "Minimum price = cost ÷ (1 − target margin). Here it is 18 ÷ 0.75 = 24 dollars." },
      ],
    },
    {
      title: "Intersect the ranges and honor the units",
      steps: [
        { text: "The margin rule includes $24 and all higher prices. The price limit accepts prices below $30. The overlap starts at $24, which passes both rules. It ends just before $30. In interval notation a square bracket includes an endpoint and a parenthesis excludes it.", math: tex`\begin{gathered}p\ge 24,\quad p<30\\p\in[24,30)\end{gathered}`, plain: "The common range [24, 30) includes $24 and excludes $30." },
        { text: "A cap at most $24 leaves exactly one price, $24. A cap strictly below $24 leaves none. When lower and upper bounds coincide, the boundary is feasible only if both rules include it.", math: tex`\begin{aligned}[24,\infty)\cap(-\infty,24]&=\{24\}\\\lbrack24,\infty)\cap(-\infty,24)&=\varnothing\end{aligned}`, plain: "At least 24 and at most 24 permits 24 only. At least 24 and below 24 has no solution." },
        { text: "For discrete choices, convert the range to the unit you can actually choose. At whole-dollar prices, [24, 30) allows $24 through $29. In cents, the upper rule becomes fewer than 3,000 cents, so 2,999 cents is the largest allowed amount.", math: tex`\begin{gathered}24\le p<30\\2400\le 100p<3000\end{gathered}`, plain: "The same range runs from 2,400 cents inclusive up to 3,000 cents exclusive. Whole cents stop at 2,999." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Find the batch size allowed by a budget",
      scenario: "An inference job costs $15 to start and $0.08 per summary. Its bill may be at most $25. Assume the plan charges for each whole summary.",
      steps: ["Write 15 + 0.08n ≤ 25, where n is the number of summaries.", "Subtract 15 and divide by the positive factor 0.08. This gives n ≤ 125.", "125 summaries cost exactly $25 and are allowed. If a stakeholder requires at least 130 summaries, the two constraints have no common batch size."],
    },
    {
      domain: "Technology", title: "Find the minimum number of changes needed",
      scenario: "A hypothetical latency model is 240 − 30x ms for x completed caching changes, with 0 ≤ x ≤ 6. The target is at most 120 ms.",
      steps: ["Write 240 − 30x ≤ 120, then subtract 240 from both sides to get −30x ≤ −120.", "Divide by −30 and reverse the sign. The target requires x ≥ 4.", "With the model restricted to whole counts through six, the feasible values are 4, 5, and 6. At four changes the model gives exactly 120 ms."],
    },
    {
      domain: "Business", title: "Price an item on a whole-cent grid",
      scenario: "An item costs $17. A seller needs at least a 30% gross margin and must charge strictly below $30. Prices are in whole cents.",
      steps: ["The margin rule gives 0.70p ≥ 17, so p ≥ 170/7 dollars, or about $24.2857.", "In cents, round the minimum up to 2,429 cents. A price of $24.28 falls below the required boundary.", "The cap excludes $30.00. The feasible prices run from $24.29 to $29.99, inclusive in one-cent steps."],
    },
    {
      domain: "Finance", title: "Find when budget and minimum order just touch",
      scenario: "A hypothetical order costs $100 fixed plus $3 per item. The team needs at least 25 items and has a cap of $175 inclusive.",
      steps: ["The cap gives 100 + 3n ≤ 175, which simplifies to n ≤ 25.", "Intersect n ≤ 25 with n ≥ 25. The only feasible count is 25.", "A rule requiring spending strictly below $175 would give n < 25. The overlap would then be empty."],
    },
  ],
  python: {
    file: "assets/python/inequalities_ranges.py",
    description: "Run this file with Python 3. Fraction keeps the price boundary exact before conversion to cents. The program compares a nonempty range, a single price, and an empty range.",
    output: "Prices below $30.00: $24.00 to $29.99\nAt most $24.00: $24.00 only\nStrictly below $24.00: no cent prices",
    task: "Change the unit cost to $17 and the target margin to 30% using Fraction(3, 10). Keep the strictly-below-$30 case. Predict the first and last cent prices.",
    taskAnswer: "The first price is $24.29 because 170/7 dollars is between $24.28 and $24.29. The last price is $29.99 because the cap excludes $30.00.",
  },
  exercises: [
    {
      id: "translate", kind: "choice", title: "Distinguish a strict cap",
      prompt: "An order costs $45 fixed plus $9 per item. Spending must stay strictly below $180. Which rule applies to the item count n?",
      answer: "strict",
      options: [
        { id: "closed", text: "45 + 9n ≤ 180", feedback: "This includes a total of $180. Strictly below excludes that boundary." },
        { id: "strict", text: "45 + 9n < 180" },
        { id: "floor", text: "45 + 9n > 180", feedback: "This makes $180 a lower bound. A spending cap is an upper bound." },
      ],
      hints: ["Write the total as the fixed fee plus the charge for n items.", "Check whether a total of exactly $180 would be allowed."],
      explanation: "The total 45 + 9n must be less than 180. Equality at $180 fails the stated rule.",
    },
    {
      id: "reverse", kind: "choice", title: "Divide by a negative coefficient",
      prompt: "Which range solves 14 − 2x ≤ 6 over the real numbers?",
      answer: "at-least",
      options: [
        { id: "at-most", text: "x ≤ 4", feedback: "Dividing −2x ≤ −8 by −2 reverses the order. Try substituting x = 3 into the original inequality." },
        { id: "greater", text: "x > 4", feedback: "The direction is right. At x = 4, the original left side equals 6, so 4 is included." },
        { id: "at-least", text: "x ≥ 4" },
      ],
      hints: ["Subtract 14 from both sides.", "Dividing −2x ≤ −8 by −2 reverses the inequality and keeps the endpoint included."],
      explanation: "Subtract 14 to get −2x ≤ −8. Dividing by −2 gives x ≥ 4. The left side is 6 at x = 4 and gets smaller for larger x.",
    },
    {
      id: "whole-count", kind: "number", unit: "number", unitSymbol: "items", unitAliases: ["item"], tolerance: 1e-9,
      title: "Find the largest feasible whole count",
      prompt: "A job costs $44 to start and $9 per item. Its budget is at most $100. What is the largest whole number of items that fits?",
      answer: integerBounds(solveLinearInequality(9, 44, "≤", 100)).upper,
      hints: ["Set up 44 + 9n ≤ 100 and remove the fixed fee.", "After division, n ≤ 56/9. Choose the largest whole count that does not exceed that bound."],
      distractors: [
        { value: 7, feedback: "Seven items cost $107. The whole count must stay at or below the upper bound." },
        { value: 56, feedback: "56 is the number of dollars left for variable charges. Divide by $9 per item first." },
      ],
      explanation: "n ≤ 56/9, which is between 6 and 7. Six items cost $98 and seven cost $107, so 6 is the largest feasible whole count.",
    },
    {
      id: "cent-price", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Find the first price that meets the margin",
      prompt: "An item costs $19. The seller needs a gross margin rate of at least 30%, measured against the selling price. Prices are in whole cents. What is the smallest allowed price in dollars?",
      answer: Math.ceil(minimumMarginPrice(1900, 30)) / 100,
      hints: ["Use (p − 19)/p ≥ 0.30 and multiply by positive p.", "The resulting lower bound is 19 ÷ 0.70. Find the first whole-cent price at or above that amount."],
      distractors: [
        { value: 27.14, feedback: "$27.14 is below 19 ÷ 0.70. A minimum price has to clear the lower bound after rounding to cents." },
        { value: 24.7, feedback: "$24.70 adds 30% of cost. Gross margin divides by the selling price, so use 19 ÷ 0.70." },
      ],
      explanation: "0.70p ≥ 19 gives p ≥ 190/7, or about $27.142857. The first whole-cent price at or above that amount is $27.15.",
    },
    {
      id: "overlap", kind: "choice", title: "Keep only the common prices",
      prompt: "One contract permits prices in [24, 32]. Another permits prices in (27, 35]. Which interval satisfies both contracts?",
      answer: "intersection",
      options: [
        { id: "closed", text: "[27, 32]", feedback: "$27 fails the second contract because its left endpoint is open." },
        { id: "intersection", text: "(27, 32]" },
        { id: "union", text: "[24, 35]", feedback: "This includes prices allowed by either contract. A feasible price must pass both." },
      ],
      hints: ["Take the higher lower bound and the lower upper bound.", "Test $27 and $32 against both original rules to decide which endpoints are included."],
      explanation: "The overlap lies above $27 and at most $32. The second contract excludes $27, and both contracts include $32.",
    },
    {
      id: "empty", kind: "choice", title: "Check constraints that meet at a boundary",
      prompt: "The margin rule requires p ≥ 24. A customer will only accept p < 24. Which prices are feasible?",
      answer: "none",
      options: [
        { id: "singleton", text: "Exactly $24", feedback: "$24 would work with an inclusive cap. The customer's strict rule excludes it." },
        { id: "none", text: "No price" },
        { id: "left", text: "Every price below $24", feedback: "Those prices pass the customer's rule and fail the minimum margin rule." },
      ],
      hints: ["Look for a price that satisfies both statements at once.", "Test the only possible boundary, $24, against p < 24."],
      explanation: "Every price at or above $24 fails the strict cap. Every price below $24 fails the margin rule. The feasible set is empty.",
    },
  ],
  checklist: [
    { id: "wording", text: "I can choose the right inequality and decide whether its endpoint counts." },
    { id: "reverse", text: "I can solve a linear inequality and reverse it when dividing by a negative." },
    { id: "margin", text: "I can turn a gross-margin target into a minimum selling price." },
    { id: "feasible", text: "I can intersect constraints and check for whole-unit, single-value, and empty ranges." },
  ],
  formulas: [
    { id: "negative-multiplier", title: "Order reversal under a negative factor", tex: tex`\begin{gathered}a<b,\quad k<0\\ka>kb\end{gathered}`, plain: "If a < b and k < 0, then ka > kb.", meaning: "A negative multiplier reverses order. For an inclusive inequality, the reflected boundary remains inclusive.", keywords: "inequality reverse flip negative divide reflect number line" },
    { id: "gross-margin-floor", title: "Minimum price for a gross margin", tex: tex`p_{\min}=\frac{c}{1-m}`, plain: "Minimum selling price = unit cost ÷ (1 − target margin).", meaning: "Use positive cost and a margin rate from 0% up to 100%, excluding 100%. Round up when price is restricted to whole cents.", keywords: "margin gross price cost target fraction feasible lower boundary" },
    { id: "interval-endpoints", title: "Open and closed interval endpoints", tex: tex`x\in[L,U)\quad\Longleftrightarrow\quad L\le x<U`, plain: "The interval [L, U) includes L and excludes U.", meaning: "Square brackets include the corresponding endpoint. Parentheses exclude it.", keywords: "interval range symbol bracket parenthesis open closed overlap" },
    { id: "whole-unit-bounds", title: "Whole units below a strict cap", tex: tex`\begin{gathered}L\le n<U,\quad n\in\mathbb{Z}\\\lceil L\rceil\le n\le\lceil U\rceil-1\end{gathered}`, plain: "For whole n with L ≤ n < U, start at ceiling(L) and end at ceiling(U) − 1.", meaning: "If the first whole value is above the last, there are no feasible whole values.", keywords: "integer whole counts ceiling upper strict cent price" },
  ],
};
