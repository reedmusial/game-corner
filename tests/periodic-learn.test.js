const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const HOUR = 36e5, DAY = 24 * HOUR;
const START = Date.parse("2026-01-15T12:00:00Z");
const ROW2 = [3, 4, 5, 6, 7, 8, 9, 10];

// Opens the page in Learn mode. `memory` and `misses` are what was saved on an earlier visit.
function openLearn(t, { set = "row2", asks = ["name"], memory, misses, ...options } = {}) {
  const saved = { "wb.periodic.settings": { mode: "learn", set, asks, answer: "pick" } };
  if (memory) saved["wb.periodic.memory"] = memory;
  if (misses) saved["wb.periodic.misses"] = misses;
  return openPage("games/periodic-table/index.html", { saved, now: START, t, ...options });
}
const start = page => page.click("[data-start]");

// Saved memory for some elements, all alike.
const remembered = (numbers, { ask = "name", box = 0, due = START } = {}) =>
  Object.fromEntries(numbers.map(n => [`${ask}:${n}`, { box, due, seen: box + 1, right: box }]));

const isIntro = page => !!page.$("[data-ready]");
const isCaughtUp = page => !!page.$("[data-extra]");
const isQuestion = page => !!page.$("[data-choice]:not(:disabled)");

// The question on screen: which element, and which kind. "Fe" asks for a name, "Iron" for a symbol.
function question(page) {
  assert.ok(isQuestion(page), "expected a question on screen");
  const title = page.$("#prompt h2").textContent;
  const e = page.window.ELEMENTS.find(e => e.symbol === title || e.name === title);
  return { n: e.n, ask: title === e.symbol ? "name" : "symbol" };
}

// Answers the question on screen, then moves to whatever comes next.
function answer(page, ok) {
  const { n } = question(page);
  page.click(ok ? `[data-choice="${n}"]` : `[data-choice]:not([data-choice="${n}"])`);
  if (ok) page.tick(1000); else page.click("[data-next]");
}

// Reads past an introduction, if there is one, to the question behind it.
function toQuestion(page) {
  if (isIntro(page)) page.click("[data-ready]");
  return question(page);
}

const known = (page, set) => page.$(`[data-set="${set}"]`).textContent.match(/(\d+)\/\d+/)[1];

// ---------- meeting elements ----------

test("a new element is introduced once, before its first question", t => {
  const page = openLearn(t, { set: "row1" });
  start(page);
  assert.ok(isIntro(page));
  assert.match(page.$("#prompt").textContent, /Hydrogen/);
  assert.ok(!page.$("[data-choice]"));

  page.click("[data-ready]");
  assert.equal(question(page).n, 1);
  const tile = page.$('[data-n="1"]');   // blank while it's being asked, so the table doesn't give it away
  assert.equal(tile.textContent, "");
  assert.doesNotMatch(tile.getAttribute("aria-label"), /Hydrogen/);

  // Play on until hydrogen comes back: it's asked straight away this time.
  const introduced = [];
  answer(page, false);
  for (let i = 0; i < 6; i++) {
    if (isIntro(page)) introduced.push(page.$("#prompt h2").textContent);
    toQuestion(page);
    answer(page, false);
  }
  assert.deepEqual(introduced, ["Helium"]);
});

test("no new elements while plenty are still being learned", t => {
  const page = openLearn(t, { set: "first20", memory: remembered([1, 2, 3, 4, 5, 6, 7]) });
  start(page);
  let questions = 0;
  while (!isIntro(page) && questions < 30) { answer(page, true); questions++; }
  // Each of the seven needs two right answers, so none is learned before every one has been asked.
  assert.ok(questions >= 7, `a new element came after ${questions} questions`);
  assert.ok(isIntro(page), "new ones come once most of these are known");
});

// ---------- the boxes ----------

