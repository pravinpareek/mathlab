import { routingCases } from "./routing-decision.js";

export function wilsonBounds(errors, total, z = 1.96) {
  if (![errors, total].every(Number.isSafeInteger) || errors < 0 || total < errors || !Number.isFinite(z) || z <= 0) {
    throw new RangeError("Expected valid binomial counts and a positive normal quantile");
  }
  if (total === 0) return null;
  const fraction = errors / total;
  const a = z ** 2 / total;
  const center = (fraction + a / 2) / (1 + a);
  const radius = z * Math.sqrt(fraction * (1 - fraction) / total + a / (4 * total)) / (1 + a);
  return { lower: errors === 0 ? 0 : Math.max(0, center - radius),
    upper: errors === total ? 1 : Math.min(1, center + radius) };
}

export function selectiveRouting(records, halfWidthPercent, shiftComplex = false) {
  if (!Number.isInteger(halfWidthPercent) || halfWidthPercent < 0 || halfWidthPercent > 50) {
    throw new RangeError("Expected a band half-width from zero to 50 percentage points");
  }
  const lower = (50 - halfWidthPercent) / 100;
  const upper = (50 + halfWidthPercent) / 100;
  const tally = cases => {
    let automated = 0;
    let errors = 0;
    for (const row of cases) {
      const score = shiftComplex && row.group === "complex" ? (row.score + 0.5) / 2 : row.score;
      if (score < lower || score >= upper) {
        automated++;
        errors += Number(Number(score >= upper) !== row.label);
      }
    }
    return {
      count: cases.length, automated, errors, review: cases.length - automated,
      coverage: cases.length ? automated / cases.length : null,
      risk: automated ? errors / automated : null,
      interval: wilsonBounds(errors, automated),
    };
  };
  return { lower, upper, overall: tally(records),
    routine: tally(records.filter(row => row.group === "routine")),
    complex: tally(records.filter(row => row.group === "complex")) };
}

export function projectSelectiveMix(complexShare, shiftComplex, volume = 120) {
  if (!Number.isFinite(complexShare) || complexShare < 0 || complexShare > 1 || !Number.isFinite(volume) || volume <= 0) {
    throw new RangeError("Expected a valid case mix and positive volume");
  }
  const { routine, complex } = selectiveRouting(routingCases, 20, shiftComplex);
  const mix = statistic => (1 - complexShare) * statistic(routine) + complexShare * statistic(complex);
  const coverage = mix(group => group.coverage);
  const errorShare = mix(group => group.errors / group.count);
  return { coverage, risk: coverage > 0 ? errorShare / coverage : null, reviews: volume * (1 - coverage) };
}
