import { growthFactor } from "./exponential.js";

function checkPeriods(periods) {
  if (!Number.isSafeInteger(periods) || periods <= 0) {
    throw new RangeError("Use a positive whole number of periods.");
  }
}

function logFactor(rate) {
  growthFactor(rate);
  return Math.log1p(rate);
}

export function effectiveAnnualRate(nominalRate, postingsPerYear) {
  checkPeriods(postingsPerYear);
  return Math.expm1(postingsPerYear * logFactor(nominalRate / postingsPerYear));
}

export function equivalentPeriodRate(effectiveRate, periods) {
  checkPeriods(periods);
  return Math.expm1(logFactor(effectiveRate) / periods);
}

function sumLogFactors(rates) {
  return rates.reduce((total, rate) => total + logFactor(rate), 0);
}

export function combinedRate(rates) {
  return Math.expm1(sumLogFactors(rates));
}

export function equivalentConstantRate(rates) {
  checkPeriods(rates.length);
  return Math.expm1(sumLogFactors(rates) / rates.length);
}