test("each right answer on a due element makes the next wait longer, up to 21 days", t => {
  const waits = [10 * 6e4, DAY, 3 * DAY, 7 * DAY, 21 * DAY, 21 * DAY];
  let now = START, memory;
  // Each visit is a fresh page, opened with what the last one saved at the moment the element is due again.
  waits.forEach((wait, i) => {
    const page = openLearn(t, { set: "misses", misses: [26], memory, now });
    start(page);
    assert.equal(isIntro(page), i === 0, "introduced on the first visit only");
    toQuestion(page);
    page.click('[data-choice="26"]');
    memory = page.saved("wb.periodic.memory");
    assert.equal(memory["name:26"].box, Math.min(5, i + 1), `box after right answer ${i + 1}`);
    assert.equal(memory["name:26"].due - now, wait, `wait after right answer ${i + 1}`);
    now = memory["name:26"].due;
  });
});

test("an element is known after two right answers in a row, not two in total", t => {
  const page = openLearn(t, { set: "misses", misses: [26] });   // a set of one, so it's asked every time
  start(page);
  toQuestion(page);
  for (const [ok, count] of [[true, "0"], [false, "0"], [true, "0"], [true, "1"]]) {
    answer(page, ok);
    assert.equal(known(page, "misses"), count);
  }
});

test("Keep practicing carries on, but doesn't lengthen the wait of a known element", t => {
  const due = START + 2 * DAY, memory = remembered([26], { box: 3, due });
  const page = openLearn(t, { set: "misses", misses: [26], memory });
  start(page);
  assert.ok(isCaughtUp(page));
  page.click("[data-extra]");
  for (let i = 0; i < 3; i++) answer(page, true);
  assert.ok(isQuestion(page));
  const after = page.saved("wb.periodic.memory")["name:26"];
  assert.equal(after.box, 3);
  assert.equal(after.due, due);
  assert.equal(after.seen, memory["name:26"].seen + 3);
});

test("missing a known element takes it off the known count and makes it due now", t => {
  const page = openLearn(t, { set: "row1", memory: { ...remembered([1], { box: 4 }), ...remembered([2], { box: 4, due: START + DAY }) } });
  assert.equal(known(page, "row1"), "2");
  start(page);
  assert.equal(question(page).n, 1);
  page.click('[data-choice]:not([data-choice="1"])');
  assert.equal(known(page, "row1"), "1");
  const { box, due } = page.saved("wb.periodic.memory")["name:1"];
  assert.ok(box < 2);
  assert.ok(due <= page.now());
});

test("a missed element takes two right answers in a row to be known again, however well it was known", t => {
  for (const box of [2, 5]) {
    const page = openLearn(t, { set: "misses", misses: [26], memory: remembered([26], { box }) });
    assert.equal(known(page, "misses"), "1");
    start(page);
    for (const [ok, count] of [[false, "0"], [true, "0"], [true, "1"]]) {
      answer(page, ok);
      assert.equal(known(page, "misses"), count);
    }
  }
});

test("the known count needs every kind of question that's switched on", t => {
  const memory = {
    ...remembered([3, 4], { box: 2 }), ...remembered([3], { ask: "symbol", box: 5 }), ...remembered([4], { ask: "symbol", box: 1 })
  };
  const page = openLearn(t, { asks: ["name", "symbol"], memory });
  assert.equal(known(page, "row2"), "1");
  page.click('[data-key="asks"][data-value="symbol"]');   // leaves names only
  assert.equal(known(page, "row2"), "2");
});

// ---------- what comes next ----------

test("a missed question comes back after two others", t => {
  const memory = { ...remembered(ROW2), ...remembered(ROW2, { ask: "symbol" }) };
  const page = openLearn(t, { asks: ["name", "symbol"], memory });
  start(page);
  const missed = question(page);
  answer(page, false);
  for (let i = 0; i < 2; i++) {
    assert.notEqual(question(page).n, missed.n);
    answer(page, true);
  }
  assert.deepEqual(question(page), missed);
});

