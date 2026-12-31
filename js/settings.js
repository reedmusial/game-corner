/*
  Theme, style and sound for the whole site, and the controls that change them.

  The controls appear in two places: settings.html, which is <main data-settings>, and a side panel
  that opens from any <button data-open-settings>, so colors can be changed while looking at a game.

  To add a theme, copy a block in THEMES. Panels, lines and muted text are mixed from these colors
  in css/base.css. Anything else a theme needs can go there too, under [data-theme="its-id"].
*/
(() => {
  const THEMES = {
    midnight: {
      name: "Midnight", bg: "#0a0a0a", ink: "#ffffff", accent: "#ffcb3d", corners: 12,
      families: { alkali: "#ff7a7a", alkaline: "#ffab5e", transition: "#6cb2ff", post: "#63d8ea", metalloid: "#4fd6a0", nonmetal: "#b4de66", halogen: "#ffe07a", noble: "#e8e8ee", lanthanide: "#a7a2ff", actinide: "#e27ce0" }
    },
    blue: {
      name: "Cyber blue", bg: "#0a1830", ink: "#e0edfc", accent: "#56a8ff", corners: 2,
      families: { alkali: "#ff7a7a", alkaline: "#ffab5e", transition: "#56a8ff", post: "#63d8ea", metalloid: "#4fd6a0", nonmetal: "#b4de66", halogen: "#ffd95e", noble: "#e3ecf7", lanthanide: "#9a95ff", actinide: "#e27ce0" }
    },
    pink: {
      name: "Light pink", bg: "#fff0f6", ink: "#56193b", accent: "#d41c70", corners: 16,
      families: { alkali: "#ef4b5f", alkaline: "#ff9a62", transition: "#ff8fc0", post: "#f2c23e", metalloid: "#4fc4a0", nonmetal: "#5fbdec", halogen: "#4a68ea", noble: "#c3a2f3", lanthanide: "#dc5fd0", actinide: "#a8437a" }
    },
    "dark-pink": {
      name: "Dark pink", bg: "#2a1521", ink: "#fbe4ee", accent: "#f792bd", corners: 16,
      families: { alkali: "#ff7f8e", alkaline: "#ffb07f", transition: "#f792bd", post: "#f0cf6d", metalloid: "#66d3af", nonmetal: "#7fc9ef", halogen: "#8c9dfa", noble: "#d5bffa", lanthanide: "#e387dc", actinide: "#c9739f" }
    }
  };
  const DEFAULT = "midnight";
  const SAMPLES = { alkali: "Na", alkaline: "Ca", transition: "Fe", post: "Al", metalloid: "Si", nonmetal: "C", halogen: "Cl", noble: "Ne", lanthanide: "Nd", actinide: "U" };

  // custom: { themeId: { bg, accent, corners, families: {} } }, so each theme keeps its own changes
  const look = Object.assign({ theme: DEFAULT, tiles: "outline", sound: true, custom: {} }, WB.get("look", {}));
  if (!THEMES[look.theme]) look.theme = DEFAULT;

  // Black or white, whichever reads better on a color (WCAG contrast).
  function textOn(hex) {
    const [r, g, b] = [1, 3, 5].map(i => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return (light + 0.05) / 0.056 > 1.05 / (light + 0.05) ? "#141414" : "#ffffff";
  }

  function current() {
    const theme = THEMES[look.theme], mine = look.custom[look.theme] || {};
    return {
      bg: mine.bg || theme.bg,
      ink: mine.bg ? textOn(mine.bg) : theme.ink,
      accent: mine.accent || theme.accent,
      corners: mine.corners ?? theme.corners,
      families: { ...theme.families, ...mine.families }
    };
  }

  function apply() {
    const c = current(), root = document.documentElement;
    root.dataset.theme = look.theme;
    root.dataset.tiles = look.tiles;
    root.style.setProperty("--bg", c.bg);
    root.style.setProperty("--ink", c.ink);
    root.style.setProperty("--accent", c.accent);
    root.style.setProperty("--on-accent", textOn(c.accent));
    root.style.setProperty("--corners", c.corners + "px");
    root.style.colorScheme = textOn(c.bg) === "#ffffff" ? "dark" : "light";
    document.dispatchEvent(new Event("lookchange"));
  }

  function save() { WB.set("look", look); apply(); }

  function customize(change) {
    const mine = look.custom[look.theme] || (look.custom[look.theme] = {});
    if (change.families) change = { families: { ...mine.families, ...change.families } };
    Object.assign(mine, change);
    save();
  }

  // ---------- the controls ----------

  const colorRow = (label, value, key, sample = "") =>
    `<label class="set-color"><input type="color" value="${value}" data-color="${key}">${sample}<span>${label}</span></label>`;

  function draw(box) {
    const c = current(), families = window.FAMILIES, theme = THEMES[look.theme];
    box.innerHTML = `
      <section>
        <h2>Theme</h2>
        <div class="set-themes">${Object.entries(THEMES).map(([id, t]) => `
          <button class="set-theme" data-pick="${id}" aria-pressed="${id === look.theme}"
            style="--bg:${t.bg};--ink:${t.ink};--accent:${t.accent};--on-accent:${textOn(t.accent)};--corners:${t.corners}px">
            <span class="set-preview" aria-hidden="true"><b>Aa</b><i></i>${["alkaline", "transition", "metalloid", "noble"].map(f => `<u style="--c:${t.families[f]}"></u>`).join("")}</span>
            <span class="set-name">${t.name}</span>
          </button>`).join("")}</div>
      </section>
      <section>
        <h2>Style</h2>
        <div class="set-colors">
          ${colorRow("Background", c.bg, "bg")}
          ${colorRow("Buttons and highlights", c.accent, "accent")}
        </div>
        <label class="set-line">Corners <input type="range" min="0" max="30" value="${c.corners}" data-corners></label>
        ${look.custom[look.theme] ? `<button class="btn quiet" data-reset>Reset ${theme.name}</button>` : ""}
      </section>
      ${families ? `<section>
        <h2>Periodic Table</h2>
        <div class="set-buttons" role="group" aria-label="Tile style">
          <button class="btn quiet" data-tiles="outline" aria-pressed="${look.tiles === "outline"}">Outlined tiles</button>
          <button class="btn quiet" data-tiles="solid" aria-pressed="${look.tiles === "solid"}">Solid tiles</button>
        </div>
        <div class="set-colors">${Object.entries(families).map(([id, name]) => colorRow(name, c.families[id], "family:" + id,
          `<span class="sample" data-sample="${id}" style="--c:${c.families[id]};--t:${textOn(c.families[id])}" aria-hidden="true">${SAMPLES[id]}</span>`)).join("")}</div>
      </section>` : ""}
      <section>
        <h2>Sound</h2>
        <label class="set-line"><input type="checkbox" data-sound ${look.sound ? "checked" : ""}> Play sounds in games</label>
      </section>
      <section>
        <h2>Saved games</h2>
        <p class="set-note">Settings, scores, progress and ideas are saved in this browser, so everyone who plays has their own. Save a backup file to keep yours safe or move it to another device.</p>
        <div class="set-buttons">
          <button class="btn quiet" data-export>Save a backup</button>
          <button class="btn quiet" data-import>Load a backup</button>
          <input type="file" accept="application/json,.json" hidden>
        </div>
        <p class="set-note" role="status" data-message></p>
      </section>`;
  }

  function wire(box) {
    draw(box);
    const redraw = selector => { draw(box); const el = box.querySelector(selector); if (el) el.focus(); };

    box.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.pick) { look.theme = b.dataset.pick; save(); redraw(`[data-pick="${look.theme}"]`); }
      if (b.dataset.tiles) { look.tiles = b.dataset.tiles; save(); redraw(`[data-tiles="${look.tiles}"]`); }
      if ("reset" in b.dataset) { delete look.custom[look.theme]; save(); redraw(`[data-pick="${look.theme}"]`); }
      if ("import" in b.dataset) box.querySelector("[type=file]").click();
      if ("export" in b.dataset) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([WB.exportAll()], { type: "application/json" }));
        link.download = `game-corner-backup-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }
    });

    box.addEventListener("input", e => {
      const { color } = e.target.dataset, value = e.target.value;
      if (color && color.startsWith("family:")) {
        const id = color.slice(7), sample = box.querySelector(`[data-sample="${id}"]`);
        customize({ families: { [id]: value } });
        sample.style.setProperty("--c", value);
        sample.style.setProperty("--t", textOn(value));
      } else if (color) customize({ [color]: value });
      if ("corners" in e.target.dataset) customize({ corners: +value });
      if ("sound" in e.target.dataset) { look.sound = e.target.checked; save(); }
    });

    box.addEventListener("change", async e => {
      // Brings in the reset button once something has been customized.
      if (e.target.dataset.color) redraw(`[data-color="${e.target.dataset.color}"]`);
      if ("corners" in e.target.dataset) redraw("[data-corners]");
      if (e.target.type !== "file" || !e.target.files[0]) return;
      const file = e.target.files[0];
      e.target.value = "";
      if (!confirm("Replace the settings, scores, progress and ideas saved in this browser with the ones in this file?")) return;
      try { WB.importAll(await file.text()); location.reload(); }
      catch (err) { box.querySelector("[data-message]").textContent = "That file isn’t a Game Corner backup, so nothing was changed."; }
    });
  }

  // ---------- the side panel ----------

  let panel;

  function toggle(open) {
    if (!panel) {
      panel = document.createElement("aside");
      panel.className = "set-panel";
      panel.setAttribute("aria-label", "Settings");
      panel.innerHTML = `<div class="set-head"><h1>Settings</h1><button class="btn quiet" data-close>Close</button></div><div class="settings"></div>`;
      document.body.append(panel);
      wire(panel.querySelector(".settings"));
      panel.querySelector("[data-close]").addEventListener("click", () => toggle(false));
      panel.addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });
    }
    panel.hidden = !open;
    document.documentElement.classList.toggle("with-panel", open);
    const opener = document.querySelector("[data-open-settings]");
    opener.setAttribute("aria-expanded", String(open));
    (open ? panel.querySelector("[data-close]") : opener).focus();
  }

  document.addEventListener("click", e => {
    if (e.target.closest("[data-open-settings]")) toggle(!panel || panel.hidden);
  });
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.querySelector("[data-settings]");
    if (page) wire(page);
  });

  WB.look = { current, textOn, soundOn: () => look.sound };
  apply();
})();
