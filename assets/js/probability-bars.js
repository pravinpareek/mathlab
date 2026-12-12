const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });

export function probabilityLabel(probability) {
  if (probability > 0 && probability < 0.0001) return "<0.01%";
  if (probability > 0.9999 && probability < 1) return ">99.99%";
  return percent.format(probability);
}

export function renderProbabilityBars(list, rows) {
  list.replaceChildren(...rows.map(({ label, probability, description, selected }) => {
    const row = document.createElement("li");
    row.dataset.massSelected = Boolean(selected);
    row.setAttribute("aria-label", `${description}, ${probabilityLabel(probability)}${selected ? ", included in the event" : ""}`);

    const name = document.createElement("span");
    name.textContent = label;
    const track = document.createElement("span");
    track.className = "mass-track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.style.width = `${probability * 100}%`;
    track.append(fill);
    const mass = document.createElement("span");
    mass.textContent = probabilityLabel(probability) + (selected ? " •" : "");
    row.append(name, track, mass);
    return row;
  }));
}
