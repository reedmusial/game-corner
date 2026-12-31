const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { openPage, ROOT } = require("./helpers/page.js");

// The lists as the pages see them, copied out so nothing here can change them.
function read(file, ...names) {
  const page = openPage(file);
  const lists = names.map(name => JSON.parse(JSON.stringify(page.window[name])));
  page.close();
  return lists;
}
const [ELEMENTS, FAMILIES, SYMBOL_STORIES] = read("games/periodic-table/index.html", "ELEMENTS", "FAMILIES", "SYMBOL_STORIES");
const [GAMES, SECTIONS] = read("index.html", "GAMES", "SECTIONS");

const symbols = list => list.map(e => e.symbol).sort();
const repeated = list => list.filter((item, i) => list.indexOf(item) !== i);

// Capital letters have to match too: they don't matter on a Mac, but they do on the live site.
const onDisk = file => file.split("/").every((name, i, parts) => {
  const folder = path.join(ROOT, ...parts.slice(0, i));
  return fs.existsSync(folder) && fs.readdirSync(folder).includes(name);
});

// ---------- elements ----------

test("there are 118 elements in order, each with its own symbol, name and clue", () => {
  assert.deepEqual(ELEMENTS.map(e => e.n), Array.from({ length: 118 }, (_, i) => i + 1));
  for (const e of ELEMENTS) {
    assert.match(e.symbol, /^[A-Z][a-z]?$/, `element ${e.n}`);
    assert.match(e.name, /^[A-Z][a-z]+$/, `element ${e.n}`);
    assert.ok(e.clue && e.clue.trim(), `${e.name} has no clue`);
  }
  for (const field of ["symbol", "name", "clue"]) assert.deepEqual(repeated(ELEMENTS.map(e => e[field])), [], field);
});

test("no clue gives away its element's name", () => {
  const giveaways = ELEMENTS.filter(e => new RegExp(`\\b${e.name}\\b`, "i").test(e.clue));
  assert.deepEqual(giveaways.map(e => e.name), []);
});

test("the right elements are gases and liquids at room temperature", () => {
  for (const e of ELEMENTS) assert.ok(["solid", "liquid", "gas", "unknown"].includes(e.state), `${e.name}: ${e.state}`);
  assert.deepEqual(symbols(ELEMENTS.filter(e => e.state === "gas")), ["Ar", "Cl", "F", "H", "He", "Kr", "N", "Ne", "O", "Rn", "Xe"]);
  assert.deepEqual(symbols(ELEMENTS.filter(e => e.state === "liquid")), ["Br", "Hg"]);
});

test("masses are believable, and in brackets only for elements with no stable form", () => {
  // Technetium, promethium and everything from polonium up, apart from three that last long enough to have a standard mass.
  const unstable = n => n === 43 || n === 61 || (n >= 84 && ![90, 91, 92].includes(n));
  for (const e of ELEMENTS) {
    assert.match(e.mass, unstable(e.n) ? /^\[\d+\]$/ : /^\d+\.\d+$/, e.name);
    // Past hydrogen, a nucleus has at least as many neutrons as protons, and never many more than 1.6 times as many.
    const perProton = parseFloat(e.mass.replace("[", "")) / e.n;
    if (e.n > 1) assert.ok(perProton > 1.99 && perProton < 2.65, `${e.name}: ${e.mass}`);
  }
});

test("symbol stories cover exactly the elements whose symbol doesn't come from the English name", () => {
  // A symbol comes from the name if it starts with the same letter and any second letter appears later on.
  const fromName = e => e.symbol[0] === e.name[0] && (!e.symbol[1] || e.name.slice(1).includes(e.symbol[1]));
  assert.deepEqual(Object.keys(SYMBOL_STORIES).map(Number), ELEMENTS.filter(e => !fromName(e)).map(e => e.n));
  for (const [n, story] of Object.entries(SYMBOL_STORIES)) {
    assert.ok(story.startsWith(ELEMENTS[n - 1].symbol + " "), `the story for ${ELEMENTS[n - 1].name} is about something else: ${story}`);
  }
});

// ---------- the chart ----------

test("elements land in the right place on the chart, with none on top of another", () => {
  // The lanthanide and actinide rows are drawn below the chart, in rows 9 and 10, and have no group.
  const expected = {
    H: [1, 1, "s", 1, 1],
    He: [1, 18, "s", 1, 18],
    Be: [2, 2, "s", 2, 2],
    B: [2, 13, "p", 2, 13],
    Al: [3, 13, "p", 3, 13],
    Sc: [4, 3, "d", 4, 3],
    Zn: [4, 12, "d", 4, 12],
    Xe: [5, 18, "p", 5, 18],
    Ba: [6, 2, "s", 6, 2],
    La: [6, null, "f", 9, 3],
    Yb: [6, null, "f", 9, 16],
    Lu: [6, null, "d", 9, 17],
    Hf: [6, 4, "d", 6, 4],
    Ac: [7, null, "f", 10, 3],
    Lr: [7, null, "d", 10, 17],
    Rf: [7, 4, "d", 7, 4],
    Og: [7, 18, "p", 7, 18]
  };
  for (const [symbol, spot] of Object.entries(expected)) {
    const e = ELEMENTS.find(x => x.symbol === symbol);
    assert.deepEqual([e.period, e.group, e.block, e.row, e.col], spot, symbol);
  }
  assert.deepEqual(repeated(ELEMENTS.map(e => `row ${e.row}, column ${e.col}`)), []);
});

test("every family has a name and sits in its own part of the chart", () => {
  assert.deepEqual([...new Set(ELEMENTS.map(e => e.family))].sort(), Object.keys(FAMILIES).sort());
  for (const [id, name] of Object.entries(FAMILIES)) assert.ok(name.trim(), id);
  const where = {
    alkali: e => e.group === 1 && e.symbol !== "H",
    alkaline: e => e.group === 2,
    transition: e => e.group >= 3 && e.group <= 12,
    halogen: e => e.group === 17,
    noble: e => e.group === 18,
    lanthanide: e => e.row === 9,
    actinide: e => e.row === 10
  };
  for (const [family, belongs] of Object.entries(where)) {
    assert.deepEqual(symbols(ELEMENTS.filter(e => e.family === family)), symbols(ELEMENTS.filter(belongs)), family);
  }
});

// ---------- the list of games ----------

test("every game has an id, title and blurb, and no id is used twice", () => {
  assert.ok(GAMES.length > 0);
  for (const g of GAMES) {
    assert.match(g.id, /^[a-z0-9-]+$/);
    assert.ok(g.title && g.title.trim(), `${g.id} has no title`);
    assert.ok(g.blurb && g.blurb.trim(), `${g.id} has no blurb`);
    assert.ok(SECTIONS.some(s => s.id === g.section), `${g.id} isn't in a real section`);
  }
  assert.deepEqual(repeated(GAMES.map(g => g.id)), []);
  assert.deepEqual(repeated(SECTIONS.map(s => s.id)), []);
});

test("every game opens a website or a file that exists, and its cover picture exists", () => {
  for (const g of GAMES) {
    assert.ok(!(g.url && g.page), `${g.id} has both a url and a page`);
    if (g.url) assert.match(new URL(g.url).protocol, /^https?:$/, g.id);
    else assert.ok(onDisk(g.page || `games/${g.id}/game.js`), `${g.id}: its file is missing`);
    if (g.cover) assert.ok(onDisk(g.cover), `${g.id}: ${g.cover} is missing`);
  }
});
