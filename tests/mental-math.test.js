// Mental Math: the tricks themselves, their lessons, practice with hints, the sprint and Any problem.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const open = (t, { settings = {}, saved = {}, ...options } = {}) =>
  openPage("games/mental-math/index.html", { t, saved: { "wb.math.settings": settings, ...saved }, ...options });
const text = el => el.textContent.replace(/\s+/g, " ").trim();
const title = page => text(page.$("#stage h2"));
const number = s => +s.replace(/,/g, "");

// The answer to what's on screen, worked out here instead of by the game.
function solve(shown) {
  let m;
  if ((m = shown.match(/^(\d+)²$/))) return m[1] * m[1];
  if ((m = shown.match(/^(\d+)% of (\d+)$/))) return m[1] * m[2] / 100;
  if ((m = shown.match(/^(\d+)% off \$(\d+)$/))) return m[2] * (100 - m[1]) / 100;
  m = shown.match(/^(\d+) ([+−×÷]) (\d+)$/);
  assert.ok(m, `a question I can't read: ${shown}`);
  return { "+": +m[1] + +m[3], "−": m[1] - m[3], "×": m[1] * m[3], "÷": m[1] / m[3] }[m[2]];
}
const enter = (page, n) => { for (const d of String(n)) page.click(`[data-key="${d}"]`); page.click(".enter"); };
const reply = (page, ok) => enter(page, solve(title(page)) + (ok ? 0 : 1));
const asking = page => !!page.$(".enter:not(:disabled)");

// ---------- the tricks ----------

// Every "a × b = c" in the working has to be true, and the last number has to be the answer.
function checkSteps(name, steps, answer) {
  const line = steps.join(" | ");
  assert.doesNotMatch(line, /NaN|undefined|Infinity/, name);
  for (const s of steps) for (const [, left, right] of s.matchAll(/((?:[\d.,]*\d)(?: [+−×÷] [\d.,]*\d)+) = ([\d.,]*\d)/g)) {
    const parts = left.split(" ");
    let total = number(parts[0]);
    for (let i = 1; i < parts.length; i += 2) { const n = number(parts[i + 1]); total = { "+": total + n, "−": total - n, "×": total * n, "÷": total / n }[parts[i]]; }
    assert.ok(Math.abs(total - number(right)) < 1e-6, `${name}: ${s}`);
  }
  assert.ok(Math.abs(number(steps.at(-1).match(/[\d.,]*\d/g).at(-1)) - answer) < 1e-6, `${name} ends on the answer, ${answer}: ${line}`);
}

test("every trick's own questions fit it, have whole answers and are worked out correctly", t => {
  const { TRICKS, TOPICS, answer, show } = open(t).window.MathTricks;
  assert.equal(TRICKS.length, 15);
  assert.equal(new Set(TRICKS.map(k => k.id)).size, 15);
  for (const k of TRICKS) {
    assert.ok(TOPICS[k.topic] && k.name && k.how && k.why, k.id);
    for (let i = 0; i < 300; i++) {
      const p = i ? k.make() : k.example, n = answer(p), name = `${k.id}: ${show(p)}`;
      assert.ok(k.fits(p), `${name} fits`);
      assert.equal(n, solve(show(p)), name);
      assert.ok(Number.isInteger(n) && n > 0 && n < 1e6, `${name} has a whole answer that can be typed`);
      checkSteps(name, k.steps(p), n);
    }
  }
});

test("any problem with small numbers is worked out correctly by every trick that fits it", t => {
  const { tricksFor, answer, show } = open(t).window.MathTricks;
  for (let a = 1; a <= 112; a += 1) for (let b = 1; b <= 60; b++) for (const op of ["+", "-", "×", "÷", "%", "off"]) {
    const p = { op, a, b };
    for (const k of tricksFor(p)) checkSteps(`${k.id}: ${show(p)}`, k.steps(p), answer(p));
  }
});

test("typed problems are read the way people write them", t => {
  const { read, show } = open(t).window.MathTricks;
  const same = { "48x5": "48 × 5", "48 * 5 =": "48 × 5", "91-38": "91 − 38", "1,200 + 340": "1200 + 340", "65 squared": "65²", "65^2": "65²", "15% of $64": "15% of 64", "30 percent off 85": "30% off $85", "135 / 5": "135 ÷ 5", "12 divided by 5": "12 ÷ 5", "18% of 43.50": "18% of 43.5" };
  for (const [typed, shown] of Object.entries(same)) assert.equal(show(read(typed)), shown, typed);
  for (const nonsense of ["", "hello", "5 +", "5", "<b>"]) assert.equal(read(nonsense), null, nonsense);
});

// ---------- learn ----------

test("every trick has a tile, a worked example and a lesson that leads to the next one", t => {
  const page = open(t), { TRICKS } = page.window.MathTricks;
  assert.deepEqual(page.$$("[data-trick]").map(b => b.dataset.trick), [...TRICKS].map(k => k.id));
  page.click("[data-trick]");
  for (const [i, k] of TRICKS.entries()) {
    assert.equal(title(page), k.name);
    assert.ok(page.$$(".example .working li").length >= 2);
    page.click("[data-drill]");
    for (let n = 0; asking(page); n++) { assert.ok(n < 5); reply(page, true); page.tick(700); }
    assert.match(text(page.$(".card")), /You didn’t miss any/);
    assert.equal(Object.keys(page.saved("wb.math.learned")).length, i + 1);
    if (i < 14) page.click(".row [data-trick]");
  }
  assert.match(title(page), /every trick/);
  page.click(".row [data-list]");
  assert.equal(page.$$(".tricks i").length, 15, "all ticked off");
  assert.deepEqual(page.errors, []);
});

