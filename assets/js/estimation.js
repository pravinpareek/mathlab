export function multiplyBounds(...ranges) {
  let lower = 1;
  let upper = 1;
  for (const [min, max] of ranges) {
    if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || min > max) {
      throw new RangeError("Bounds must be finite, nonnegative and ordered.");
    }
    lower *= min;
    upper *= max;
  }
  return { lower, upper };
}

export function batchTimeBounds(items, workers, milliseconds, setupSeconds) {
  if (!Number.isSafeInteger(items) || items < 0 || !Number.isSafeInteger(workers) || workers < 1 ||
      !Number.isFinite(setupSeconds) || setupSeconds < 0) {
    throw new RangeError("Use whole counts, at least one worker, and nonnegative setup time.");
  }

  const mostItemsPerWorker = Math.ceil(items / workers);
  const { lower, upper } = multiplyBounds([mostItemsPerWorker, mostItemsPerWorker], milliseconds);
  return { lower: setupSeconds + lower / 1000, upper: setupSeconds + upper / 1000 };
}

export function capacityCheck(items, rate, deadline, setupSeconds) {
  if (!Number.isSafeInteger(items) || items < 0 || !Number.isFinite(rate) || rate <= 0 ||
      !Number.isFinite(deadline) || !Number.isFinite(setupSeconds) || setupSeconds < 0 || deadline <= setupSeconds) {
    throw new RangeError("Use a positive rate and a deadline that leaves time after setup.");
  }

  const processingSeconds = deadline - setupSeconds;
  return {
    capacity: rate * processingSeconds,
    finishTime: setupSeconds + items / rate,
    requiredRate: items / processingSeconds,
  };
}