test("due reviews come before new elements, and ones that aren't due stay out", t => {
  const memory = { ...remembered([5, 10], { box: 2 }), ...remembered([7], { box: 2, due: START + DAY }) };
  for (const seed of [1, 2, 3]) {
    const page = openLearn(t, { memory, seed });
    start(page);
    const first = question(page).n;
    answer(page, true);
    const second = question(page).n;
    answer(page, true);
    assert.deepEqual([first, second].sort((a, b) => a - b), [5, 10]);
    assert.ok(isIntro(page), "a new element comes once the reviews are done");
  }
});

test("the same element isn't asked twice running", t => {
  // With Keep practicing on, every element in the set is always available.
  for (const [set, numbers] of [["row1", [1, 2]], ["row2", ROW2]]) {
    const page = openLearn(t, { set, memory: remembered(numbers, { box: 2, due: START + DAY }) });
    start(page);
    page.click("[data-extra]");
    let last = null;
    for (let i = 0; i < 30; i++) {
      const { n } = question(page);
      assert.notEqual(n, last, `question ${i + 1} in ${set}`);
      last = n;
      answer(page, set === "row1" || i % 3 !== 0);
    }
  }
});

// ---------- caught up ----------

test("when nothing is due, it says so and how long to wait", t => {
  for (const [wait, message] of [[20 * 6e4, /\b1 hour\b/], [5 * HOUR, /\b5 hours\b/], [3 * DAY, /\b3 days\b/]]) {
    const memory = { ...remembered([1], { box: 3, due: START + wait }), ...remembered([2], { box: 5, due: START + 20 * DAY }) };
    const page = openLearn(t, { set: "row1", memory });
    start(page);
    assert.ok(isCaughtUp(page));
    assert.ok(!isQuestion(page));
    assert.match(page.$("#note").textContent, message);
  }
});

// ---------- damaged or blocked storage ----------

test("Learn still works when saved progress is damaged or can't be saved", t => {
  const damaged = openLearn(t, { set: "row1", savedRaw: { "wb.periodic.memory": '{"name:1":{"box"' } });
  const blocked = openLearn(t, { storageBlocked: true });   // opens on Explore, since no options could be read
  blocked.click('[data-key="mode"][data-value="learn"]');
  for (const page of [damaged, blocked]) {
    start(page);
    toQuestion(page);
    answer(page, true);
    toQuestion(page);
    assert.deepEqual(page.errors, []);
  }
});

// ---------- phones ----------

function setHidden(page, hidden) {
  Object.defineProperty(page.document, "hidden", { value: hidden, configurable: true });
  page.fire(page.document, "visibilitychange");
}

test("a miss in a two-element set isn't asked twice running", t => {
  const page = openLearn(t, { set: "row1", memory: remembered([1, 2]) });
  start(page);
  const asked = [];
  for (const ok of [false, true, true, true]) {
    asked.push(question(page).n);
    answer(page, ok);
    if (isCaughtUp(page)) break;
  }
  asked.forEach((n, i) => assert.notEqual(n, asked[i - 1], `asked ${asked.join(", ")}`));
});

test("the clock waits while there's nothing to ask, and Keep practicing starts it again", t => {
  const page = openLearn(t, { set: "row1", memory: { ...remembered([1], { box: 2 }), ...remembered([2], { box: 2, due: START + DAY }) } });
  const time = () => page.$("#time").textContent;
  start(page);
  page.tick(9000);
  answer(page, true);
  assert.ok(isCaughtUp(page));
  const stopped = time();
  page.tick(60000);
  setHidden(page, true);
  page.tick(60000);
  setHidden(page, false);   // coming back to the tab isn't a reason to start counting
  page.tick(60000);
  assert.equal(time(), stopped);

  page.click("[data-extra]");
  page.tick(60000);
  assert.equal(time(), stopped.replace("0:", "1:"));
});
