export function sigmoid(logit) {
  if (logit >= 0) return 1 / (1 + Math.exp(-logit));
  const exponential = Math.exp(logit);
  return exponential / (1 + exponential);
}

export function binaryLogLoss(logit, label) {
  const signed = label === 1 ? -logit : logit;
  return Math.max(0, signed) + Math.log1p(Math.exp(-Math.abs(signed)));
}

export function binaryLogitGradient(logit, label) {
  return label === 1 ? -sigmoid(-logit) : sigmoid(logit);
}
