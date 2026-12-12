import { rankVectors } from "./vector-search.js";

const documents = [
  { id: "account", title: "Close your account", text: "Delete your profile from Account Settings.", terms: "close account delete profile", scope: "account", vector: [0, 0, 1] },
  { id: "annual", title: "Cancel an annual plan", text: "Turn off automatic renewal for an annual plan.", terms: "cancel annual plan billing renewal", scope: "annual", vector: [1, 0, 0] },
  { id: "monthly", title: "Stop monthly renewal", text: "Open Monthly Plan and select Turn Off Renewal.", terms: "stop monthly renewal cancel plan", scope: "monthly", vector: [1, 0, 0] },
  { id: "refund", title: "Request a refund", text: "Use the refund form and include the original payment ID.", terms: "request refund payment charge", scope: "refund", vector: [0, 1, 0] },
  { id: "receipt", title: "Download a billing receipt", text: "Download a receipt from the invoice history.", terms: "download billing receipt invoice", scope: "receipt", vector: [0, 1, 0] },
  { id: "timing", title: "Monthly renewal timing", text: "Turn off renewal before the next monthly billing date.", terms: "monthly renewal timing billing cutoff", scope: "monthly", vector: [1, 0, 0] },
];

export const reviewQueries = [
  { id: "monthly", text: "Stop monthly renewal", scope: "monthly", vector: [1, 0, 0], relevant: ["monthly", "timing"], note: "Annual and monthly renewal share a topic vector. The plan scope distinguishes them." },
  { id: "refund", text: "Reimburse my purchase", scope: "refund", vector: [0, 1, 0], relevant: ["refund"], note: "The query shares no indexed words with the refund guide. Its topic points to payment help." },
  { id: "receipt", text: "Get a payment statement", scope: "receipt", vector: [0, 1, 0], relevant: ["receipt"], note: "Exact words can favor the refund guide, and both payment documents share a topic." },
  { id: "account", text: "Delete profile", scope: "account", vector: [0, 0, 1], relevant: ["account"], note: "The wording and topic both match the account guide." },
  { id: "shipping", text: "Change shipping address", scope: null, vector: [0, 0, 0], relevant: [], note: "The collection has no shipping guide. An empty result is appropriate for this example." },
];

export const retrievalPolicies = {
  words: "Exact words",
  topic: "Topic cosine",
  scope: "Topic cosine with scope filter",
};

function tokenize(text) {
  return new Set(text.toLowerCase().match(/[a-z]+/g) ?? []);
}

export function searchReview(query, policy, k) {
  if (!Object.hasOwn(retrievalPolicies, policy) || !Number.isSafeInteger(k) || k < 1) {
    throw new RangeError("Choose a policy and a positive result limit.");
  }
  let ranked;
  if (policy === "words") {
    const terms = tokenize(query.text);
    ranked = documents.map(doc => ({
      ...doc, score: [...tokenize(doc.terms)].filter(word => terms.has(word)).length,
    })).sort((a, b) => b.score - a.score);
  } else {
    const candidates = policy === "scope" ? documents.filter(doc => doc.scope === query.scope) : documents;
    ranked = rankVectors(query.vector, candidates);
  }
  return ranked.filter(doc => doc.score !== null && doc.score > 0).slice(0, k);
}

export function auditReview(query, policy, k) {
  const results = searchReview(query, policy, k);
  const hits = results.filter(doc => query.relevant.includes(doc.id)).length;
  const relevantCount = query.relevant.length;
  return {
    results, hits, expected: documents.filter(doc => query.relevant.includes(doc.id)).map(doc => doc.title),
    precision: hits / k, recall: relevantCount ? hits / relevantCount : null,
    passes: relevantCount ? hits === relevantCount : results.length === 0,
  };
}
