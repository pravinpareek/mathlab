export function decimalExpansion(numerator, denominator, places) {
  if (!Number.isSafeInteger(numerator) || numerator < 0 ||
      !Number.isSafeInteger(denominator) || denominator <= 0 ||
      !Number.isSafeInteger(places) || places < 0) {
    throw new RangeError("Use a nonnegative integer numerator and digit count, and a positive integer denominator.");
  }

  const divisor = BigInt(denominator);
  const value = BigInt(numerator);
  const whole = String(value / divisor);
  let remainder = value % divisor;
  const seen = new Map([[remainder, 0]]);
  const steps = [];
  let repeat = null;

  while (remainder !== 0n && steps.length < places) {
    const shifted = 10n * remainder;
    remainder = shifted % divisor;
    steps.push({ digit: Number(shifted / divisor), remainder: Number(remainder) });
    if (remainder === 0n || repeat) continue;
    if (seen.has(remainder)) {
      const start = seen.get(remainder);
      repeat = { start, length: steps.length - start };
    } else {
      seen.set(remainder, steps.length);
    }
  }

  return { whole, steps, repeat, terminated: remainder === 0n };
}

function parseDecimal(value) {
  const match = typeof value === "string" && /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(value);
  if (!match) throw new RangeError("Use a decimal string, such as 1.005.");
  const [, sign, whole, fraction = ""] = match;
  return { units: BigInt(sign + whole + fraction), places: fraction.length };
}

const powerOfTen = exponent => 10n ** BigInt(exponent);

function atScale(units, places) {
  const sign = units < 0n ? "-" : "";
  const digits = (units < 0n ? -units : units).toString().padStart(places + 1, "0");
  return places === 0 ? sign + digits : sign + digits.slice(0, -places) + "." + digits.slice(-places);
}

function roundUnits(units, fromPlaces, toPlaces) {
  if (!Number.isSafeInteger(toPlaces) || toPlaces < 0) {
    throw new RangeError("Use a nonnegative whole number of decimal places.");
  }
  if (toPlaces >= fromPlaces) return units * powerOfTen(toPlaces - fromPlaces);

  const sign = units < 0n ? -1n : 1n;
  const magnitude = units * sign;
  const divisor = powerOfTen(fromPlaces - toPlaces);
  const increment = 2n * (magnitude % divisor) >= divisor ? 1n : 0n;
  return sign * (magnitude / divisor + increment);
}

export function roundDecimal(value, places) {
  const decimal = parseDecimal(value);
  return atScale(roundUnits(decimal.units, decimal.places, places), places);
}

export function compareRounding(value, count, places) {
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new RangeError("Use a nonnegative whole number of entries.");
  }

  const decimal = parseDecimal(value);
  const entries = BigInt(count);
  const exact = decimal.units * entries;
  const roundedEach = roundUnits(decimal.units, decimal.places, places);
  const early = roundedEach * entries;
  const late = roundUnits(exact, decimal.places, places);
  const commonPlaces = Math.max(decimal.places, places);
  const exactAtCommonScale = exact * powerOfTen(commonPlaces - decimal.places);
  const roundedToCommonScale = powerOfTen(commonPlaces - places);

  return {
    exact: atScale(exact, decimal.places),
    roundedEach: atScale(roundedEach, places),
    earlyTotal: atScale(early, places),
    lateTotal: atScale(late, places),
    earlyError: atScale(early * roundedToCommonScale - exactAtCommonScale, commonPlaces),
    lateError: atScale(late * roundedToCommonScale - exactAtCommonScale, commonPlaces),
    difference: atScale(early - late, places),
  };
}
