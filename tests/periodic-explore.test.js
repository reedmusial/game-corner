// Periodic Table: Explore mode, the sets on the left and the options on the right.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const open = (t, settings = {}, saved = {}) =>
  openPage("games/periodic-table/index.html", { t, saved: { "wb.periodic.settings": settings, ...saved } });

const tile = n => `#board [data-n="${n}"]`;
const option = (key, value) => `[data-key="${key}"][data-value="${value}"]`;
const selected = page => page.$("#prompt h2").textContent;
const pressed = (page, selector) => page.$$(selector).filter(b => b.getAttribute("aria-pressed") === "true");
const optionsShown = page => [...new Set(page.$$("#setup [data-key]").map(b => b.dataset.key))];
// Fading the other tiles is how the table points at a set, a search or a legend entry. Only the class says so.
const highlighted = page => page.$$("#board [data-n]").filter(t => !t.classList.contains("dim")).map(t => +t.dataset.n);
const everythingSaved = page =>
  Object.fromEntries(Object.keys(page.window.localStorage).map(key => [key, page.saved(key)]));

const NOBLE = [2, 10, 18, 36, 54, 86, 118];

// ---------- explore ----------

test("Next and Previous stay inside the set and wrap around", t => {
  const page = open(t, { set: "row6", at: 56 });
  page.click('[data-step="1"]');
  assert.equal(selected(page), "Hafnium", "57 to 71 are drawn underneath, so they aren't in row 6");
  page.click('[data-step="-1"]');
  page.click('[data-step="-1"]');
  assert.equal(selected(page), "Cesium");
  page.click('[data-step="-1"]');
  assert.equal(selected(page), "Radon");
  page.click('[data-step="1"]');
  assert.equal(selected(page), "Cesium");
  assert.equal(page.$("#say").textContent, "Cesium");
});

test("clicking a tile outside the set shows it, and Next goes back into the set", t => {
  const page = open(t, { set: "row2", at: 3 });
  page.click(tile(26));
  assert.equal(selected(page), "Iron");
  assert.match(page.$("#prompt").textContent, /Fe.*Group 8.*Period 4.*Solid.*26.*55\.845/s);
  assert.match(page.$("#say").textContent, /^Iron/);
  assert.equal(page.saved("wb.periodic.settings").at, 26);
  page.click('[data-step="-1"]');
  assert.equal(selected(page), "Neon");
});

test("search finds an element by name, symbol or number", t => {
  const page = open(t);
  const find = text => { page.type("#search", text); return selected(page); };
  assert.equal(find("  iROn "), "Iron");
  assert.equal(find("hg"), "Mercury");
  assert.equal(find("7"), "Nitrogen");
  assert.equal(find("s"), "Sulfur", "an exact symbol beats silicon and sodium, which come first and start with s");
  assert.equal(find("tha"), "Thallium", "the start of a name beats lanthanum, which comes first and contains it");
  assert.equal(find("balt"), "Cobalt");
});

test("search highlights what matches, and an empty or hopeless search keeps the selection", t => {
  const page = open(t, { set: "row1", at: 1 });
  page.type("#search", "tin");
  assert.deepEqual(highlighted(page), [50, 78, 85, 89, 91], "tin, platinum, astatine, actinium, protactinium");
  assert.equal(page.$("#nohit").textContent, "");
  page.type("#search", "zzz");
  assert.deepEqual(highlighted(page), [1, 2], "nothing matches, so it goes back to showing the set");
  assert.notEqual(page.$("#nohit").textContent, "");
  assert.equal(selected(page), "Tin");
  page.type("#search", "  ");
  assert.deepEqual(highlighted(page), [1, 2]);
  assert.equal(page.$("#nohit").textContent, "");
  assert.equal(selected(page), "Tin");
});

test("search text stays as typed, and is never treated as HTML, when the options are redrawn", t => {
  const page = open(t), text = `"><img src=x> & <b>`;
  page.type("#search", text);
  page.click(option("color", "state"));
  assert.equal(page.$("#search").value, text);
  assert.ok(!page.$("#setup img"));
});

test("arrow keys move to the nearest tile that way, across the gaps in the table", t => {
  const page = open(t);
  const from = (n, key) => { page.key(tile(n), key); return page.document.activeElement.dataset.n; };
  assert.equal(from(1, "ArrowRight"), "2", "hydrogen to helium");
  assert.equal(from(5, "ArrowLeft"), "4", "boron to beryllium");
  assert.equal(from(56, "ArrowRight"), "72", "barium to hafnium");
  assert.equal(from(39, "ArrowDown"), "57", "yttrium to lanthanum, in the rows underneath");
  assert.equal(from(57, "ArrowUp"), "39");
  assert.equal(from(26, "ArrowDown"), "44", "iron to ruthenium");
  assert.equal(from(44, "ArrowUp"), "26");
});

