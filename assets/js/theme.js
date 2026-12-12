(() => {
  const key = "mathlab.v1:" + new URL(".", location.href).pathname + ":theme";
  const preference = matchMedia("(prefers-color-scheme: dark)");

  function readTheme() {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  let selected = readTheme();
  const apply = () => {
    const dark = selected === "dark" || (selected !== "light" && preference.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const button = document.querySelector("[data-theme-toggle]");
    if (button) {
      button.setAttribute("aria-pressed", String(dark));
      button.title = dark ? "Switch to light mode" : "Switch to dark mode";
    }
  };

  apply();
  preference.addEventListener("change", apply);
  addEventListener("storage", event => {
    if (event.key === key || event.key === null) {
      selected = readTheme();
      apply();
    }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest("[data-theme-toggle]")) return;
    selected = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(key, selected);
    } catch {
      // Theme switching still works for the current page.
    }
    apply();
  });
  document.addEventListener("DOMContentLoaded", apply);
})();
