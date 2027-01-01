const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const START = Date.parse("2026-01-15T12:00:00Z");

// Opens the page in Sprint mode with a round already running, unless `begin` is false.
function openSprint(t, { set = "row1", asks = ["name"], order = "inorder", saved = {}, begin = true, ...options } = {}) {
  const page = openPage("games/periodic-table/index.html", {
    saved: { "wb.periodic.settings": { mode: "sprint", set, asks, answer: "pick", order }, ...saved }, now: START, t, ...options
  });
  if (begin) page.click("[data-start]");
  return page;
}

const isQuestion = page => !!page.$("[data-choice]:not(:disabled)");
const isOver = page => !!page.$("[data-start]") && /\d+ right/.test(page.$("#prompt").textContent);

const time = page => page.$("#time").textContent;
const bests = page => Object.values(page.saved("wb.periodic.bests") || {});

// The atomic number being asked about, read from the prompt.
function asked(page) {
  assert.ok(isQuestion(page), "expected a question on screen");
  const title = page.$("#prompt h2").textContent;
  return page.window.ELEMENTS.find(e => e.symbol === title || e.name === title).n;
}
const pick = (page, ok) => page.click(ok ? `[data-choice="${asked(page)}"]` : `[data-choice]:not([data-choice="${asked(page)}"])`);

// Plays a whole round from a running start: some right answers, some wrong ones, then waits for the end.
function playOut(page, right, wrong = 0) {
  for (let i = 0; i < right + wrong; i++) { pick(page, i < right); page.tick(2000); }
  page.tick(60000);
  assert.ok(isOver(page));
}

// ---------- the clock ----------

test("the clock counts down from 1:00 to 0:00, where the round ends, and Restart gives a full minute", t => {
  const page = openSprint(t, { begin: false });
  assert.equal(time(page), "1:00");
  page.click("[data-start]");
  pick(page, true);
  page.tick(40000);
  page.click("#restart");

  assert.equal(time(page), "1:00");
  for (let left = 59; left > 0; left--) {
    page.tick(1000);
    assert.equal(time(page), `0:${String(left).padStart(2, "0")}`);
    assert.ok(isQuestion(page));
  }
  page.tick(800);
  assert.equal(time(page), "0:01", "0:00 only shows once the round is over");
  page.tick(200);
  assert.equal(time(page), "0:00");
  assert.ok(isOver(page));
  assert.match(page.$("#prompt").textContent, /0 right/);

  page.tick(30000);
  assert.equal(time(page), "0:00");
  assert.ok(isOver(page));
});

test("right and wrong answers both move on by themselves, a wrong one more slowly", t => {
  const page = openSprint(t);
  pick(page, true);
  page.tick(300);
  assert.ok(!isQuestion(page));
  for (const key of ["1", "2", "3", "4"]) page.key(page.document.body, key);   // too late to answer again
  assert.equal(page.saved("wb.periodic.memory")["name:1"].seen, 1);
  page.tick(500);
  assert.equal(asked(page), 2);

  pick(page, false);
  page.tick(800);
  assert.ok(!isQuestion(page), "the right answer stays up long enough to read");
  assert.match(page.$("#prompt").textContent, /Helium/);
  page.tick(1000);
  assert.ok(isQuestion(page));
});

test("once time runs out, nothing more is asked or counted", t => {
  const page = openSprint(t, { asks: ["place"] });
  page.tick(59800);
  page.click('[data-n="1"]');   // the next question is still on its way when the round ends
  page.click('[data-n="1"]');   // a double click counts once
  page.tick(200);
  assert.ok(isOver(page));
  const memory = page.saved("wb.periodic.memory");
  page.tick(5000);
  page.click('[data-n="2"]');   // the place it would have asked for next
  assert.ok(isOver(page));
  assert.ok(!page.$("[data-skip]"));
  assert.match(page.$("#prompt").textContent, /1 right/);
  assert.deepEqual(page.saved("wb.periodic.memory"), memory);
  assert.equal(page.waiting(), 0);
});

// ---------- which element comes next ----------

test("in order goes back to the start of the set after the last element", t => {
  const page = openSprint(t, { set: "row2" });
  const seen = [];
  for (let i = 0; i < 10; i++) { seen.push(asked(page)); pick(page, true); page.tick(1000); }
  assert.deepEqual(seen, [3, 4, 5, 6, 7, 8, 9, 10, 3, 4]);
});

