import { solveLinear } from "../equations.js";
import { affineValue } from "../functions.js";
import { exampleTier, graduatedPrice, volumePrice } from "../piecewise.js";

const tex = String.raw;

export const lesson = {
  id: "w02-l05",
  summary: "Model a constant rate, build a rule that changes at a breakpoint, and check which rule applies when comparing prices.",
  opening: "One plan charges $15 plus $4 per unit. Another charges $25 plus $5 for each of the first 10 units and $2 for every unit beyond 10. Which is cheaper at 10 units? At 20? At 21?",
  objectives: [
    "Read a fixed fee and per-unit rate from a straight-line pricing model.",
    "Build a piecewise price rule and explain whether its cost bends or jumps at a breakpoint.",
    "Compare plans by solving within the relevant branch and checking its allowed inputs.",
  ],
  sections: [
    { id: "intuition", title: "Follow the changing rate", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A straight line adds the same amount each step", text: "The flat plan starts at $15. Moving one unit right on its graph adds $4, whether usage is two units or twenty. This lesson uses linear model to mean a straight-line rule with a fixed term and constant rate, also called an affine rule." },
    { title: "At a breakpoint, read the billing rule carefully", text: "Under graduated pricing, the first ten units keep their $5 rate after usage crosses ten. Only later units cost $2 each, so the graph bends without a jump. An all-units discount can apply $2 to the entire quantity just past ten. That change in policy can make the total jump down." },
    { title: "The cheapest plan can change with usage", text: "One plan can start cheaper and increase faster. Find where the graphs cross, then check prices on both sides. The crossing and a rate breakpoint answer different questions. One compares plans, while the other identifies where one plan changes its own rule." },
  ],
  labs: ["tier-plan-comparison", "tier-breakpoint"],
  derivations: [
    {
      title: "Separate the fixed fee from the rate",
      steps: [
        { text: "For a fixed fee F and a constant price m per unit, the total is F plus m times the usage x. To measure the change from x to x + d, subtract the two totals. The fixed terms and the original usage charge cancel, leaving m times d.", math: tex`\begin{gathered}L(x)=F+mx\\L(x+d)-L(x)\\=(F+mx+md)-(F+mx)\\=md\end{gathered}`, plain: "Subtracting the original total F + mx from F + mx + md leaves md, the rate times the added usage." },
        { text: "In the flat plan, 10 units cost $55. The average cost is $5.50 per unit because the total includes the fixed fee. The marginal price describes the cost of one more unit in the same segment, which is $4.", math: tex`\begin{gathered}L(10)=15+4(10)=55\\55/10=5.50\\L(11)-L(10)=4\end{gathered}`, plain: "Ten units cost $55. The average is $5.50 per unit and the eleventh unit adds $4." },
      ],
    },
    {
      title: "Carry the first tier into the next",
      steps: [
        { text: "Let k be the breakpoint. The first tier bills at most k units. The second tier bills the excess above k, or zero if usage is below it. Both branches meet at the cost already accumulated at k.", math: tex`\begin{gathered}u_1=\min(x,k)\\u_2=\max(x-k,0)\\C(x)=F+m_1u_1+m_2u_2\end{gathered}`, plain: "Bill the smaller of usage and the breakpoint at the first rate. Bill only the excess at the second rate." },
        { text: "For the graduated plan at ten units, the first tier costs $50 and the fee is $25. Above ten, start from $75 and add $2 per extra unit. Applying the second expression at the boundary also gives $75, so the two segments meet.", math: tex`\begin{gathered}\text{For }0\le x\le10\\C(x)=25+5x\\[.45em]\text{For }x>10\\C(x)=75+2(x-10)\end{gathered}`, plain: "Up to ten units, the total is 25 + 5x. Above ten, it is 75 + 2 times the usage beyond ten." },
      ],
    },
    {
      title: "Check the boundary and solve in the right branch",
      steps: [
        { text: "For the all-units policy, the higher price applies through ten units. For usage above ten, the lower rate applies to all units. The graph has a filled point at (10, 75) and a hollow point at (10, 45). At eleven units the all-units total is $47.", math: tex`\begin{gathered}V(x)=25+5x\quad(0\le x\le10)\\V(x)=25+2x\quad(x>10)\end{gathered}`, plain: "For all-units pricing, use 25 + 5x through ten units and 25 + 2x only above ten." },
        { text: "To compare the flat and graduated plans, solve for equal totals in each branch. The first branch would yield x = −10, which is outside its usage range. The second branch gives x = 20, which is allowed. At that point both charges are $95. Beyond it, the graduated total rises more slowly.", math: tex`\begin{aligned}15+4x&=75+2(x-10)\\2x&=40\\x&=20\end{aligned}`, plain: "In the branch above ten, solve 15 + 4x = 75 + 2(x − 10). The result is x = 20." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Model where inference capacity levels off",
      scenario: "Each of the first four model replicas adds 50 requests per minute. After four replicas, a shared component caps total throughput at 200 requests per minute.",
      steps: ["For up to four replicas, multiply the replica count by 50. Three replicas give 150 requests per minute.", "At the breakpoint of four replicas, the model gives 200. Above four it stays at 200.", "The slope changes from 50 to 0 at the breakpoint. The modeled capacity has no jump there."],
    },
    {
      domain: "Technology", title: "Read a graduated storage charge",
      scenario: "A storage plan charges $10 fixed, $0.40 per GB for the first 50 GB, and $0.20 for each GB beyond 50.",
      steps: ["At 50 GB, the charge is $10 + 50 × $0.40 = $30.", "At 80 GB, the first 50 GB still use $0.40. Apply $0.20 to the extra 30 GB.", "The total is $30 + 30 × $0.20 = $36. The average cost across all 80 GB is $0.45 per GB."],
    },
    {
      domain: "Business", title: "Explain a free-shipping jump",
      scenario: "Shipping costs $8 for orders below $50 and is free for orders of $50 or more. Plot the amount paid against the subtotal.",
      steps: ["For a $49 order, the buyer pays $49 + $8 = $57. At exactly $50, the buyer pays $50.", "The two formulas have slope 1. The fixed shipping charge disappears at the threshold, so the graph jumps down by $8.", "At x = 50, the actual total is $50. The point (50, 58) belongs to the extension of the first formula and is shown hollow."],
    },
    {
      domain: "Finance", title: "Keep past sales at their original commission rate",
      scenario: "An illustrative commission pays $2 per sale for the first 20 sales and $5 per sale after the twentieth.",
      steps: ["At 20 sales the commission is $40.", "At 24 sales, only four sales use the higher rate. The total is $40 + 4 × $5 = $60.", "The slope increases at sale 20. The first 20 sales keep their $2 rate under this graduated rule."],
    },
  ],
  python: {
    file: "assets/python/linear_piecewise.py",
    description: "Run this file with Python 3. It compares the flat and graduated plans at the breakpoint and at their crossover. It also shows the difference between graduated and all-units pricing just beyond the breakpoint.",
    output: "10 units: flat $55.00 | graduated $75.00\n20 units: flat $95.00 | graduated $95.00\n11 units: graduated $77.00 | all-units $47.00",
    task: "Move the threshold from 10 to 12. Replace the script’s comparison quantities 10 and 20 with 12 and 23. Predict the two plans’ prices at 23.",
    taskAnswer: "At 23 units the flat plan costs 15 + 4 × 23 = $107. The graduated plan costs 25 + 5 × 12 + 2 × 11 = $107. The crossover moves to 23 units.",
  },
  exercises: [
    {
      id: "constant-rate", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Find the change in a linear total",
      prompt: "A plan costs 18 + 3x dollars. How much does the total rise when usage increases from four to seven units?",
      answer: affineValue(18, 3, 7) - affineValue(18, 3, 4),
      hints: ["Find the change in usage. The fixed fee is the same at both quantities.", "Multiply the three additional units by $3 per unit."],
      distractors: [
        { value: 39, feedback: "$39 is the total at seven units. Subtract the total at four units to find the change." },
        { value: 3, feedback: "$3 is the change for one additional unit. Usage increases by three units here." },
      ],
      explanation: "The fixed fee cancels. Three extra units at $3 per unit add $9.",
    },
    {
      id: "graduated-total", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Bill only the excess at the next rate",
      prompt: "A graduated plan charges $25 fixed, $5 per unit through 10 units, and $2 per additional unit. What is the total at 14 units?",
      answer: graduatedPrice(14, exampleTier),
      hints: ["Count the first-tier units and the excess separately.", "There are 10 units at $5 and four at $2, plus the fixed fee."],
      distractors: [
        { value: 53, feedback: "That applies $2 to all 14 units. The first ten keep their $5 rate." },
        { value: 58, feedback: "$58 is the total variable charge. Add the $25 fixed fee." },
      ],
      explanation: "25 + 5 × 10 + 2 × 4 = 83 dollars.",
    },
    {
      id: "cross-boundary", kind: "choice", title: "Measure a change across two tiers",
      prompt: "The graduated plan charges $5 per unit through 10 and $2 per unit beyond 10. The fixed fee stays the same. How much more does 11 units cost than 9 units?",
      answer: "seven",
      options: [
        { id: "four", text: "$4", feedback: "The move from nine to ten still uses the $5 rate. Only the move from ten to eleven uses $2." },
        { id: "seven", text: "$7" },
        { id: "ten", text: "$10", feedback: "The move from ten to eleven uses the second-tier rate of $2." },
      ],
      hints: ["Split the change into nine to ten and ten to eleven.", "Add the marginal prices on the two sides of the breakpoint."],
      explanation: "The tenth unit costs $5 and the eleventh costs $2, so the difference is $7.",
    },
    {
      id: "crossover", kind: "number", unit: "number", unitSymbol: "units", unitAliases: ["unit"], tolerance: 1e-9,
      title: "Find the crossover and check the branch",
      prompt: "The flat plan costs 15 + 4x. Above 10 units the graduated plan costs 75 + 2(x − 10). At what usage above 10 do the two totals match?",
      answer: solveLinear(4 - 2, 15, 75 - 2 * 10).value,
      hints: ["Set the two cost expressions equal.", "Collect the x terms and solve 2x = 40. Check that your answer is above ten."],
      distractors: [
        { value: 10, feedback: "Ten is where the graduated rate changes. The totals there are $55 and $75." },
        { value: 15, feedback: "This would match a graduated price frozen at $75. Above ten the graduated total continues to rise." },
        { value: -10, feedback: "This comes from using the first-tier expression. It is outside the requested upper branch and outside nonnegative usage." },
      ],
      explanation: "15 + 4x = 75 + 2(x − 10) gives 2x = 40, so x = 20 units. This lies in the upper branch and both plans cost $95.",
    },
    {
      id: "all-units", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Apply the all-units price rule",
      prompt: "The fee is $25. The unit rate is $5 if total usage is at most 10, and $2 for every unit if total usage is above 10. What is the total at 11 units?",
      answer: volumePrice(11, exampleTier),
      hints: ["Use total usage to choose one rate.", "Eleven is above ten. Apply $2 to all eleven units and add the fee."],
      distractors: [
        { value: 77, feedback: "This keeps the first ten units at $5. The stated all-units rule reprices the entire quantity." },
        { value: 45, feedback: "$45 is what the lower-rate expression gives at ten units. Use the requested eleven units." },
      ],
      explanation: "Eleven units use the $2 rate for every unit, so the total is 25 + 2 × 11 = $47.",
    },
    {
      id: "graph-boundary", kind: "choice", title: "Mark the breakpoint that actually counts",
      prompt: "Shipping costs $8 below a $50 subtotal and is free at $50 or above. Which description of the total-payment graph at x = 50 is correct?",
      answer: "filled-fifty",
      options: [
        { id: "filled-fifty", text: "A filled point at (50, 50) and a hollow point at (50, 58)." },
        { id: "filled-fifty-eight", text: "A filled point at (50, 58) and a hollow point at (50, 50).", feedback: "At exactly $50 the free-shipping rule applies. The branch extending to $58 excludes the boundary." },
        { id: "both-filled", text: "Filled points at both (50, 50) and (50, 58).", feedback: "A function gives one output per allowed input. Only the free-shipping formula includes $50." },
      ],
      hints: ["Check which formula includes a subtotal of exactly $50.", "A filled point denotes the actual output at the boundary."],
      explanation: "At $50, shipping is free and the total is $50. The earlier branch approaches $58 at this boundary, which it excludes.",
    },
  ],
  checklist: [
    { id: "linear", text: "I can explain the fixed fee and calculate the cost change from a per-unit rate." },
    { id: "tiers", text: "I can write a graduated model that carries the cost of the first tier into the next." },
    { id: "breakpoint", text: "I can identify which formula owns a breakpoint and tell whether the graph bends or jumps." },
    { id: "compare", text: "I can compare two plans and check that a crossover lies within the branch used to solve it." },
  ],
  formulas: [
    { id: "linear-increment", title: "Change in a linear model", tex: tex`\begin{gathered}L(x)=F+mx\\L(x+d)-L(x)=md\end{gathered}`, plain: "Cost changes by rate times the change in usage. The fixed fee cancels.", meaning: "The straight-line slope m is the output change per additional input unit.", keywords: "affine linear slope fixed fee marginal cost rate" },
    { id: "graduated-pricing", title: "Graduated price with two tiers", tex: tex`\begin{gathered}u_1=\min(x,k)\\u_2=\max(x-k,0)\\C(x)=F+m_1u_1+m_2u_2\end{gathered}`, plain: "First-tier usage is min(x, k). Second-tier usage is max(x − k, 0). Bill each at its own rate and add the fee.", meaning: "Usage already billed in the first tier keeps its rate when total usage exceeds k.", keywords: "piecewise tiered graduated rate breakpoint continuous carry over" },
    { id: "all-units-pricing", title: "All-units price after a breakpoint", tex: tex`\begin{gathered}V(x)=F+m_1x\quad(x\le k)\\V(x)=F+m_2x\quad(x>k)\end{gathered}`, plain: "Choose one rate from total usage and apply that rate to every unit.", meaning: "This rule includes equality at k in the first branch. The second formula can give a different boundary value and produce a jump.", keywords: "volume discount retroactive jump discontinuity open endpoint" },
    { id: "plan-crossover", title: "Crossover within a piecewise branch", tex: tex`\begin{gathered}L(x)=C(x)\\x\text{ in the chosen branch}\end{gathered}`, plain: "Solve for equal totals and keep only solutions inside the branch whose formula you used.", meaning: "A candidate outside the branch cannot verify a crossover there. Check the totals using the original piecewise rules.", keywords: "break even comparison crossover intersection valid branch" },
  ],
};
