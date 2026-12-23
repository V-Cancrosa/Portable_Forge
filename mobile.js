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
  button.hidden = active || width >= get("threshold");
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

let bar, previousSidebar;
const active = () => document.body.classList.contains(id);

function selectView(view) {
  document.body.dataset.portableView = view;
  for (const item of bar.querySelectorAll("[data-view]")) {
    item.setAttribute("aria-pressed", String(item.dataset.view === view));
  }
}

async function sidebar(tab) {
  const panel = ui.sidebar;
  if (!panel) return;
  if (panel.expanded !== true && panel.expand) await panel.expand();
  else if (panel.expanded !== true) await panel.toggleExpanded?.(true);
  if (!active()) return;
  if (panel.changeTab) await panel.changeTab(tab, "primary");
  else panel.activateTab?.(tab);
}

async function navigate(view) {
  if (!active()) return;
  selectView(view);
  if (view === "sheet") {
    const selected = globalThis.canvas?.tokens?.controlled?.[0]?.actor;
    const actor = (game.user.isGM && selected) || game.user.character || selected;
    if (actor?.sheet && actor.testUserPermission?.(game.user, "LIMITED") !== false) {
      await actor.sheet.render(true);
      await actor.sheet.maximize?.();
      actor.sheet.bringToFront?.();
      return;
    }
    selectView("more");
    return sidebar("actors");
  }
  if (view === "chat" || view === "more") return sidebar(view === "chat" ? "chat" : "actors");
}

function toggleMode() {
  const on = document.body.classList.toggle(id);
  bar.hidden = !on;
  if (on) {
    previousSidebar = {
      tab: ui.sidebar?.tabGroups?.primary ?? ui.sidebar?.activeTab,
      collapsed: ui.sidebar?.expanded === false || ui.sidebar?._collapsed ||
        document.querySelector("#sidebar")?.classList.contains("collapsed")
    };
    selectView("map");
  } else {
    delete document.body.dataset.portableView;
    if (previousSidebar.tab) {
      if (ui.sidebar?.changeTab) ui.sidebar.changeTab(previousSidebar.tab, "primary");
      else ui.sidebar?.activateTab?.(previousSidebar.tab);
    }
    if (previousSidebar.collapsed) {
      if (ui.sidebar?.collapse) ui.sidebar.collapse();
      else ui.sidebar?.toggleExpanded?.(false);
    }
  }
  refresh();
}

// Older FoE versions reapply their phone class after resize and fullscreen.
// Suspend that UI only in this client, leaving the saved preference intact.
function suspendLegacyPhone() {
  if (game.system?.id !== "foe-rpg") return;
  const clear = () => {
    if (document.body.classList.contains("foe-phone")) document.body.classList.remove("foe-phone");
  };
  clear();
  new MutationObserver(clear).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

Hooks.once("ready", () => {
  suspendLegacyPhone();
  button = document.createElement("button");
  button.id = "portable-forge-toggle";
  button.type = "button";
  button.onclick = event => { event.stopPropagation(); toggleMode(); };
  bar = document.createElement("nav");
  bar.id = "portable-forge-bar";
  bar.hidden = true;
  bar.setAttribute("aria-label", "Portable Forge");
  const pl = game.i18n?.lang?.startsWith("pl");
  for (const [view, icon, label] of [
    ["map","map",pl ? "Mapa" : "Map"],
    ["sheet","id-card",pl ? "Karta" : "Sheet"],
    ["chat","comments",pl ? "Czat" : "Chat"],
    ["more","bars",pl ? "Więcej" : "More"],
    ["exit","desktop","PC"]
  ]) {
    const item = document.createElement("button");
    item.type = "button";
    item.dataset.view = view;
    item.innerHTML = '<i aria-hidden="true" class="fas fa-' + icon + '"></i>' + label;
    item.onclick = event => {
      event.stopPropagation();
      if (view === "exit") return toggleMode();
      navigate(view).catch(error => {
        console.error(id, error);
        selectView("map");
        ui.notifications?.warn(error.message);
      });
    };
    bar.append(item);
  }
  document.body.append(button, bar);
  window.addEventListener("resize", refresh);
  refresh();
});

const seen = new WeakSet();
function showWindow(app) {
  const el = app.element?.[0] ?? app.element;
  if (!el?.matches?.(".application:not(.dialog):has(> .window-header), .window-app:not(.dialog)") ||
      el.closest("#interface, #sidebar") || seen.has(el)) return;
  seen.add(el);
  if (active()) selectView("sheet");
}
for (const hook of ["renderApplicationV2", "renderApplication"]) Hooks.on(hook, showWindow);
for (const hook of ["closeApplicationV2", "closeApplication"]) Hooks.on(hook, app => {
  const el = app.element?.[0] ?? app.element;
  if (!seen.has(el)) return;
  seen.delete(el);
  requestAnimationFrame(() => {
    if (active() && document.body.dataset.portableView === "sheet" &&
        ![...document.querySelectorAll(".application, .window-app")].some(node => seen.has(node))) selectView("map");
  });
});