test("shuffled doesn't repeat any of the last five elements, or as many as the set allows", t => {
  const misses = { "wb.periodic.misses": [26] };
  for (const [set, size, gap] of [["row2", 8, 5], ["row1", 2, 1], ["misses", 1, 0]]) {
    const page = openSprint(t, { set, order: "shuffled", saved: misses });
    const seen = [];
    for (let i = 0; i < 40; i++) { seen.push(asked(page)); pick(page, true); page.tick(600); }
    seen.forEach((n, i) => assert.ok(!seen.slice(Math.max(0, i - gap), i).includes(n), `question ${i + 1} in ${seen.join(" ")}`));
    assert.equal(new Set(seen).size, size);
    if (set === "row2") assert.notDeepEqual(seen.slice(0, 8), [3, 4, 5, 6, 7, 8, 9, 10]);
  }
});

test("it asks the kind of question you're weakest on, and the answer counts toward learning", t => {
  const memory = { "name:1": { box: 3, due: START + 1e9, seen: 3, right: 3 }, "symbol:1": { box: 1, due: START, seen: 1, right: 1 } };
  for (const seed of [1, 2, 3, 4]) {
    const page = openSprint(t, { asks: ["name", "symbol"], seed, saved: { "wb.periodic.memory": memory } });
    assert.equal(page.$("#prompt h2").textContent, "Hydrogen");   // shows the name, so it wants the symbol
    pick(page, true);
    assert.equal(page.saved("wb.periodic.memory")["symbol:1"].box, 2);
  }
});

// ---------- results ----------

test("the best score is replaced only by a higher one", t => {
  const page = openSprint(t);
  playOut(page, 0, 1);
  assert.deepEqual(bests(page), [], "a round with nothing right isn't a best score");

  for (const [right, wrong, best] of [[2, 0, 2], [1, 0, 2], [2, 1, 2], [3, 1, 3]]) {
    page.click("[data-start]");
    playOut(page, right, wrong);
    assert.equal(bests(page).length, 1);
    assert.equal(bests(page)[0].score, best);
    if (right === 2) assert.equal(bests(page)[0].of, 2, "a tie keeps the earlier result");
  }
});

test("the elements missed become the Last misses set, and a clean round leaves it alone", t => {
  const page = openSprint(t, { set: "row2" });
  pick(page, true); page.tick(1000);
  pick(page, false); page.tick(2000);
  pick(page, false);
  page.tick(60000);
  assert.deepEqual(page.saved("wb.periodic.misses"), [4, 5]);

  page.click("[data-start]");
  playOut(page, 2);
  assert.deepEqual(page.saved("wb.periodic.misses"), [4, 5]);
});

// ---------- leaving a round ----------

test("changing the set, the mode or an option mid-round stops the round for good", t => {
  for (const button of ['[data-set="row2"]', '[data-key="mode"][data-value="learn"]', '[data-key="asks"][data-value="symbol"]']) {
    const page = openSprint(t);
    pick(page, false);   // leaves the next question on its way
    page.click(button);
    page.click('#leave [value="end"]');
    assert.equal(page.waiting(), 0, `timers left after ${button}`);
    page.tick(120000);
    assert.ok(page.$("[data-start]"));
    assert.ok(!isOver(page));
    assert.equal(page.saved("wb.periodic.bests"), undefined);
    assert.equal(page.saved("wb.periodic.misses"), undefined);
    assert.deepEqual(page.errors, []);
  }
});

// ---------- sound ----------

test("right and wrong answers sound different, and nothing plays with sound off", t => {
  const play = saved => {
    const page = openSprint(t, { saved });
    pick(page, true);
    const right = page.sounds.splice(0);
    page.tick(1000);
    pick(page, false);
    return [right, page.sounds];
  };
  const [right, wrong] = play({});
  assert.ok(right.length > 0);
  assert.ok(wrong.length > 0);
  assert.notDeepEqual(right, wrong);
  assert.deepEqual(play({ "wb.look": { sound: false } }), [[], []]);
});

test("a browser that can't play sound can still play the game", t => {
  const missing = window => { delete window.AudioContext; };
  const refused = window => { window.AudioContext = class { constructor() { throw new Error("no audio device"); } }; };
  for (const before of [missing, refused]) {
    const page = openSprint(t, { before });
    pick(page, true); page.tick(1000);
    pick(page, false); page.tick(2000);
    assert.ok(isQuestion(page));
    assert.deepEqual(page.errors, []);
  }
});

// ---------- phones ----------

function setHidden(page, hidden) {
  Object.defineProperty(page.document, "hidden", { value: hidden, configurable: true });
  page.fire(page.document, "visibilitychange");
}

test("the clock waits while the page is out of sight", t => {
  const page = openSprint(t);
  page.tick(10000);
  setHidden(page, true);
  page.tick(120000);
  setHidden(page, false);
  assert.equal(time(page), "0:50");
  page.tick(49000);
  assert.ok(isQuestion(page));
  page.tick(1000);
  assert.ok(isOver(page));
});
