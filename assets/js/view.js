const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => entities[character]);

export const notation = (tex, plain) =>
  `<div class="notation" data-math="${escapeHtml(tex)}">${escapeHtml(plain)}</div>`;

export function renderMath(container) {
  if (!globalThis.katex) return;
  for (const node of container.querySelectorAll("[data-math]")) {
    const fallback = node.textContent;
    try {
      globalThis.katex.render(node.dataset.math, node, { displayMode: true, throwOnError: true });
    } catch {
      node.textContent = fallback;
    }
  }
}

export function matchesSearch(query, ...fields) {
  const normalize = text => text.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const search = normalize(query);
  const haystack = normalize(fields.join(" "));
  return search === "" || search.split(" ").every(term => haystack.includes(term));
}
