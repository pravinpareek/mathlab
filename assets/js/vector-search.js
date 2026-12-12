import { cosineSimilarity, dotProduct } from "./vector-alignment.js";
import { vectorDistance, vectorNorm } from "./vector-distances.js";
import { checkVector } from "./vector-coordinates.js";

export function unitVector(vector) {
  const length = vectorNorm(vector);
  return length > 0 ? vector.map(value => value / length) : null;
}

const scores = { dot: dotProduct, cosine: cosineSimilarity, distance: vectorDistance };

export function rankVectors(query, documents, metric = "cosine") {
  checkVector(query);
  if (!Object.hasOwn(scores, metric)) throw new RangeError("Choose dot, cosine, or distance.");
  const scoreFor = scores[metric];
  const ranked = documents.map(document => ({ ...document, score: scoreFor(query, document.vector) }));
  return ranked.sort((a, b) => {
    if (a.score === null) return b.score === null ? 0 : 1;
    if (b.score === null) return -1;
    return metric === "distance" ? a.score - b.score : b.score - a.score;
  });
}
