import { compareCost, solveLinear } from "../equations.js";

const tex = String.raw;

export const lesson = {
  id: "w02-l01",
  summary: "Turn a pricing statement into an equation, isolate the unknown, and check that the solution fits the original problem.",
  opening: "A CI runner charges a $48 fixed fee plus $12 per hour. A receipt shows $144. How can you recover the hours and verify that they explain the receipt?",
  objectives: [
    "Define an unknown with its unit and translate a cost statement into an equation.",
    "Use reversible steps on both sides to solve a linear equation.",
    "Check solutions by substitution and decide whether they fit the allowed quantities.",
  ],
  sections: [
    { id: "intuition", title: "Read the symbols", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Give the unknown a name and a unit", text: "Let x be hours of runner use. The number 12 is a rate in dollars per hour. Multiplying by x gives dollars, so 12x can be added to the $48 fixed fee. The expression 48 + 12x describes a cost for any allowed value of x." },
    { title: "Read the equals sign as a claim", text: "The receipt says 48 + 12x equals 144 for the hours used. Try x = 5. The expression is 108, so five hours cannot explain the receipt. A solution is a value that makes both sides equal." },
    { title: "Change both sides and keep the same solution", text: "Imagine two equal totals. Subtract the same amount from both and they remain equal. Divide both by the same nonzero amount and they remain equal. Each move can be reversed, so the new equation has exactly the same solutions." },
  ],
  labs: ["equation-balance", "budget-substitution"],
  derivations: [
    {
      title: "Translate a cost statement into an equation",
      steps: [
        { text: "Let x be the quantity, F the fixed fee, p the price per unit, and B the target cost. The variable cost px and the fixed fee F both have the same currency unit. An exact target gives an equality.", math: tex`F+px=B`, plain: "Fixed fee + (price per unit × quantity) = target cost." },
        { text: "The model can take different values of x. The problem specifies which ones are allowed. A runner may bill fractional hours, while a count of licenses uses whole numbers.", math: tex`\begin{gathered}x\ge 0\quad\text{for usage}\\x\in\{0,1,2,\ldots\}\quad\text{for a count}\end{gathered}`, plain: "Usage can be any nonnegative amount when billing allows it. A count must be a nonnegative integer." },
      ],
    },
    {
      title: "Undo the operations in reversible steps",
      steps: [
        { text: "Subtract F from both sides. This isolates the variable cost. Dividing by a nonzero rate p then isolates the quantity. If p is zero, the cost is always F. Every allowed quantity works when B = F, and none works otherwise. Units agree because dollars divided by dollars per unit leaves units of quantity.", math: tex`\begin{aligned}F+px&=B\\px&=B-F\\x&=\frac{B-F}{p}\quad(p\ne 0)\end{aligned}`, plain: "Subtract F from both sides, then divide both sides by nonzero p to get x = (B − F)/p." },
        { text: "For the runner receipt, subtract $48 and divide the remaining $96 by $12 per hour. Verify the resulting eight hours in the original expression.", math: tex`\begin{aligned}48+12x&=144\\12x&=96\\x&=8\\48+12(8)&=144\end{aligned}`, plain: "48 + 12x = 144 gives 12x = 96, then x = 8. Substitution gives 48 + 12 × 8 = 144." },
      ],
    },
    {
      title: "Compare two expressions and check the result",
      steps: [
        { text: "To find where two costs match, set their expressions equal. Subtract the same variable term from both sides, then collect the fixed fees. The difference in per-unit prices becomes the coefficient of x.", math: tex`\begin{aligned}F_A+p_Ax&=F_B+p_Bx\\(p_A-p_B)x&=F_B-F_A\end{aligned}`, plain: "Equal plan costs give (price A − price B) × quantity = fixed fee B − fixed fee A." },
        { text: "If the per-unit prices are equal, the variable terms cancel. When the fixed fees match, every allowed quantity gives the same cost. When the fixed fees differ, the costs never match. Check the coefficient before dividing.", math: tex`\begin{gathered}0x=0\quad\text{every allowed }x\\0x=4\quad\text{no solution}\end{gathered}`, plain: "0 times x equals 0 for every allowed x. 0 times x cannot equal 4." },
        { text: "To check a candidate, evaluate the original left side minus the original right side. This difference is called the residual. A zero residual verifies the equality. Then check whether the candidate fits the unit and allowed values.", math: tex`r=F+px-B`, plain: "Residual = evaluated cost − target. The equality holds when the residual is zero." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Recover the number of summaries on a bill",
      scenario: "A hypothetical batch has a $15 setup charge and costs $0.05 for each summary. The total bill is $40.",
      steps: ["Let n be the number of summaries. Write 15 + 0.05n = 40.", "Subtract 15 to get 0.05n = 25. Divide by 0.05 to get n = 500.", "Check that 500 is a whole number and that 15 + 0.05 × 500 = 40."],
    },
    {
      domain: "Technology", title: "Verify the CI runner receipt",
      scenario: "A runner charges a $48 fixed fee plus $12 per hour, and the receipt shows $144. Assume the receipt contains exactly those charges.",
      steps: ["Let x be hours. The equation is 48 + 12x = 144.", "Subtract 48 to get 12x = 96. Divide by 12 to get x = 8 hours.", "Check the original model. Eight hours costs $96, which adds to $144 with the fixed fee."],
    },
    {
      domain: "Business", title: "Find where two service plans cost the same",
      scenario: "Plan A charges $20 plus $8 per unit. Plan B charges $44 plus $4 per unit. Both use the same unit quantity x.",
      steps: ["Set the costs equal. 20 + 8x = 44 + 4x.", "Subtract 4x from both sides, then subtract 20 to get 4x = 24. Divide by 4 to get x = 6.", "Check both costs at six units. Plan A and Plan B each cost $68."],
    },
    {
      domain: "Finance", title: "Check a whole-number purchasing constraint",
      scenario: "An order has a $12 fixed charge and costs $5 per item. A team wants to spend exactly $44 with the same pricing for every item.",
      steps: ["Solve 12 + 5x = 44 over the real numbers to get x = 6.4.", "The quantity must be a whole number. Six items cost $42 and seven cost $47.", "Every additional item increases the cost by $5. Therefore no valid item count costs exactly $44."],
    },
  ],
  python: {
    file: "assets/python/symbols_equations.py",
    description: "Run this file with Python 3. Fraction keeps the arithmetic exact. The script solves the runner equation and checks where two plans have the same cost.",
    output: "CI runner hours: 8\nSubstitution cost: $144\nPlans match at 6 units\nCost of each plan: $68",
    task: "Change the runner’s target from $144 to $150. Predict the hours and check the result with the original pricing rule.",
    taskAnswer: "150 − 48 = 102. Dividing by 12 gives 8.5 hours, printed as 17/2. Substitution gives $150. This result assumes the plan allows fractional hours.",
  },
  exercises: [
    {
      id: "translate", kind: "choice", title: "Translate a fixed fee and a unit price",
      prompt: "A license order has an $18 setup charge and costs $7 per seat. The bill is $74. Which equation uses x for the number of seats?",
      answer: "correct-model",
      options: [
        { id: "wrong-rate", text: "7 + 18x = 74", feedback: "The $7 charge is per seat, so it multiplies x. The $18 fee is paid once." },
        { id: "correct-model", text: "18 + 7x = 74" },
        { id: "all-variable", text: "(18 + 7)x = 74", feedback: "The setup fee is paid once. Multiplying it by x charges it for every seat." },
      ],
      hints: ["Identify which charge is paid once and which charge is repeated.", "Each seat adds $7, so the variable part is 7x."],
      explanation: "The fixed part is $18 and the variable part is $7 times x seats. Set their sum equal to $74.",
    },
    {
      id: "isolate", kind: "number", unit: "number", unitSymbol: "seats", unitAliases: ["seat"], tolerance: 1e-9,
      title: "Isolate the seat count",
      prompt: "Solve 18 + 7x = 74 for x. Give the number of seats.",
      answer: solveLinear(7, 18, 74).value,
      hints: ["Subtract the same amount from both sides to remove the fixed fee.", "After subtracting 18, divide both sides of 7x = 56 by 7."],
      distractors: [
        { value: 56, feedback: "56 is the variable charge in dollars. Divide it by the price of each seat." },
        { value: 7, feedback: "7 is the price per seat. Divide the variable charge by that price to get the seat count." },
      ],
      explanation: "74 − 18 = 56, and 56 ÷ 7 = 8 seats. Check that 18 + 7 × 8 = 74.",
    },
    {
      id: "two-plans", kind: "number", unit: "number", unitSymbol: "units", unitAliases: ["unit"], tolerance: 1e-9,
      title: "Match two plan prices",
      prompt: "Plan A costs 18 + 9x dollars and Plan B costs 38 + 5x dollars. At how many units do they have the same cost?",
      answer: solveLinear(9 - 5, 18, 38).value,
      hints: ["Set the two expressions equal. Subtract 5x from both sides.", "Subtract 18 to get 4x = 20, then divide by 4."],
      distractors: [
        { value: 20, feedback: "20 is the difference in the fixed fees. Divide by the $4 difference per unit." },
        { value: 4, feedback: "4 is the difference in price per unit. Use it to divide the $20 fixed-fee difference." },
      ],
      explanation: "18 + 9x = 38 + 5x gives 4x = 20 and x = 5 units. Both plans cost $63 at that quantity.",
    },
    {
      id: "residual", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Check a candidate by substitution",
      prompt: "The cost model is 24 + 9x dollars with a target of $87. If x = 5, what is the signed difference, cost minus target, in dollars?",
      answer: compareCost(9, 24, 5, 87).difference,
      hints: ["Evaluate the original cost expression at x = 5.", "Subtract 87 from the result. A cost below target gives a negative difference."],
      distractors: [
        { value: 69, feedback: "69 is the evaluated cost. The requested difference is that amount minus the target." },
        { value: 18, feedback: "18 is the size of the gap. Since the cost is below the target, use a negative sign." },
      ],
      explanation: "24 + 9 × 5 = 69. The signed difference is 69 − 87 = −18 dollars, so five units come in $18 below the target.",
    },
    {
      id: "whole-number", kind: "choice", title: "Check the allowed quantities",
      prompt: "A team pays $25 plus $8 per item and wants to spend exactly $60. Only whole items can be bought. What does the equation tell you?",
      answer: "no-count",
      options: [
        { id: "round-down", text: "Buy four items to reach exactly $60.", feedback: "Four items cost 25 + 8 × 4 = $57. That fits under the target but does not match it exactly." },
        { id: "no-count", text: "No whole-number item count reaches exactly $60." },
        { id: "fractional", text: "Buy 4.375 items to reach exactly $60.", feedback: "4.375 solves the equality over the real numbers. The purchasing rules allow whole items only." },
      ],
      hints: ["Subtract 25 and divide by 8 to solve the equation before applying the count restriction.", "Check the cost of the whole numbers on either side of 4.375."],
      explanation: "The equation gives x = 35/8 = 4.375. Four items cost $57 and five cost $65. The cost increases with every item, so no whole count gives $60.",
    },
    {
      id: "same-rate", kind: "choice", title: "Handle a zero coefficient after simplifying",
      prompt: "One plan costs 10 + 5x dollars and another costs 14 + 5x dollars. For which quantities do they cost the same?",
      answer: "never",
      options: [
        { id: "all", text: "Every quantity", feedback: "The variable parts are equal for every x. The fixed fees still differ by $4." },
        { id: "four", text: "Exactly four units", feedback: "Four is the difference in fixed fees. The cost difference remains $4 at any quantity." },
        { id: "never", text: "No quantity" },
      ],
      hints: ["Subtract 5x from both sides of 10 + 5x = 14 + 5x.", "Check whether the resulting statement about the constants can ever be true."],
      explanation: "The variable terms cancel and leave 10 = 14. This is false for every x, so the two plans never cost the same.",
    },
  ],
  checklist: [
    { id: "translate", text: "I can name a variable with its unit and write an equation from a cost statement." },
    { id: "balance", text: "I can solve an equation by applying reversible steps to both sides." },
    { id: "check", text: "I can substitute a candidate back into the original equation." },
    { id: "domain", text: "I can check permitted values and recognize when an equation has no solution or every allowed value is a solution." },
  ],
  formulas: [
    { id: "fixed-plus-variable", title: "Fixed fee plus a variable charge", tex: tex`C=F+px`, plain: "Cost = fixed fee + (price per unit × quantity).", meaning: "Use a common currency unit for both terms. Setting cost C to a target gives an equation for x.", keywords: "variable coefficient constant pricing cost receipt translate" },
    { id: "linear-isolation", title: "Solution of a linear cost equation", tex: tex`\begin{gathered}F+px=B\\ x=(B-F)/p,\quad p\ne 0\end{gathered}`, plain: "If F + px = B and p is nonzero, x = (B − F) ÷ p.", meaning: "Subtract the fixed part, divide by the unit rate, and check the resulting quantity in the original model.", keywords: "solve isolate inverse operation linear equation balance" },
    { id: "equal-plans", title: "Quantity at equal plan costs", tex: tex`(p_A-p_B)x=F_B-F_A`, plain: "(Unit price A − unit price B) × quantity = fixed fee B − fixed fee A.", meaning: "A nonzero rate difference yields one algebraic solution. If the rate difference is zero, compare the fixed fees.", keywords: "cost comparison break even two sides equal plans no solution" },
    { id: "substitution-residual", title: "Residual of a candidate", tex: tex`r=F+px-B`, plain: "Residual = evaluated cost − target cost.", meaning: "A zero residual verifies the equality. The sign tells whether the candidate is above or below the target.", keywords: "check candidate verification substitution equality signed difference" },
  ],
};
