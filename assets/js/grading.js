const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
const groupedDecimal = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d*)?$/;
const scientific = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*(?:e|[×x*]\s*10\s*\^)\s*([+-]?\d+)$/i;
const superscriptCharacters = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻";

function parseFraction(input) {
  const match = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(String(input).trim().replaceAll("−", "-"));
  if (!match) return null;
  const denominator = BigInt(match[2]);
  return denominator === 0n ? null : { numerator: BigInt(match[1]), denominator };
}

function parseScientific(input) {
  const value = String(input).trim().replaceAll("−", "-").replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)$/, (_, power) => {
    const digits = [...power].map(character => "0123456789+-"[superscriptCharacters.indexOf(character)]).join("");
    return `10^${digits}`;
  });
  const match = scientific.exec(value);
  if (!match) return null;
  const coefficient = Number(match[1]);
  const exponent = Number(match[2]);
  return Number.isFinite(coefficient) && Number.isSafeInteger(exponent) ? { coefficient, exponent } : null;
}

function parseAnswer(input, { unit, unitSymbol, unitAliases = [], unitPrefix }) {
  let value = String(input).trim().replace(/^−/, "-");
  if (unitSymbol) {
    const suffix = [unitSymbol, ...unitAliases].find(symbol => value.endsWith(symbol));
    if (suffix) value = value.slice(0, -suffix.length).trimEnd();
    else if (unitPrefix && value.startsWith(unitPrefix)) value = value.slice(unitPrefix.length).trimStart();
    if (groupedDecimal.test(value)) value = value.replaceAll(",", "");
  }
  if (unit === "ratio" && value.includes("/")) {
    const [numerator, denominator, ...extra] = value.split("/").map(part => part.trim());
    if (extra.length || !decimal.test(numerator) || !decimal.test(denominator) || Number(denominator) === 0) {
      return null;
    }
    const ratio = Number(numerator) / Number(denominator);
    return Number.isFinite(ratio) ? ratio : null;
  }
  const pattern = { percent: /\s*%$/, points: /\s*(?:pp|percentage points?)$/i }[unit];
  const magnitude = pattern ? value.replace(pattern, "") : value;
  return decimal.test(magnitude) && Number.isFinite(Number(magnitude)) ? Number(magnitude) : null;
}

export function gradeExercise(exercise, input) {
  if (exercise.kind === "choice") {
    if (!exercise.options.some(option => option.id === input)) return { status: "invalid" };
    return input === exercise.answer
      ? { status: "correct" }
      : { status: "incorrect", feedback: exercise.options.find(option => option.id === input).feedback };
  }

  const exactFraction = exercise.unit === "fraction";
  let answer;
  if (exactFraction) answer = parseFraction(input);
  else if (exercise.unit === "scientific") answer = parseScientific(input);
  else answer = parseAnswer(input, exercise);
  if (answer === null) return { status: "invalid" };

  if (exercise.unit === "scientific" && (Math.abs(answer.coefficient) < 1 || Math.abs(answer.coefficient) >= 10)) {
    return { status: "incorrect", feedback: "Normalize the coefficient so its magnitude is at least 1 and below 10. Adjust the exponent to preserve the value." };
  }

  function matches(value) {
    if (exercise.unit === "scientific") {
      return answer.exponent === value.exponent && Math.abs(answer.coefficient - value.coefficient) <= exercise.tolerance;
    }
    if (!exactFraction) return Math.abs(answer - value) <= exercise.tolerance;
    const target = parseFraction(value);
    return target !== null && answer.numerator * target.denominator === target.numerator * answer.denominator;
  }
  if (matches(exercise.answer)) return { status: "correct" };
  return {
    status: "incorrect",
    feedback: exercise.distractors?.find(item => matches(item.value))?.feedback,
  };
}
