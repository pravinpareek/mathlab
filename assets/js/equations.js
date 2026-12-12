export function compareCost(rate, fixed, quantity, target) {
  const total = rate * quantity + fixed;
  return { total, difference: total - target };
}

export function solveLinear(rate, fixed, target) {
  if (![rate, fixed, target].every(Number.isFinite)) {
    throw new RangeError("Use finite values for the linear equation.");
  }
  if (rate === 0) return { kind: fixed === target ? "all" : "none" };
  return { kind: "one", value: (target - fixed) / rate };
}

// The practice model holds a linear expression on the left and a constant on the right.
export function applyEquationStep(equation, action, amount, bothSides = true) {
  if (!Number.isFinite(amount)) throw new RangeError("Use a finite amount for the transformation.");
  const { rate, fixed, target } = equation;
  if (action === "subtract") {
    return { rate, fixed: fixed - amount, target: bothSides ? target - amount : target };
  }
  if (action === "divide" && amount !== 0) {
    return { rate: rate / amount, fixed: fixed / amount, target: bothSides ? target / amount : target };
  }
  throw new RangeError("Choose subtraction or division by a nonzero amount.");
}
