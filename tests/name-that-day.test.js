// Name That Day: the trick itself, the lessons, practice with hints, the sprint and Any date.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const NOON = "2027-03-10T12:00:00";
const open = (t, { settings = {}, saved = {}, ...options } = {}) =>
  openPage("games/name-that-day/index.html", { t, now: NOON, saved: { "wb.days.settings": settings, ...saved }, ...options });
const text = el => el.textContent.replace(/\s+/g, " ").trim();
const title = page => text(page.$("#stage h2"));

// The answer to the question on screen, worked out here with the real calendar instead of the game's own trick.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CODES = [0, 3, 3, 6, 1, 4, 6, 2, 5, 0, 3, 5];
const realDay = date => { const [, m, d, y] = date.match(/^(\w+) (\d+), (\d+)$/); return new Date(Date.UTC(+y, MONTHS.indexOf(m), +d)).getUTCDay(); };
function answer(page) {
  const asked = title(page), label = text(page.$(".asking"));
  if (/^Which day/.test(label)) return +asked % 7;
  if (/^What’s the code/.test(label)) return CODES[MONTHS.indexOf(asked)];
  if (/^What’s the year code/.test(label)) { const n = +asked.slice(1); return (n + Math.floor(n / 4)) % 7; }
  if (/^Year and century/.test(label)) { const n = +asked % 100; return (n + Math.floor(n / 4) + 6) % 7; }
  if (/^Take away 1/.test(label)) { const y = +asked.slice(-4); return /^(January|February)/.test(asked) && new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1 ? 1 : 0; }
  return realDay(asked);
}
const reply = (page, ok) => page.click(ok ? `[data-answer="${answer(page)}"]` : `[data-answer]:not([data-answer="${answer(page)}"])`);
const asking = page => !!page.$("[data-answer]:not(:disabled)");

// ---------- the trick ----------

