const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const ROW2 = ["Lithium", "Beryllium", "Boron", "Carbon", "Nitrogen", "Oxygen", "Fluorine", "Neon"];

// Opens the page in Fill mode with a round already running.
function openFill(t, { set = "row2", saved = {} } = {}) {
  const page = openPage("games/periodic-table/index.html", { saved: { "wb.periodic.settings": { mode: "fill", set }, ...saved }, t });
  page.click("[data-start]");
  return page;
}

// Types into the box one letter at a time, the way a player would. Names are checked at every letter.
function typeOut(page, text) {
  for (const letter of text) page.type("#fill", page.$("#fill").value + letter);
}
const enter = page => page.key("#fill", "Enter");
const found = page => page.$("#found").textContent;
const message = page => page.$("#note").textContent;
const best = page => Object.values(page.saved("wb.periodic.bests") || {})[0];

// The atomic numbers of the tiles that show their element.
const lit = page => page.$$("#board [data-n]").filter(tile => tile.textContent).map(tile => +tile.dataset.n);

// ---------- naming elements ----------

test("the table starts empty, and names light their tiles in any order and any case", t => {
  const page = openFill(t);
  assert.deepEqual(lit(page), []);
  typeOut(page, "Neon");
  assert.deepEqual(lit(page), [10]);
  assert.match(page.$('[data-n="10"]').getAttribute("aria-label"), /Neon/);
  assert.equal(page.$("#fill").value, "");
  assert.equal(found(page), "1");
  for (const name of ["LITHIUM", " cArBoN"]) typeOut(page, name);
  assert.deepEqual(lit(page), [3, 6, 10]);
  assert.equal(found(page), "3");
});

test("every element can be typed letter by letter without another name getting in the way", t => {
  const page = openFill(t, { set: "all" });
  const names = page.window.ELEMENTS.map(e => e.name);
  names.forEach((name, i) => {
    typeOut(page, name);
    if (i < names.length - 1) {
      assert.equal(page.$("#fill").value, "", `${name} should be accepted at its last letter`);
      assert.equal(found(page), String(i + 1), `after typing ${name}`);
    }
  });
  assert.match(page.$("#prompt").textContent, /118\/118/);
});

test("names already given or outside the set get a message and don't count", t => {
  const page = openFill(t);
  typeOut(page, "Carbon");
  typeOut(page, "Boron");
  for (const name of ["Carbon", "Iron"]) {
    typeOut(page, name);
    assert.match(message(page), new RegExp(name));
    assert.equal(page.$("#fill").value, "");
    assert.equal(found(page), "2");
    assert.deepEqual(lit(page), [5, 6]);
  }
});

test("an unknown name brings a message only on Enter, and stays in the box to be fixed", t => {
  const page = openFill(t);
  page.type("#fill", "  ");
  enter(page);
  assert.equal(message(page), "", "an empty box isn't a wrong name");
  page.type("#fill", "");
  typeOut(page, "Carbom");
  assert.equal(message(page), "");
  enter(page);
  assert.notEqual(message(page), "");
  assert.equal(page.$("#fill").value, "Carbom");
  assert.equal(found(page), "0");
  page.type("#fill", "Carbon");
  assert.equal(found(page), "1");
});

test("a word JavaScript itself uses is just another wrong name", t => {
  const page = openFill(t);
  page.type("#fill", "constructor");
  enter(page);
  assert.equal(page.errors.length, 0);
  assert.notEqual(message(page), "");
  assert.equal(found(page), "0");
});

// ---------- ending a round ----------

test("naming the whole set ends the round and stops the clock", t => {
  const page = openFill(t);
  page.tick(65000);
  ROW2.forEach(name => typeOut(page, name));
  assert.ok(!page.$("#fill"));
  assert.ok(page.$("[data-start]"));
  assert.match(page.$("#prompt").textContent, /8\/8/);
  assert.deepEqual([best(page).score, best(page).of, best(page).ms], [8, 8, 65000]);
  assert.equal(page.saved("wb.periodic.misses"), undefined);

  page.tick(10000);
  assert.equal(page.$("#time").textContent, "1:05");
  assert.equal(page.waiting(), 0);
});

test("Finish ends the round early and saves what was missed, ready to learn", t => {
  const page = openFill(t);
  ["Neon", "Lithium", "Oxygen"].forEach(name => typeOut(page, name));
  page.click("[data-giveup]");
  assert.match(page.$("#prompt").textContent, /3\/8/);
  assert.deepEqual(page.saved("wb.periodic.misses"), [4, 5, 6, 7, 9]);
  assert.equal(lit(page).length, 118);
  assert.equal(page.waiting(), 0);

  page.click("[data-practice]");
  assert.equal(page.saved("wb.periodic.settings").mode, "learn");
  assert.match(page.$('[data-set="misses"]').textContent, /0\/5/);
  assert.match(page.$("#prompt").textContent, /Beryllium/);   // the first one missed, with no Start button to press
});

test("the best result goes by score first, then by time", t => {
  const page = openFill(t);
  page.click("[data-giveup]");
  assert.equal(best(page), undefined, "naming nothing isn't a best result");
  page.click("[data-start]");

  const rounds = [
    { names: 3, ms: 30000, best: [3, 30000] },
    { names: 3, ms: 40000, best: [3, 30000] },   // same score, slower
    { names: 2, ms: 5000, best: [3, 30000] },    // faster, but a lower score
    { names: 3, ms: 20000, best: [3, 20000] },   // same score, faster
    { names: 4, ms: 90000, best: [4, 90000] }    // slower, but a higher score
  ];
  for (const round of rounds) {
    page.tick(round.ms);
    ROW2.slice(0, round.names).forEach(name => typeOut(page, name));
    page.click("[data-giveup]");
    assert.deepEqual([best(page).score, best(page).ms], round.best, `after ${round.names} in ${round.ms} ms`);
    page.click("[data-start]");
  }
});

test("leaving mid-round stops the clock and saves nothing", t => {
  const page = openFill(t);
  typeOut(page, "Neon");
  page.click('[data-set="row1"]');
  page.click('#leave [value="end"]');
  assert.equal(page.waiting(), 0);
  assert.equal(best(page), undefined);
  assert.equal(page.saved("wb.periodic.misses"), undefined);

  // The next round starts from nothing, on the new set.
  page.click("[data-start]");
  assert.deepEqual(lit(page), []);
  assert.equal(found(page), "0");
  typeOut(page, "Helium");
  assert.equal(found(page), "1");
});

// ---------- phones ----------

test("finishing without naming any keeps the old misses", t => {
  const page = openFill(t, { saved: { "wb.periodic.misses": [26, 27] } });
  page.click("[data-giveup]");
  assert.match(page.$("#prompt").textContent, /0\/8/);
  assert.deepEqual(page.saved("wb.periodic.misses"), [26, 27]);
  assert.ok(!page.$("[data-practice]"));
});

test("a score on the Last misses set isn't kept as a best, since the set keeps changing", t => {
  const page = openFill(t, { set: "misses", saved: { "wb.periodic.misses": [3, 4] } });
  for (const name of ["Lithium", "Beryllium"]) typeOut(page, name);
  assert.match(page.$("#prompt").textContent, /2\/2/);
  assert.equal(best(page), undefined);
});
