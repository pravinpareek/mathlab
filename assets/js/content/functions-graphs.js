import { priceDomains, priceAt, slopeBetween } from "../functions.js";

const tex = String.raw;

export const lesson = {
  id: "w02-l03",
  summary: "Connect a formula, a table, and a graph. Read a plotted point in context and check which inputs the model allows.",
  opening: "A plan charges $20 fixed plus $5 per licensed seat. A graph shows the point (6, 50). What do the two numbers mean, and can the same graph give a quote for 6.5 or 12 seats?",
  objectives: [
    "Identify inputs, outputs, and units in a function’s formula, table, and graph.",
    "Read a point, slope, and intercept from a pricing graph.",
    "Check the domain before evaluating a model and describe the outputs it can reach.",
  ],
  sections: [
    { id: "intuition", title: "Read the axes", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Read across for the input and up for the output", text: "A pricing graph puts seats on the horizontal axis and total dollars on the vertical axis. To read (6, 50), find six seats on the horizontal axis and look up to the point. Its height says the total cost is $50. Read the axis labels before interpreting the numbers." },
    { title: "A function gives one output for each allowed input", text: "Once the plan and seat count are fixed, the pricing rule gives one bill. A vertical line at that input can meet the graph only once. Different inputs may share an output. For example, a flat fee can give the same price for two different seat counts." },
    { title: "The domain is part of the model", text: "The expression 20 + 5x gives an arithmetic result at 6.5 and at 12. A plan for up to ten whole seats excludes both quantities. A contract that bills fractional hours can use the same numerical rule and allow values in between. The graph changes because the allowed inputs change." },
  ],
  labs: ["pricing-graph", "function-domain"],
  derivations: [
    {
      title: "Build the graph from input–output pairs",
      steps: [
        { text: "Let D be the domain, the set of inputs the model allows. For each x in D, substitute x into the rule to get y. Each table row becomes the point (x, y) on the graph.", math: tex`\begin{gathered}y=f(x),\quad x\in D\\\text{graph}=\{(x,f(x)):x\in D\}\end{gathered}`, plain: "The graph contains one point (x, f(x)) for each allowed input x in D." },
        { text: "With C(n) = 20 + 5n, the table rows for 0, 6, and 10 seats give 20, 50, and 70 dollars. At a fixed input, different output heights would mean two conflicting values of C(n). This is the vertical-line test.", math: tex`\begin{gathered}C(0)=20,\quad C(6)=50\\ C(10)=70\end{gathered}`, plain: "The graph has the points (0, 20), (6, 50), and (10, 70), with seats first and dollars second." },
      ],
    },
    {
      title: "Read the fixed fee and per-unit rate",
      steps: [
        { text: "A fixed fee F is paid once, and each unit adds r dollars. If the model allows x = 0, the output there is F, the vertical intercept. A higher fixed fee shifts every plotted price upward by the same amount.", math: tex`C(x)=F+rx,\qquad C(0)=F`, plain: "Cost = fixed fee + price per unit × quantity. If zero is allowed, the cost at zero is the fixed fee." },
        { text: "Subtract the outputs at two distinct inputs. The fixed fee cancels. Dividing the change in cost by the change in quantity gives the slope r, measured in dollars per unit.", math: tex`\begin{gathered}C(b)-C(a)=r(b-a)\\\frac{C(b)-C(a)}{b-a}=r,\quad b\ne a\end{gathered}`, plain: "Change in cost divided by change in quantity equals the unit rate." },
        { text: "At six seats the bill is $50 and at eight seats it is $60. The slope is $10 divided by two seats. Read this as $5 per seat. Each one-seat step increases the total by $5.", math: tex`\frac{60-50}{8-6}=\frac{10}{2}=5`, plain: "($60 − $50) ÷ (8 − 6 seats) = $5 per seat." },
      ],
    },
    {
      title: "Get the output range from the allowed inputs",
      steps: [
        { text: "The range is the set of outputs the model actually reaches. For whole seats from zero to ten, substituting the allowed inputs gives $20, $25, and so on through $70. Prices between these outputs would require a fractional seat count.", math: tex`\begin{gathered}D=\{0,1,\ldots,10\}\\\text{range}=\{20,25,\ldots,70\}\end{gathered}`, plain: "Whole seats 0 through 10 give discrete prices $20, $25, and so on up to $70." },
        { text: "For any real number of hours from zero to ten, C(x) is increasing and takes every value from $20 to $70. To see why, choose any y in that interval. The input (y − 20)/5 is between zero and ten and gives exactly y. If hours must be positive and at most eight, the price is above $20 and can equal $60.", math: tex`\begin{aligned}x\in[0,10]&\ \Rightarrow\ C(x)\in[20,70]\\ x\in(0,8]&\ \Rightarrow\ C(x)\in(20,60]\end{aligned}`, plain: "With fractional hours, inputs [0, 10] give outputs [20, 70]. Inputs (0, 8] give outputs (20, 60]." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Read a threshold rule as a function",
      scenario: "A fixed review rule sends a score of at least 0.70 to review. Scores range from 0 to 1. Encode review as 1 and no review as 0.",
      steps: ["At input 0.65 the output is 0, and at input 0.70 the output is 1. The point at exactly 0.70 belongs at height 1.", "The range is {0, 1}. Many different scores can share one output while each individual score maps to exactly one output.", "If you plot the rule, leave the jump between heights 0 and 1 unconnected. A vertical segment at 0.70 would falsely add intermediate outputs."],
    },
    {
      domain: "Technology", title: "Respect the tested domain of a latency model",
      scenario: "A sandbox uses L(n) = 40 + 3n milliseconds for a whole batch size n from one to eight jobs.",
      steps: ["The point (4, 52) says the predicted latency is 52 ms for a four-job batch.", "The rate in the model is 3 milliseconds per additional job. The 40 ms term sets the level of the formula.", "Zero jobs is outside the stated domain. The graph has no point at (0, 40) even though the arithmetic expression gives 40 at zero."],
    },
    {
      domain: "Business", title: "Read a quote and check its price limit",
      scenario: "A contract charges $20 fixed plus $5 per licensed seat for zero through ten whole seats. The team has a $50 limit.",
      steps: ["On the cost graph, (6, 50) means the quote is $50 for six seats.", "One additional seat raises the cost to $55. Six seats is the largest allowed quantity that stays within $50.", "The expression gives $80 at twelve seats, but the contract stops at ten. Use the quoted domain when making the decision."],
    },
    {
      domain: "Finance", title: "Plot a hypothetical balance by completed months",
      scenario: "A tracker starts at $100 and adds $30 at the end of each month for six months. Assume no interest or other changes.",
      steps: ["Let t be completed months. The graph of B(t) = 100 + 30t places (0, 100) at the starting balance.", "The final point (6, 280) means $280 after the sixth deposit. The vertical change between neighboring points is $30.", "The domain is the seven whole month counts from zero through six. The plotted values are $100, $130, and so on to $280."],
    },
  ],
  python: {
    file: "assets/python/functions_graphs.py",
    description: "Run this file with Python 3. The same pricing expression is used for two input rules. The function rejects a fractional seat count before computing a price.",
    output: "6 seats: $50.00\n6.5 seats: outside the domain\n6.5 hours: $52.50\nSlope between 6 and 8 seats: $5.00 per seat",
    task: "Replace 6.5 with 8.25 in both examples. Predict which call is allowed and what price it returns.",
    taskAnswer: "8.25 seats is outside the whole-seat domain. The hourly model allows 8.25 hours and returns 20 + 5 × 8.25 = $61.25.",
  },
  exercises: [
    {
      id: "point", kind: "choice", title: "Read a plotted point with its units",
      prompt: "On a pricing graph, the horizontal axis is seats and the vertical axis is total dollars. What does the point (6, 50) mean?",
      answer: "price",
      options: [
        { id: "swapped", text: "50 seats cost $6.", feedback: "The first coordinate is on the seats axis. The second is on the dollars axis." },
        { id: "price", text: "Six seats cost $50 in total." },
        { id: "rate", text: "The price per seat is $50.", feedback: "The vertical coordinate is the total at this input. The per-seat rate comes from a change in total divided by a change in seats." },
      ],
      hints: ["Read the horizontal coordinate first.", "Match each coordinate to its axis label and unit."],
      explanation: "The input is six seats and the output is $50 in total.",
    },
    {
      id: "evaluate", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Evaluate a pricing function",
      prompt: "A runner costs G(h) = 18 + 7h dollars for whole hours h from zero through eight. What total cost in dollars is G(4)?",
      answer: priceAt(4, 18, 7, { ...priceDomains.seats, upper: 8, unit: "hours" }),
      hints: ["Four is an allowed input. Substitute it for h.", "Multiply $7 by the four hours, then add the $18 fixed fee once."],
      distractors: [
        { value: 28, feedback: "28 is the hourly charge for four hours. Add the fixed fee to get the total." },
        { value: 25, feedback: "25 is the cost for one hour. Use four hours in the variable term." },
      ],
      explanation: "G(4) = 18 + 7 × 4 = 46 dollars.",
    },
    {
      id: "domain", kind: "choice", title: "Check the input before using the formula",
      prompt: "A contract quotes from zero to ten whole seats, inclusive. Which count belongs to the domain?",
      answer: "ten",
      options: [
        { id: "fractional", text: "6.5 seats", feedback: "6.5 is between zero and ten. The whole-seat rule also requires an integer." },
        { id: "ten", text: "10 seats" },
        { id: "above", text: "11 seats", feedback: "11 is a whole count above the contract’s maximum of ten." },
      ],
      hints: ["An allowed count must pass the whole-number rule and the two bounds.", "Inclusive means the ten-seat endpoint counts."],
      explanation: "Ten is a whole number at the included upper endpoint. The other choices fail either the whole-number rule or the upper bound.",
    },
    {
      id: "slope", kind: "number", unit: "number", unitSymbol: "USD/seat", unitAliases: ["dollars/seat"], tolerance: 1e-9,
      title: "Calculate the rate from two points",
      prompt: "A linear pricing graph passes through (2, 34) and (5, 55), with seats first and dollars second. What is its slope in dollars per seat?",
      answer: slopeBetween({ x: 2, y: 34 }, { x: 5, y: 55 }),
      hints: ["Find the output change and the input change between the two points.", "Divide 55 − 34 dollars by 5 − 2 seats."],
      distractors: [
        { value: 21, feedback: "$21 is the cost increase across three additional seats. Divide by three to find the cost increase per seat." },
        { value: 3, feedback: "Three is the change in seats. Divide the change in dollars by that change." },
      ],
      explanation: "The numerator is $21 and the denominator is three seats, so the slope is $7 per seat.",
    },
    {
      id: "function-rule", kind: "choice", title: "Apply the vertical-line test",
      prompt: "Each list contains all points of a small graph. Which list represents a function on its displayed inputs?",
      answer: "unique",
      options: [
        { id: "duplicate-left", text: "(1, 4), (1, 6), (3, 8)", feedback: "A vertical line at x = 1 hits y = 4 and y = 6. One input has two outputs." },
        { id: "duplicate-right", text: "(1, 4), (2, 4), (2, 8)", feedback: "The repeats at y = 4 are fine. The repeated x = 2 gives two different outputs." },
        { id: "unique", text: "(1, 4), (2, 4), (3, 8)" },
      ],
      hints: ["Compare the first coordinate in each pair.", "Two different x values can share a y value. Each individual x must have one y."],
      explanation: "Inputs 1, 2, and 3 each have exactly one output. Inputs 1 and 2 both mapping to 4 is allowed.",
    },
    {
      id: "range", kind: "choice", title: "Find the output range with an open endpoint",
      prompt: "A pilot charges C(x) = 20 + 5x dollars for any real number of hours x with 0 < x ≤ 8. What is the range of total costs?",
      answer: "costs",
      options: [
        { id: "domain", text: "(0, 8] dollars", feedback: "Those bounds describe hours. Evaluate the cost formula at the input boundaries to find output bounds." },
        { id: "closed", text: "[20, 60] dollars", feedback: "$20 would require zero hours. The pilot excludes zero, so the lower cost endpoint is open." },
        { id: "costs", text: "(20, 60] dollars" },
      ],
      hints: ["Use the formula at the input boundaries 0 and 8.", "The rule increases with x. Since zero hours is excluded, its output is excluded too."],
      explanation: "The cost approaches $20 as positive hours approach zero and reaches $60 at eight hours. Every value above $20 through $60 is possible.",
    },
  ],
  checklist: [
    { id: "axes", text: "I can read a plotted point using the input and output units on its axes." },
    { id: "function", text: "I can explain why one input having two different outputs breaks the function rule." },
    { id: "slope", text: "I can read a fixed fee when zero is allowed and compute a rate from two graph points." },
    { id: "domain", text: "I can check whether an input is allowed and find which outputs a model reaches." },
  ],
  formulas: [
    { id: "function-graph", title: "Graph of a function", tex: tex`\{(x,f(x)):x\in D\}`, plain: "A graph contains the points (x, f(x)) for the allowed inputs x in D.", meaning: "A function supplies exactly one output per allowed input. Use the axis units to interpret each coordinate.", keywords: "function input output domain set vertical line graph ordered pair" },
    { id: "graph-intercept", title: "Fixed fee and vertical intercept", tex: tex`\begin{gathered}C(x)=F+rx\\C(0)=F\quad(0\in D)\end{gathered}`, plain: "Cost = fixed fee + rate × input. The intercept is the fixed fee when zero is in the domain.", meaning: "A fixed fee changes every output by the same amount. The intercept is a plotted point only when zero is allowed.", keywords: "pricing cost base fee vertical intercept line" },
    { id: "slope-rate", title: "Slope from two graph points", tex: tex`r=\frac{y_2-y_1}{x_2-x_1},\quad x_1\ne x_2`, plain: "Slope is change in output divided by change in input between distinct inputs.", meaning: "For a linear pricing rule, dollars divided by seats gives the per-seat charge.", keywords: "rate rise run difference x axis slope linear" },
    { id: "output-range", title: "Range of a function", tex: tex`\operatorname{range}(f)=\{f(x):x\in D\}`, plain: "The range is the set of outputs f(x) reached by inputs in D.", meaning: "For a positive linear rate, track which endpoints the input domain includes. A whole-number input domain gives separate outputs.", keywords: "output range set discrete continuous open endpoint allowed" },
  ],
};