test("the trick gives the right weekday for every day from 1800 to 2199", t => {
  const { solve } = open(t).window.Trick;
  let checked = 0;
  for (let time = Date.UTC(1800, 0, 1); time <= Date.UTC(2199, 11, 31); time += 864e5) {
    const d = new Date(time), s = solve(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    if (s.weekday !== d.getUTCDay() || s.total < 0) assert.fail(d.toISOString().slice(0, 10));
    checked++;
  }
  assert.equal(checked, 146097);
});

// ---------- learn ----------

test("every lesson can be finished, leads to the next one and stays finished", t => {
  const page = open(t);
  for (let i = 0; i < 6; i++) {
    assert.match(text(page.$("#stage .label")), new RegExp(`^Step ${i + 1} of 6`));
    page.click("[data-drill]");
    for (let n = 0; asking(page); n++) {
      assert.ok(n < 12, "a lesson never asks for more than 12 right answers");
      reply(page, true);
      page.tick(600);
    }
    assert.match(text(page.$(".card")), /You didn’t miss any/);
    assert.equal(Object.keys(page.saved("wb.days.learned")).length, i + 1);
    if (i < 5) page.click(".row [data-lesson]");
  }
  assert.match(title(page), /You know the trick/);
  page.click(".row [data-mode]");
  assert.ok(page.$("[data-hint]"), "the last lesson leads to practice");
  assert.deepEqual(page.errors, []);
});

test("the page opens on the first lesson that isn't finished", t => {
  const page = open(t, { saved: { "wb.days.learned": { week: true, months: true } } });
  assert.match(text(page.$("#stage .label")), /^Step 3 of 6/);
  assert.equal(page.$$(".steps button").filter(b => /finished/.test(text(b))).length, 2);
});

test("a wrong answer in a lesson doesn't count, and shows why before going on", t => {
  for (let i = 0; i < 6; i++) {
    const page = open(t);
    page.click(`[data-lesson="${i}"]`);
    page.click("[data-drill]");
    const right = answer(page);
    reply(page, false);
    assert.match(text(page.$(".status")), /0 of/);
    assert.match(text(page.$("#feedback")), /^Not quite\..{12,}/, `lesson ${i + 1}`);
    assert.equal(page.$(".answers .good").dataset.answer, String(right));
    page.tick(5000);
    assert.ok(!asking(page), "waits to be read");
    page.click("[data-next]");
    assert.ok(asking(page));
  }
});

test("the months lesson asks for all 12, and a missed one comes back", t => {
  const page = open(t);
  page.click('[data-lesson="1"]');
  page.click("[data-drill]");
  const missed = title(page), seen = [];
  reply(page, false);
  page.click("[data-next]");
  while (asking(page)) { seen.push(title(page)); reply(page, true); page.tick(600); }
  assert.deepEqual([...seen].sort(), [...MONTHS].sort());
  assert.equal(seen.indexOf(missed), 2);
  assert.match(text(page.$(".card")), /13 tries/);
});

// ---------- practice ----------

test("hints fill in the sum one step at a time, and end at the right day", t => {
  const page = open(t, { settings: { mode: "practice", range: "all" } });
  const day = page.window.Trick.DAYS[answer(page)];
  const unknown = () => page.$$(".part.closed").length;
  page.click("[data-hint]");
  let left = unknown();
  while (page.$("[data-hint]")) { page.click("[data-hint]"); assert.ok(unknown() <= left); left = unknown(); }
  assert.equal(left, 0);
  assert.ok(text(page.$(".total")).includes(day));
  reply(page, true);
  assert.match(text(page.$(".status")), /1 of 1 right.*Streak 0/, "a day found with hints doesn't add to the streak");
});

test("practice shows how every answer adds up, and a miss ends the streak", t => {
  const page = open(t, { settings: { mode: "practice" } });
  for (const [ok, streak] of [[true, 1], [true, 2], [false, 0], [true, 1]]) {
    const day = page.window.Trick.DAYS[answer(page)];
    reply(page, ok);
    assert.match(text(page.$("#feedback")), ok ? /^Right/ : new RegExp(`^Not quite. It’s ${day}`));
    assert.ok(text(page.$(".total")).includes(day));
    assert.ok(text(page.$(".status")).endsWith(`Streak ${streak}`));
    page.click("[data-next]");
  }
});

test("each range only asks for dates inside it", t => {
  const ranges = { now: [2027, 2027], new: [2000, 2099], both: [1900, 2099], all: [1800, 2199] };
  for (const [range, [from, to]] of Object.entries(ranges)) {
    const page = open(t, { settings: { mode: "practice" } });
    page.click(`[data-range="${range}"]`);
    for (let i = 0; i < 25; i++) {
      const year = +title(page).slice(-4);
      assert.ok(year >= from && year <= to, `${range}: ${year}`);
      reply(page, true);
      page.click("[data-next]");
    }
    assert.equal(page.saved("wb.days.settings").range, range);
  }
});

test("the number keys answer, and do nothing while the answer is showing", t => {
  const page = open(t, { settings: { mode: "practice" } });
  page.key(page.document.body, "9");
  assert.ok(asking(page));
  page.key(page.document.body, String(answer(page)));
  assert.match(text(page.$("#feedback")), /^Right/);
  page.key(page.document.body, "3");
  assert.match(text(page.$(".status")), /1 of 1 right/);
  assert.equal(page.document.activeElement, page.$("[data-next]"), "Enter goes on");
});

// ---------- sprint ----------

test("a sprint lasts 60 seconds, counts right answers and keeps the best for its range", t => {
  const page = open(t, { settings: { mode: "sprint", range: "new" } });
  const play = right => {
    page.click("[data-sprint]");
    assert.match(text(page.$("#clock")), /^60 seconds/);
    for (let i = 0; i < right; i++) { reply(page, true); page.tick(600); }
    reply(page, false);
    page.tick(1500);
    assert.ok(asking(page), "a miss moves on by itself");
    page.tick(60000);
    assert.equal(title(page), `${right} right`);
    assert.ok(!asking(page));
  };
  play(3);
  assert.deepEqual(page.saved("wb.days.bests"), { new: 3 });
  play(2);
  assert.deepEqual(page.saved("wb.days.bests"), { new: 3 }, "a lower score doesn't replace it");
  play(5);
  assert.match(text(page.$(".card")), /beats your old best of 3/);
  assert.deepEqual(page.saved("wb.days.bests"), { new: 5 });
});

test("leaving a sprint stops its clock", t => {
  const page = open(t, { settings: { mode: "sprint" } });
  page.click("[data-sprint]");
  page.click('[data-mode="learn"]');
  page.tick(90000);
  assert.match(text(page.$("#stage .label")), /^Step 1/);
  assert.equal(page.waiting(), 0);
  assert.equal(page.saved("wb.days.bests"), undefined);
});

// ---------- any date ----------

test("Any date starts at today and says which day a date was, is or will be", t => {
  const page = open(t, { settings: { mode: "any" } });
  const found = () => text(page.$("#found"));
  assert.match(found(), /^March 10, 2027 is a Wednesday\./);
  page.type("#date", "1976-07-04");
  assert.match(found(), /^July 4, 1976 was a Sunday\./);
  page.type("#date", "2028-02-29");
  assert.match(found(), /^February 29, 2028 will be a Tuesday\..*take away 1/);
  for (const outside of ["1799-12-31", "2200-01-01", ""]) {
    page.type("#date", outside);
    assert.match(found(), /^Pick a date from 1800 to 2199/, outside);
  }
  assert.deepEqual(page.errors, []);
});

// ---------- saved data ----------

test("damaged or blocked storage doesn't stop the game", t => {
  const damaged = [null, 5, "oops", ["x"], { mode: "constructor", range: "toString" }];
  for (const options of [...damaged.map(v => ({ saved: { "wb.days.settings": v, "wb.days.learned": v, "wb.days.bests": v } })), { storageBlocked: true }]) {
    const page = open(t, options);
    page.click("[data-drill]");
    reply(page, true);
    page.click('[data-mode="sprint"]');
    page.click("[data-sprint]");
    reply(page, true);
    page.tick(61000);
    assert.equal(title(page), "1 right", JSON.stringify(options));
    assert.deepEqual(page.errors, []);
  }
});