test("arrow keys stop at the edge, don't scroll the page, and leave one tile to tab to", t => {
  const page = open(t);
  page.key(tile(1), "ArrowRight");
  assert.equal(page.key(tile(2), "ArrowRight"), false, "the key's usual scrolling is stopped");
  assert.equal(page.document.activeElement.dataset.n, "2");
  assert.deepEqual(page.$$("#board [data-n]").filter(b => b.tabIndex === 0).map(b => b.dataset.n), ["2"]);
  assert.equal(page.key(tile(2), "Tab"), true);
});

test("a legend entry highlights its group until it's clicked again", t => {
  const page = open(t, { set: "all" });
  page.click('[data-group="noble"]');
  assert.deepEqual(highlighted(page), NOBLE);
  assert.deepEqual(pressed(page, "[data-group]").map(b => b.dataset.group), ["noble"]);
  page.click('[data-group="alkali"]');
  assert.deepEqual(highlighted(page), [3, 11, 19, 37, 55, 87], "one group at a time");
  page.click('[data-group="alkali"]');
  assert.equal(highlighted(page).length, 118);
  assert.equal(pressed(page, "[data-group]").length, 0);
});

test("choosing another coloring changes the legend and drops the highlight", t => {
  const page = open(t, { set: "all" });
  page.click('[data-group="noble"]');
  page.click(option("color", "state"));
  assert.deepEqual(page.$$("[data-group]").map(b => b.textContent), ["Solid", "Liquid", "Gas", "Not known"]);
  assert.equal(highlighted(page).length, 118);
  page.click('[data-group="liquid"]');
  assert.deepEqual(highlighted(page), [35, 80]);
});

test("the prompt names a noble gas's family correctly", t => {
  const page = open(t, { at: 10 });
  assert.match(page.$("#prompt").textContent, /Noble gas(?!e)/);
});

// ---------- sets ----------

test("choosing a set moves the selection into it only when it's outside", t => {
  const page = open(t, { set: "row2", at: 5 });
  page.click('[data-set="row3"]');
  assert.equal(selected(page), "Sodium");
  assert.deepEqual(highlighted(page), [11, 12, 13, 14, 15, 16, 17, 18]);
  page.click(tile(18));
  page.click('[data-list="families"]');
  page.click('[data-set="noble"]');
  assert.equal(selected(page), "Argon");
  assert.deepEqual(highlighted(page), NOBLE);
  assert.deepEqual(pressed(page, "[data-set]").map(b => b.dataset.set), ["noble"]);
});

test("rows start in order and other sets start shuffled", t => {
  const page = open(t);
  page.click('[data-list="families"]');
  page.click('[data-set="noble"]');
  page.click(option("mode", "test"));
  assert.deepEqual(pressed(page, '[data-key="order"]').map(b => b.dataset.value), ["shuffled"]);
  page.click('[data-list="rows"]');
  page.click('[data-set="row4"]');
  assert.deepEqual(pressed(page, '[data-key="order"]').map(b => b.dataset.value), ["inorder"]);
});

test("Last misses is offered only when there are some", t => {
  const none = open(t, { set: "misses" });
  assert.equal(pressed(none, "[data-set]").length, 1, "a saved choice of the empty list falls back to another set");
  none.click('[data-list="more"]');
  assert.ok(!none.$('[data-set="misses"]'));

  const some = open(t, { set: "misses", at: 1 }, { "wb.periodic.misses": [26, 79] });
  assert.deepEqual(highlighted(some), [26, 79]);
  assert.match(some.$('[data-set="misses"]').textContent, /0\/2/);
  some.click('[data-step="1"]');
  assert.equal(selected(some), "Iron");
});

test("Main groups is groups 1, 2 and 13 to 18", t => {
  const page = open(t, { set: "main" });
  const numbers = highlighted(page);
  assert.deepEqual(numbers.filter(n => (n >= 57 && n <= 71) || (n >= 89 && n <= 103)), []);
  assert.equal(numbers.length, 50, "7 in groups 1 and 18, 6 in each of the others");
});

// ---------- options ----------

