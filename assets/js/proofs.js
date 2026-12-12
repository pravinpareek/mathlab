import { gradeExercise } from "./grading.js";

export function isPrime(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  for (let divisor = 2; divisor <= n / divisor; divisor++) {
    if (n % divisor === 0) return false;
  }
  return true;
}

export const trialClaims = [
  {
    id: "odd-prime", label: "Odd implies prime",
    hypothesis: n => n % 2 !== 0,
    conclusion: isPrime,
    hypothesisText: "n is odd",
    conclusionText: "n is prime",
  },
  {
    id: "multiple-even", label: "Multiple of 4 implies even",
    hypothesis: n => n % 4 === 0,
    conclusion: n => n % 2 === 0,
    hypothesisText: "n is a multiple of 4",
    conclusionText: "n is even",
  },
  {
    id: "square-divisible", label: "4 divides n² implies 4 divides n",
    hypothesis: n => (n % 4) ** 2 % 4 === 0,
    conclusion: n => n % 4 === 0,
    hypothesisText: "n² is divisible by 4",
    conclusionText: "n is divisible by 4",
  },
];

export function classifyTrial(claim, n) {
  if (!claim.hypothesis(n)) return "outside";
  return claim.conclusion(n) ? "passes" : "counterexample";
}

export const evenSumSteps = [
  {
    label: "Represent the inputs", kind: "choice", answer: "separate",
    options: [
      { id: "same", text: "Write both as 2k.", feedback: "That assumes the two inputs are equal. Use separate integer factors for a and b." },
      { id: "separate", text: "Write a = 2k and b = 2m.", display: "a = 2k and b = 2m, with k and m integers" },
      { id: "odd", text: "Write both as twice an integer plus 1.", feedback: "Twice an integer plus 1 represents an odd number. Start from the assumption that both inputs are even." },
    ],
  },
  {
    label: "Rewrite the sum", kind: "choice", answer: "factor",
    options: [
      { id: "factor", text: "Factor to get 2(k + m).", display: "a + b = 2k + 2m = 2(k + m)" },
      { id: "multiply", text: "Rewrite the sum as 2km.", feedback: "The sum adds 2k and 2m. Factoring out 2 leaves a sum of the factors." },
      { id: "drop", text: "Rewrite the sum as k + m.", feedback: "Keep the factor of 2 outside the parentheses to preserve the original sum." },
    ],
  },
  {
    label: "Justify the conclusion", kind: "choice", answer: "integer",
    options: [
      { id: "example", text: "Conclude from a = 2 and b = 6.", feedback: "That pair illustrates one case. Explain why the argument works for arbitrary integer factors." },
      { id: "even-factor", text: "Claim k + m is always even.", feedback: "The factors may have different parity. The conclusion only requires their sum to be an integer." },
      { id: "integer", text: "Use that k + m is an integer.", display: "k + m is an integer, so a + b is even" },
    ],
  },
];

export function checkEvenSumProof(choices) {
  for (const [index, step] of evenSumSteps.entries()) {
    const result = gradeExercise(step, choices[index]);
    if (result.status !== "correct") {
      return { firstIssue: index, feedback: result.feedback ?? "Choose a step before checking." };
    }
  }
  return { firstIssue: -1, feedback: "The proof covers every pair of even integers." };
}
