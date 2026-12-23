const id = "portable-forge";
const get = key => game.settings.get(id, key);
let button;

Hooks.once("init", () => {
  for (const [key, name, value, min, max, step] of [
    ["threshold", "Pokaż przycisk poniżej szerokości (px)", 900, 320, 1600, 10],
    ["adjustment", "Korekta skali Mobile (punkty procentowe)", 0, -30, 40, 5]
  ]) {
    game.settings.register(id, key, {
      name, scope: "client", config: true, type: Number,
      default: value, range: { min, max, step }, onChange: refresh
    });
  }
});

function refresh() {
  if (!button) return;
  const active = document.body.classList.contains(id);
  // A fixed desktop viewport on a phone can exceed its physical CSS width.
  const width = Math.min(window.innerWidth, screen.width || window.innerWidth);
  button.hidden = !active && width >= get("threshold");
  button.setAttribute("aria-pressed", String(active));
  button.title = active ? "Wróć do widoku standardowego" : "Włącz widok Mobile";
  button.setAttribute("aria-label", button.title);
  button.textContent = active ? "PC" : "Mobile";
  if (active) {
    const base = Math.max(0.6, Math.min(1, window.innerWidth / 900));
    const scale = Math.min(1, base + get("adjustment") / 100);
    document.body.style.setProperty("--portable-forge-scale", scale);
  }
  else document.body.style.removeProperty("--portable-forge-scale");
}

Hooks.once("ready", () => {
  button = document.createElement("button");
  button.id = "portable-forge-toggle";
  button.type = "button";
  button.addEventListener("click", event => {
    event.stopPropagation();
    document.body.classList.toggle(id);
    refresh();
  });
  document.body.append(button);
  window.addEventListener("resize", refresh);
  refresh();
});