test("each mode shows only the options that affect it", t => {
  const page = open(t, { set: "row2", order: "inorder" });
  const inMode = mode => { page.click(option("mode", mode)); return optionsShown(page); };
  assert.deepEqual(optionsShown(page), ["color"]);
  assert.ok(page.$("#search"));
  assert.ok(page.$("#restart").hidden);
  assert.deepEqual(inMode("learn"), ["asks", "answer", "hints"]);
  assert.deepEqual(inMode("test"), ["asks", "answer", "order", "hints"]);
  page.click(option("order", "shuffled"));
  assert.deepEqual(optionsShown(page), ["asks", "answer", "order", "count", "hints"], "a number of questions only makes sense shuffled");
  assert.deepEqual(inMode("sprint"), ["asks", "answer", "order", "hints"]);
  assert.deepEqual(inMode("fill"), ["hints"]);
  assert.ok(!page.$("#search"));
  assert.ok(!page.$("#restart").hidden);
});

test("at least one kind of question stays on, and places alone need no way to answer", t => {
  const page = open(t, { mode: "test", asks: ["name"] });
  const asks = () => pressed(page, '[data-key="asks"]').map(b => b.dataset.value);
  page.click(option("asks", "name"));
  assert.deepEqual(asks(), ["name"]);
  page.click(option("asks", "place"));
  assert.deepEqual(asks(), ["name", "place"]);
  page.click(option("asks", "name"));
  assert.deepEqual(asks(), ["place"]);
  assert.deepEqual(page.saved("wb.periodic.settings").asks, ["place"]);
  assert.ok(!optionsShown(page).includes("answer"));
});

test("the set, mode and options are the same after a reload", t => {
  const before = open(t);
  before.click('[data-list="more"]');
  before.click('[data-set="first36"]');
  for (const [key, value] of [["mode", "test"], ["asks", "clue"], ["answer", "type"], ["count", "25"], ["hints", "false"]]) {
    before.click(option(key, value));
  }
  const after = openPage("games/periodic-table/index.html", { t, saved: everythingSaved(before) });
  const chosen = page => pressed(page, "#left button, #controls button").map(b => b.textContent.trim());
  assert.deepEqual(chosen(after), chosen(before));
  assert.deepEqual(pressed(after, "[data-set]").map(b => b.dataset.set), ["first36"]);
  assert.deepEqual(pressed(after, "#controls [data-value]").map(b => b.dataset.value),
    ["test", "name", "symbol", "clue", "type", "shuffled", "25", "false"]);
});

test("a saved mode or set that no longer exists, or unreadable settings, still open to Explore", t => {
  for (const savedRaw of [{ "wb.periodic.settings": '{"mode":"karaoke","set":"row99"}' }, { "wb.periodic.settings": "{oops" }, {}]) {
    const page = openPage("games/periodic-table/index.html", { t, savedRaw });
    assert.deepEqual(page.errors, []);
    assert.deepEqual(pressed(page, '[data-key="mode"]').map(b => b.dataset.value), ["explore"]);
    assert.equal(pressed(page, "[data-set]").length, 1);
    assert.equal(selected(page), "Lithium");
  }
});

test("other damaged settings don't stop the page from opening", t => {
  for (const damage of [{ at: 500 }, { color: "sparkles" }, { mode: "learn", asks: "name" }, { mode: "learn", asks: null }, { mode: "learn", asks: ["smell"] }]) {
    const page = open(t, damage);
    assert.deepEqual(page.errors.map(e => e.message), [], JSON.stringify(damage));
    assert.notEqual(selected(page), "");
    if (damage.mode) assert.ok(pressed(page, '[data-key="asks"]').length > 0, "at least one kind of question is on");
  }
  const test = open(t, { mode: "test", order: "shuffled", count: "lots" });
  test.click("[data-start]");
  assert.ok(test.$("[data-choice]"), "a test with an unknown length still asks questions");
});

test("damaged progress doesn't stop the page from opening", t => {
  for (const damaged of [null, 5, "oops", [500]]) {
    const saved = { "wb.periodic.misses": damaged, "wb.periodic.memory": damaged, "wb.periodic.bests": damaged };
    const page = open(t, { mode: "test" }, saved);
    page.click("[data-start]");
    page.click("[data-choice]");
    assert.deepEqual(page.errors.map(e => e.message), [], JSON.stringify(damaged));
  }
});

test("a link such as index.html#26 opens on that element, whatever was saved", t => {
  for (const [n, name] of [[1, "Hydrogen"], [26, "Iron"], [92, "Uranium"]]) {
    const page = openPage("games/periodic-table/index.html", { t, hash: `#${n}`, saved: { "wb.periodic.settings": { mode: "test", set: "noble" } } });
    assert.equal(selected(page), name);
    assert.equal(page.$(".tile.selected").dataset.n, String(n));
    assert.ok(highlighted(page).includes(n), "its row is the one picked");
  }
});
