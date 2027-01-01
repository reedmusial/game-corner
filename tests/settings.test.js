const test = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

async function openSettings(t, options) {
  const page = openPage("settings.html", { t, ...options });
  // The controls are drawn on DOMContentLoaded, which one settle() can miss on a busy computer.
  while (page.document.readyState !== "complete") await page.settle();
  return page;
}

const root = page => page.document.documentElement;
const pressed = (page, attribute) => page.$$(`[${attribute}][aria-pressed="true"]`).map(b => b.getAttribute(attribute));

// Picks a value in a color box or slider, then lets go of it.
function choose(page, selector, value) {
  page.type(selector, value);
  page.fire(selector, "change");
}

// Hands the page a backup file, as if it had been picked in the file window.
function loadFile(page, text) {
  const input = page.$('input[type="file"]');
  Object.defineProperty(input, "files", { configurable: true, value: [{ text: async () => text }] });
  page.fire(input, "change");
  return page.settle();
}
// jsdom can't reload, and says so in page.errors.
const reloads = page => page.errors.filter(e => /not implemented: navigation/i.test(e.message)).length;

// WCAG 2 contrast ratio between two #rrggbb colors.
function contrast(one, two) {
  const [low, high] = [one, two].map(hex => {
    const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map(pair => {
      const v = parseInt(pair, 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }).sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

// ---------- themes and colors ----------

test("picking a theme applies it, saves it and marks it as picked", async t => {
  const page = await openSettings(t);
  const before = { ...page.window.WB.look.current() };
  assert.deepEqual(pressed(page, "data-pick"), ["pink"], "the theme everyone starts with");

  page.click('[data-pick="midnight"]');
  assert.equal(root(page).dataset.theme, "midnight");
  assert.equal(page.saved("wb.look").theme, "midnight");
  assert.deepEqual(pressed(page, "data-pick"), ["midnight"]);
  assert.equal(page.document.activeElement, page.$('[data-pick="midnight"]'), "the keyboard keeps its place");
  const after = page.window.WB.look.current();
  assert.notEqual(after.bg, before.bg);
  assert.equal(root(page).style.getPropertyValue("--bg"), after.bg);
});

test("the saved look is applied when a page opens, on the homepage too", t => {
  const look = { theme: "pink", tiles: "solid", sound: false, custom: { pink: { accent: "#123456" } } };
  const page = openPage("index.html", { t, saved: { "wb.look": look } });
  assert.equal(root(page).dataset.theme, "pink");
  assert.equal(root(page).dataset.tiles, "solid");
  assert.equal(root(page).style.getPropertyValue("--accent"), "#123456");
  assert.equal(page.window.WB.look.soundOn(), false);
});

test("a saved theme that no longer exists falls back to a real one", async t => {
  const page = await openSettings(t, { saved: { "wb.look": { theme: "retired", sound: false } } });
  assert.equal(root(page).dataset.theme, "pink");
  assert.deepEqual(pressed(page, "data-pick"), ["pink"]);
  assert.equal(page.window.WB.look.soundOn(), false, "the other settings are kept");
  assert.deepEqual(page.errors, []);
});

test("every theme can be picked, and its text and highlights stand out from its background", async t => {
  const page = await openSettings(t), { look } = page.window.WB;
  const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const picks = page.$$("[data-pick]").map(b => [b.dataset.pick, b.querySelector(".set-name").textContent]);
  assert.deepEqual(picks, [["midnight", "Midnight"], ["blue", "Cyber blue"], ["pink", "Light pink"], ["dark-pink", "Dark pink"]]);
  for (const [id] of picks) {
    page.click(`[data-pick="${id}"]`);
    const { bg, ink, accent, families } = look.current();
    assert.equal(root(page).dataset.theme, id);
    assert.ok(contrast(ink, bg) >= 7, `${id}: text`);
    assert.ok(contrast(accent, bg) >= 4.5, `${id}: highlights`);
    assert.equal(Object.keys(families).length, 10);
    assert.equal(root(page).style.colorScheme, id === "pink" ? "light" : "dark");
  }
});

test("each theme keeps its own changes", async t => {
  const page = await openSettings(t);
  const { look } = page.window.WB;
  page.click('[data-pick="pink"]');
  const pinkAccent = look.current().accent;
  page.click('[data-pick="blue"]');

  choose(page, '[data-color="accent"]', "#00aa00");
  page.click('[data-pick="pink"]');
  assert.equal(look.current().accent, pinkAccent, "pink is untouched by a change to blue");
  choose(page, '[data-color="bg"]', "#222222");

  page.click('[data-pick="blue"]');
  assert.equal(look.current().accent, "#00aa00");
  assert.equal(page.$('[data-color="accent"]').value, "#00aa00");
  assert.deepEqual(page.saved("wb.look").custom, { blue: { accent: "#00aa00" }, pink: { bg: "#222222" } });
});

test("reset appears after a change and undoes only the current theme's changes", async t => {
  const page = await openSettings(t, { saved: { "wb.look": { theme: "blue", custom: { pink: { corners: 3 } } } } });
  const original = page.window.WB.look.current().accent;
  assert.equal(page.$("[data-reset]"), null);

  choose(page, '[data-color="accent"]', "#00aa00");
  assert.equal(page.document.activeElement, page.$('[data-color="accent"]'), "the keyboard keeps its place");
  page.click("[data-reset]");
  assert.equal(page.window.WB.look.current().accent, original);
  assert.equal(root(page).style.getPropertyValue("--accent"), original);
  assert.equal(page.$("[data-reset]"), null);
  assert.deepEqual(page.saved("wb.look").custom, { pink: { corners: 3 } });
});

test("text on any color is the more readable of dark and light", async t => {
  const page = await openSettings(t);
  const { textOn } = page.window.WB.look;
  const dark = textOn("#ffffff"), light = textOn("#000000");
  assert.ok(contrast(dark, "#ffffff") > 15);
  assert.ok(contrast(light, "#000000") > 15);
  const steps = ["00", "33", "66", "99", "cc", "ff"];
  for (const r of steps) for (const g of steps) for (const b of steps) {
    const color = `#${r}${g}${b}`, picked = textOn(color);
    const best = Math.max(contrast(dark, color), contrast(light, color));
    // Either will do when the two are practically tied.
    assert.ok(contrast(picked, color) > best * 0.98, `${picked} on ${color}`);
  }

  // The page's own text follows the colors that are picked.
  const style = name => root(page).style.getPropertyValue(name);
  for (const color of ["#fffbe6", "#101010"]) {
    page.type('[data-color="bg"]', color);
    page.type('[data-color="accent"]', color);
    assert.equal(style("--bg"), color);
    assert.ok(contrast(style("--ink"), color) > 7, `text on ${color}`);
    assert.ok(contrast(style("--on-accent"), color) > 7, `button text on ${color}`);
  }
});

test("corners can be changed, all the way down to square", async t => {
  const page = await openSettings(t);
  for (const corners of [24, 0]) {
    choose(page, "[data-corners]", String(corners));
    assert.equal(parseFloat(root(page).style.getPropertyValue("--corners")), corners);
    assert.equal(page.$("[data-corners]").value, String(corners));
    assert.equal(page.saved("wb.look").custom.pink.corners, corners);
  }
});

test("each element family's color can be changed on its own, with a sample that follows it", async t => {
  const page = await openSettings(t);
  const ids = Object.keys(page.window.FAMILIES);
  assert.deepEqual(page.$$('[data-color^="family:"]').map(el => el.dataset.color.slice(7)), ids);
  for (const id of ids) {
    const symbol = page.$(`[data-sample="${id}"]`).textContent;
    assert.equal(page.window.ELEMENTS.find(e => e.symbol === symbol)?.family, id, `the sample for ${id} is ${symbol}`);
  }

  const before = { ...page.window.WB.look.current().families };
  const changes = { noble: "#111111", alkali: "#eeeeee" };
  for (const [id, color] of Object.entries(changes)) {
    page.type(`[data-color="family:${id}"]`, color);
    const { style } = page.$(`[data-sample="${id}"]`);
    assert.equal(style.getPropertyValue("--c"), color);
    assert.ok(contrast(style.getPropertyValue("--t"), color) > 7, `sample text on ${color}`);
  }
  assert.deepEqual({ ...page.window.WB.look.current().families }, { ...before, ...changes });
  assert.deepEqual(page.saved("wb.look").custom.pink.families, changes);
});

// ---------- tiles, sound and telling the page ----------

test("the tile style can be switched and is saved", async t => {
  const page = await openSettings(t);
  assert.deepEqual(pressed(page, "data-tiles"), ["outline"]);
  page.click('button[data-tiles="solid"]');
  assert.deepEqual(pressed(page, "data-tiles"), ["solid"]);
  assert.equal(root(page).dataset.tiles, "solid");
  assert.equal(page.saved("wb.look").tiles, "solid");
});

test("sound is on to begin with, and can be turned off and on again", async t => {
  const page = await openSettings(t);
  const { soundOn } = page.window.WB.look;
  assert.equal(soundOn(), true);
  assert.equal(page.$("[data-sound]").checked, true);
  for (const on of [false, true]) {
    page.click("[data-sound]");
    assert.equal(soundOn(), on);
    assert.equal(page.saved("wb.look").sound, on);
  }
});

test("every change sends lookchange once the new look can be read", async t => {
  const page = await openSettings(t);
  const { look } = page.window.WB;
  const heard = [];
  page.document.addEventListener("lookchange", () => heard.push([root(page).dataset.theme, look.current().accent, look.soundOn()]));
  page.click('[data-pick="pink"]');
  page.type('[data-color="accent"]', "#00aa00");
  page.click("[data-sound]");
  assert.deepEqual(heard.map(([theme]) => theme), ["pink", "pink", "pink"]);
  assert.equal(heard[1][1], "#00aa00");
  assert.equal(heard[2][2], false);
});

// ---------- the side panel ----------

const PERIODIC = "games/periodic-table/index.html";
const opener = page => page.$("[data-open-settings]");
const closer = page => page.$("[data-close]");

function panelIs(page, open) {
  assert.equal(opener(page).getAttribute("aria-expanded"), String(open));
  assert.equal(closer(page).closest("[hidden]") === null, open);
  assert.equal(page.document.activeElement, open ? closer(page) : opener(page), "focus");
}

test("the settings panel opens over a game, and closes from its button, Escape or the opener", t => {
  const page = openPage(PERIODIC, { t });
  assert.equal(opener(page).getAttribute("aria-expanded"), "false");
  const ways = [
    () => page.click(closer(page)),
    () => page.key(page.document.activeElement, "Escape"),
    () => page.click(opener(page))
  ];
  for (const close of ways) {
    page.click(opener(page));
    panelIs(page, true);
    close();
    panelIs(page, false);
  }
  assert.equal(page.$$("[data-close]").length, 1, "opening again reuses the same panel");
});

test("other keys leave the panel open, and changes made in it apply to the game's page", t => {
  const page = openPage(PERIODIC, { t });
  page.click(opener(page));
  page.key(closer(page), "Tab");
  panelIs(page, true);
  page.click('[data-pick="pink"]');
  page.click('button[data-tiles="solid"]');
  assert.equal(root(page).dataset.theme, "pink");
  assert.equal(root(page).dataset.tiles, "solid");
  assert.equal(opener(page).getAttribute("aria-expanded"), "true");
  assert.deepEqual(page.errors, []);
});

// ---------- backups ----------

const SAVED = { "wb.look": { theme: "blue" }, "wb.periodic.misses": [26] };
const BACKUP = JSON.stringify({ app: "workbench", data: { "wb.look": { theme: "pink" }, "wb.periodic.bests": { quiz: 9 } } });

test("saving a backup downloads a dated file that can be loaded again", async t => {
  const downloads = [];
  let blob;
  const page = await openSettings(t, {
    saved: SAVED,
    now: "2026-03-04T12:00:00Z",
    before(window) {
      window.URL.createObjectURL = made => { blob = made; return "blob:test"; };
      window.HTMLAnchorElement.prototype.click = function () { downloads.push(this.download); };
    }
  });
  page.click("[data-export]");
  assert.equal(downloads.length, 1);
  assert.match(downloads[0], /2026-03-04.*\.json$/);

  const text = await new Promise(resolve => {
    const reader = new page.window.FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsText(blob);
  });
  const other = await openSettings(t);
  await loadFile(other, text);
  for (const [key, value] of Object.entries(SAVED)) assert.deepEqual(other.saved(key), value);
});

test("loading a backup replaces what was saved and reloads the page", async t => {
  const page = await openSettings(t, { saved: SAVED, confirm: true });
  await loadFile(page, BACKUP);
  assert.equal(page.saved("wb.look").theme, "pink");
  assert.deepEqual(page.saved("wb.periodic.bests"), { quiz: 9 });
  assert.equal(page.saved("wb.periodic.misses"), undefined);
  assert.equal(reloads(page), 1);
  assert.equal(page.$("[data-message]").textContent, "");
});

test("saying no to loading a backup changes nothing", async t => {
  const page = await openSettings(t, { saved: SAVED, confirm: false });
  await loadFile(page, BACKUP);
  for (const [key, value] of Object.entries(SAVED)) assert.deepEqual(page.saved(key), value);
  assert.equal(page.saved("wb.periodic.bests"), undefined);
  assert.equal(reloads(page), 0);
});

test("loading a file that isn't a backup says so and changes nothing", async t => {
  const page = await openSettings(t, { saved: SAVED });
  await loadFile(page, "just some text");
  assert.match(page.$('[role="status"][data-message]').textContent, /backup/i);
  for (const [key, value] of Object.entries(SAVED)) assert.deepEqual(page.saved(key), value);
  assert.equal(reloads(page), 0);
});
