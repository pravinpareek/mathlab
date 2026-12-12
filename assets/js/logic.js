export function implies(p, q) {
  return !p || q;
}

export function quantify(records, predicate) {
  const witnessIndex = records.findIndex(record => predicate(record));
  const counterexampleIndex = records.findIndex(record => !predicate(record));
  return {
    all: counterexampleIndex === -1,
    some: witnessIndex !== -1,
    witnessIndex,
    counterexampleIndex,
  };
}