test("a wrong answer in a lesson shows the working, doesn't count, and waits", t => {
  const page = open(t);
  page.click('[data-trick="nine"]');
  page.click("[data-drill]");
  const right = solve(title(page));
  reply(page, false);
  assert.match(text(page.$("#feedback")), new RegExp(`^It’s ${right}\\..*Take away one`));
  assert.match(text(page.$(".status")), /0 of 5/);
  page.tick(5000);
  assert.ok(page.$("[data-next]"), "waits to be read");
  page.click("[data-look]");
  assert.equal(title(page), "Times 9");
});

test("another example is always a different one", t => {
  const page = open(t);
  page.click('[data-trick="quarter"]');
  for (let i = 0; i < 20; i++) {
    const before = text(page.$(".example .sum"));
    page.click("[data-example]");
    assert.notEqual(text(page.$(".example .sum")), before);
  }
});

// ---------- practice and sprint ----------

test("practice keeps to the kind picked, and never asks the same thing twice running", t => {
  const kinds = { add: /[+−]/, times: /[×÷²]/, percent: /%/ };
  for (const [set, shape] of Object.entries(kinds)) {
    const page = open(t, { settings: { mode: "practice", set } });
    for (let i = 0, last = ""; i < 25; i++) {
      assert.match(title(page), shape);
      assert.notEqual(title(page), last);
      last = title(page);
      reply(page, true);
      page.click("[data-next]");
    }
    assert.match(text(page.$(".status")), /25 of 25 right ?Streak 25/);
  }
});

test("hints name the trick, then work through it, and don't build a streak", t => {
  const page = open(t, { settings: { mode: "practice" } }), right = solve(title(page));
  let shown = 0;
  while (page.$("[data-hint]")) { page.click("[data-hint]"); assert.equal(page.$$("#feedback li").length, ++shown); }
  assert.ok(text(page.$("#feedback .verdict")));
  assert.ok(text(page.$("#feedback")).replace(/,/g, "").includes(String(right)));
  reply(page, true);
  assert.match(text(page.$(".status")), /1 of 1 right ?Streak 0/);
});

test("the answer can be typed on a keyboard, erased, and only takes digits", t => {
  const page = open(t, { settings: { mode: "practice" } }), box = page.$("#typed");
  assert.equal(box.getAttribute("inputmode"), "none", "phones show the page's own keys, not theirs");
  page.type("#typed", "1a2.3");
  assert.equal(box.value, "123");
  page.click("[data-erase]");
  page.key(page.document.body, "7");
  assert.equal(box.value, "127");
  page.key(page.document.body, "Backspace");
  assert.equal(box.value, "12");
  page.type("#typed", "");
  page.click(".enter");
  assert.ok(asking(page), "an empty answer isn't an answer");
});

test("a sprint takes right answers without Check, lasts 60 seconds and keeps the best", t => {
  const page = open(t, { settings: { mode: "sprint", set: "add" } });
  page.click("[data-sprint]");
  for (let i = 0; i < 4; i++) { page.type("#typed", String(solve(title(page)))); page.tick(300); }
  page.click("[data-skip]");
  page.tick(1500);
  assert.match(text(page.$(".status")), /4 right/);
  page.tick(60000);
  assert.match(title(page), /4 right/);
  assert.match(text(page.$(".card p")), /Out of 5/);
  assert.equal(page.saved("wb.math.bests").add, 4);
  page.click("[data-sprint]");
  page.tick(61000);
  assert.match(text(page.$(".card p")), /Your best is 4/);
  assert.equal(page.saved("wb.math.bests").add, 4, "a worse round doesn't replace it");
});

// ---------- any problem ----------

test("any problem shows its answer and the quickest way first", t => {
  const page = open(t, { settings: { mode: "any" } });
  const firsts = { "25 x 16": ["400", "Times 25"], "65 x 65": ["4225", "Squares that end in 5"], "18 × 22": ["396", "Meet in the middle"], "30% off $85": ["$59.5", "Percent off"], "91 − 38": ["53", "Count up"] };
  for (const [typed, [answer, name]] of Object.entries(firsts)) {
    page.type("#any", typed);
    assert.equal(text(page.$("#found .sum b")), answer, typed);
    assert.equal(text(page.$("#found h3")), name, typed);
  }
  page.type("#any", "7 + 8");
  assert.match(text(page.$("#found")), /15.*None of the tricks/);
  page.type("#any", "9 / 0");
  assert.match(text(page.$("#found")), /divided by 0/);
  page.type("#any", "<img src=x>");
  assert.equal(page.$$("#found img").length, 0);
  page.click("[data-try]");
  assert.equal(page.$("#any").value, page.$("[data-try]").dataset.try);
  assert.deepEqual(page.errors, []);
});

test("damaged settings, blocked storage and the sound switch are all handled", t => {
  const odd = open(t, { settings: { mode: "nope", set: 7 }, saved: { "wb.math.learned": [1], "wb.math.bests": "x" } });
  assert.equal(odd.$$("[data-trick]").length, 15);
  const blocked = open(t, { storageBlocked: true });
  blocked.click("[data-mode=practice]");
  reply(blocked, true);
  assert.ok(blocked.sounds.length > 0);
  const quiet = open(t, { settings: { mode: "practice" }, saved: { "wb.look": { sound: false } } });
  reply(quiet, true);
  assert.equal(quiet.sounds.length, 0);
  for (const page of [odd, blocked, quiet]) assert.deepEqual(page.errors, []);
});
