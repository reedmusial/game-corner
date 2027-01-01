// Periodic Table: asking and answering questions, and Test mode from start to finish.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

// Opens Test mode and starts a round. Row 2 is lithium to neon, 3 to 10.
function startTest(t, settings = {}, options = {}) {
  const page = openPage("games/periodic-table/index.html", {
    t, ...options,
    saved: { "wb.periodic.settings": { mode: "test", set: "row2", asks: ["name"], answer: "pick", order: "inorder", ...settings }, ...options.saved }
  });
  page.click("[data-start]");
  return page;
}

const tile = n => `#board [data-n="${n}"]`;
const option = (key, value) => `[data-key="${key}"][data-value="${value}"]`;
const prompt = page => page.$("#prompt").textContent;
const stat = (page, name) => page.$$("#stats dt").find(dt => dt.textContent === name).nextElementSibling.textContent;
const count = page => prompt(page).match(/\d+\/\d+/)[0];   // "3/8", the question or the final score
const finished = page => !!page.$("[data-start]");

// The element in the question: names are asked with the symbol, symbols and places with the name.
const asked = page => {
  const title = page.$("#prompt h2").textContent;
  return page.window.ELEMENTS.find(e => e.symbol === title || e.name === title);
};
// Picks a right or wrong choice and moves on. Returns the number of the element that was asked.
function pick(page, right = true) {
  const { n } = asked(page);
  page.click(page.$$("[data-choice]").find(b => (+b.dataset.choice === n) === right));
  if (right) page.tick(550); else page.click("[data-next]");
  return n;
}
function finishRound(page, wrong = []) {
  const order = [];
  while (!finished(page)) order.push(pick(page, !wrong.includes(asked(page).n)));
  return order;
}
function answerTyping(page, text) {
  page.type("#actions input", text);
  page.click("#actions form button:not([data-skip])");
}
// "Right", "Not quite", or null while the question is still open.
const verdict = page => (page.$("#say").textContent.match(/^(Right|Not quite)\./) || [null, null])[1];
// Types an answer to a question about one element, on a fresh page. A set of misses can be just that element.
function typed(t, n, text, ask = "name") {
  const page = startTest(t, { set: "misses", asks: [ask], answer: "type" }, { saved: { "wb.periodic.misses": [n] } });
  assert.equal(asked(page).n, n);
  answerTyping(page, text);
  return page;
}

// ---------- questions ----------

test("every question offers four different elements from the set, one of them right", t => {
  const page = startTest(t, { set: "row4" });
  for (let i = 0; i < 18; i++) {
    const choices = page.$$("[data-choice]").map(b => +b.dataset.choice);
    assert.equal(new Set(choices).size, 4);
    assert.ok(choices.includes(asked(page).n));
    assert.ok(choices.every(n => n >= 19 && n <= 36), `${choices} should all be in row 4`);
    pick(page);
  }
  assert.ok(finished(page));
});

test("a set too small for four choices borrows from the rest of the table", t => {
  const page = startTest(t, { set: "row1", asks: ["symbol"] });
  const choices = page.$$("[data-choice]");
  assert.equal(new Set(choices.map(b => b.dataset.choice)).size, 4);
  assert.ok(choices.some(b => b.dataset.choice === "1" && b.textContent.endsWith("H")));
});

test("the number keys pick a choice, and other keys don't", t => {
  const page = startTest(t);
  const right = page.$$("[data-choice]").findIndex(b => +b.dataset.choice === asked(page).n) + 1;
  for (const key of ["0", "5", "a", " "]) page.key("body", key);
  page.key("body", String(right), { ctrlKey: true });
  page.key("body", String(right), { metaKey: true });
  assert.equal(verdict(page), null);
  page.key("body", String(right));
  assert.equal(verdict(page), "Right");
});

test("a right answer moves on by itself, and a wrong one shows the answer and waits for Next", t => {
  const page = startTest(t);
  page.click('[data-choice="3"]');
  page.tick(5000);
  assert.equal(asked(page).n, 4);
  page.click(page.$$("[data-choice]").find(b => b.dataset.choice !== "4"));
  page.tick(60000);
  assert.match(prompt(page), /Be.*Beryllium.*Number 4/s);
  assert.match(page.$("#note").textContent, /Beryllium is Be/);
  page.click("[data-next]");
  assert.equal(asked(page).n, 5);
});

test("a second answer to the same question is ignored", t => {
  const page = startTest(t, { asks: ["place"] });
  page.click(tile(9));
  page.click(tile(3));
  page.click(tile(9));
  assert.equal(verdict(page), "Not quite");
  assert.equal(stat(page, "Accuracy"), "0%");
  assert.equal(count(page), "1/8");
  assert.equal(page.saved("wb.periodic.memory")["place:3"].seen, 1);
});

test("Not sure counts as a miss", t => {
  const page = startTest(t, { set: "row1", asks: ["place"] });
  page.click("[data-skip]");
  assert.equal(verdict(page), "Not quite");
  page.click("[data-next]");
  page.click(tile(2));
  page.tick(550);
  assert.equal(count(page), "1/2");
  assert.deepEqual(page.saved("wb.periodic.misses"), [1]);
});

test("a place question is answered on the table, and other questions aren't", t => {
  const place = startTest(t, { asks: ["place"] });
  assert.equal(asked(place).name, "Lithium");
  assert.ok(!place.$("[data-choice]"));
  assert.ok(place.$$("#board [data-n]").every(b => b.textContent === ""), "nothing on the table gives it away");
  place.click(tile(3));
  assert.equal(verdict(place), "Right");

  const name = startTest(t);
  name.click(tile(3));
  assert.equal(verdict(name), null);
});

test("the table never shows the answer until the question is answered", t => {
  const page = startTest(t);
  const tileText = n => page.$(tile(n)).textContent + page.$(tile(n)).getAttribute("aria-label");
  assert.doesNotMatch(tileText(3), /Li|3/, "blank to look at and to a screen reader");
  page.click('[data-choice="3"]');
  assert.match(tileText(3), /3.*Li.*Lithium/);

  // A sprint through two elements soon asks about one that is already filled in.
  const sprint = startTest(t, { mode: "sprint", set: "row1" });
  pick(sprint); pick(sprint);
  assert.equal(asked(sprint).n, 1);
  assert.doesNotMatch(sprint.$(tile(1)).textContent + sprint.$(tile(1)).getAttribute("aria-label"), /H/);
  assert.match(sprint.$(tile(2)).textContent, /He/);
});

test("typed names ignore case and spaces, and take British spellings", t => {
  for (const [n, text] of [[1, "  hYDROGEN "], [13, "aluminium"], [16, "Sulphur"], [55, "Caesium"]]) {
    const page = typed(t, n, text);
    assert.equal(verdict(page), "Right", text);
    assert.doesNotMatch(page.$("#note").textContent, /spelled/, text);
  }
});

test("one typo in a long name is accepted, and the right spelling stays up until Next", t => {
  for (const text of ["berylium", "berylllium", "berillium", "beryllimu"]) {
    const page = typed(t, 4, text);
    assert.equal(verdict(page), "Right", text);
    assert.match(page.$("#note").textContent, /spelled Beryllium/);
    page.tick(5000);
    assert.equal(page.$("#prompt h2").textContent, "Beryllium");
    page.click("[data-next]");
    assert.ok(finished(page));
  }
});

test("typed names that are wrong: two typos, a short name with one, or another element", t => {
  assert.equal(verdict(typed(t, 4, "berilium")), "Not quite");
  assert.equal(verdict(typed(t, 10, "neom")), "Not quite");
  assert.equal(verdict(typed(t, 6, "carbun")), "Right", "six letters is long enough for a typo");
  // One letter apart, but both are real.
  const page = typed(t, 58, "cesium");
  assert.equal(verdict(page), "Not quite");
  assert.equal(page.$("#prompt h2").textContent, "Cerium");
});

test("typed symbols ignore case but have to match", t => {
  assert.equal(verdict(typed(t, 4, " be ", "symbol")), "Right");
  for (const text of ["b", "bee", "beryllium"]) assert.equal(verdict(typed(t, 4, text, "symbol")), "Not quite", text);
});

test("checking an empty answer does nothing", t => {
  const page = startTest(t, { answer: "type" });
  answerTyping(page, "");
  answerTyping(page, "   ");
  assert.equal(verdict(page), null);
  assert.equal(stat(page, "Accuracy"), "–");
  assert.equal(count(page), "1/8");
});

// ---------- test mode ----------

test("in order asks the whole set once, by number, whatever the question count", t => {
  const page = startTest(t, { set: "row6", count: "10" });
  assert.deepEqual(finishRound(page), [55, 56, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86]);
  assert.equal(count(page), "17/17");
});

test("shuffled asks 10, 25 or all of the set, without repeats", t => {
  const sorted = list => [...list].sort((a, b) => a - b);
  for (const [set, chosen, expected] of [["row4", "10", 10], ["first36", "25", 25], ["row4", "all", 18], ["noble", "10", 7]]) {
    const page = startTest(t, { set, order: "shuffled", count: chosen });
    const order = finishRound(page);
    assert.equal(order.length, expected, `${chosen} of ${set}`);
    assert.equal(new Set(order).size, expected);
    assert.notDeepEqual(order, sorted(order));
  }
});

test("accuracy and streak follow each answer", t => {
  const page = startTest(t);
  const stats = () => [stat(page, "Accuracy"), stat(page, "Streak"), count(page)];
  assert.deepEqual(stats(), ["–", "0", "1/8"]);
  pick(page); pick(page);
  assert.deepEqual(stats(), ["100%", "2", "3/8"]);
  pick(page, false);
  assert.deepEqual(stats(), ["67%", "0", "4/8"]);
  pick(page);
  assert.deepEqual(stats(), ["75%", "1", "5/8"]);
});

test("the end shows the score, and marks and saves what was missed", t => {
  const page = startTest(t, {}, { saved: { "wb.periodic.misses": [99] } });
  finishRound(page, [5, 7]);
  assert.equal(count(page), "6/8");
  assert.match(prompt(page), /75%/);
  assert.deepEqual(page.saved("wb.periodic.misses"), [5, 7]);
  // Only the class marks a miss.
  assert.deepEqual(page.$$("#board .bad").map(b => b.dataset.n), ["5", "7"]);
  assert.match(page.$("#say").textContent, /6 right/);
});

test("Learn the misses starts a Learn round on just those, and isn't there after a perfect round", t => {
  const perfect = startTest(t, { set: "row1" });
  finishRound(perfect);
  assert.ok(!perfect.$("[data-practice]"));

  const page = startTest(t);
  finishRound(page, [5, 7]);
  page.click("[data-practice]");
  const { mode, set } = page.saved("wb.periodic.settings");
  assert.deepEqual([mode, set], ["learn", "misses"]);
  assert.equal(page.$(option("mode", "learn")).getAttribute("aria-pressed"), "true");
  assert.ok([5, 7].includes(asked(page).n));
  assert.equal(count(page), "0/2");
});

test("the best result is the highest score, then the fastest", t => {
  const page = startTest(t, { set: "row1" });
  const best = () => Object.values(page.saved("wb.periodic.bests") || {}).map(b => [b.score, b.of, b.ms]);
  const round = (wait, wrong) => { page.tick(wait); finishRound(page, wrong); const now = best(); page.click("[data-start]"); return now; };

  assert.deepEqual(round(1000, [1, 2]), [], "nothing right is no result");
  const [[score, of, slow]] = round(20000, [1]);
  assert.deepEqual([score, of], [1, 2]);
  const [[perfect, , ms]] = round(40000, []);
  assert.equal(perfect, 2);
  assert.ok(ms > slow, "a higher score wins even when it's slower");
  assert.deepEqual(round(50000, []), [[2, 2, ms]], "the same score, slower");
  assert.deepEqual(round(0, [1]), [[2, 2, ms]], "faster, with a lower score");
  const [[, , fastest]] = round(5000, []);
  assert.ok(fastest < ms, "the same score, faster");
});

test("best results are kept separately for each setup", t => {
  const page = startTest(t, { set: "row1" });
  finishRound(page);
  const best = () => /Best\s*\d+\/\d+/.test(prompt(page));
  const choose = (key, value) => { page.click(option(key, value)); return best(); };
  assert.ok(best());
  assert.equal(choose("answer", "type"), false);
  assert.equal(choose("answer", "pick"), true);
  assert.equal(choose("asks", "symbol"), false);
  assert.equal(choose("asks", "symbol"), true);
  assert.equal(choose("order", "shuffled"), false);
  assert.equal(choose("order", "inorder"), true);
  page.click('[data-set="row2"]');
  assert.equal(best(), false);
});

test("the timer counts up, then stops at the end", t => {
  const page = startTest(t, { set: "row1" });
  page.tick(65000);
  assert.equal(stat(page, "Time"), "1:05");
  finishRound(page);
  assert.equal(stat(page, "Time"), "1:06");
  page.tick(30000);
  assert.equal(stat(page, "Time"), "1:06");
  assert.equal(page.waiting(), 0);
});

test("Restart begins the round again", t => {
  const page = startTest(t);
  pick(page); pick(page, false);
  page.tick(10000);
  page.click("#restart");
  assert.equal(asked(page).n, 3);
  assert.deepEqual([stat(page, "Accuracy"), stat(page, "Time"), count(page)], ["–", "0:00", "1/8"]);
});

test("changing an option or set ends the round, even in the pause after an answer", t => {
  for (const change of [option("asks", "symbol"), option("order", "shuffled"), option("mode", "explore"), '[data-set="row3"]']) {
    const page = startTest(t);
    page.click('[data-choice="3"]');
    page.click(change);
    page.click('#leave [value="end"]');
    page.tick(60000);
    assert.ok(!page.$("[data-choice]"), change);
    assert.equal(page.waiting(), 0, `${change} leaves no timers running`);
    assert.deepEqual(page.errors, []);
  }
});

test("leaving a round under way asks first, and Keep playing carries on where it was", t => {
  const page = startTest(t);
  page.click('[data-set="row3"]');
  assert.ok(!page.$("#leave").open, "nothing answered yet, so there's nothing to lose");
  page.click("[data-start]");
  pick(page);
  const before = stat(page, "Time"), { n } = asked(page);

  page.click('[data-set="row4"]');
  assert.ok(page.$("#leave").open);
  page.tick(60000);
  page.click('#leave [value="keep"]');
  assert.ok(!page.$("#leave").open);
  assert.equal(asked(page).n, n);
  assert.equal(stat(page, "Time"), before, "the clock waits for an answer");
  assert.equal(page.saved("wb.periodic.settings").set, "row3");
  pick(page);
  assert.equal(count(page), "3/8");
});

test("the clock stops while a miss is on screen", t => {
  const page = startTest(t);
  page.tick(5000);
  page.click('[data-choice]:not([data-choice="3"])');
  page.tick(60000);
  page.click("[data-next]");
  page.tick(3000);
  assert.equal(stat(page, "Time"), "0:08");
});

test("Finish ends a test early, scored on what was answered, and never sets a best", t => {
  const page = startTest(t);
  assert.ok(!page.$("[data-finish]"), "not before the first answer");
  pick(page); pick(page, false);
  page.click("[data-finish]");
  assert.ok(finished(page));
  assert.equal(page.$("#prompt h2").textContent, "1/2");
  assert.deepEqual(page.saved("wb.periodic.misses"), [4]);
  assert.equal(page.saved("wb.periodic.bests"), undefined);
});

test("a shorter test in order starts at the first element not known yet, and is never cut short", t => {
  const known = numbers => Object.fromEntries(numbers.map(n => [`name:${n}`, { box: 3, due: 0, seen: 3, right: 3 }]));
  for (const [done, first] of [[[], 19], [[19, 20, 21], 22], [[19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33], 27]]) {
    const page = startTest(t, { set: "row4", stretch: "10" }, { saved: { "wb.periodic.memory": known(done) } });
    assert.deepEqual(finishRound(page), Array.from({ length: 10 }, (_, i) => first + i));
  }
});

test("color hints, an option that's already on and browsing the sets leave the round alone", t => {
  const page = startTest(t);
  pick(page);
  assert.ok(page.$("#legend").textContent.includes("Noble gases"));
  page.click(option("hints", "false"));
  assert.equal(page.$("#legend").textContent, "", "the legend goes with the hints");
  page.click(option("order", "inorder"));
  page.click(option("mode", "test"));
  page.click('[data-list="families"]');
  assert.ok(page.$('[data-set="noble"]'));
  assert.equal(asked(page).n, 4);
  pick(page);
  assert.equal(count(page), "3/8");
  assert.equal(stat(page, "Streak"), "2");
});

// ---------- phones ----------

const tap = (page, selector) => page.fire(selector, "click", { detail: 1 });

test("a quick second tap doesn't answer the next question before it can be read", t => {
  const page = startTest(t);
  page.tick(1000);
  tap(page, '[data-choice="4"]');
  page.tick(1000);
  tap(page, "[data-next]");
  assert.equal(asked(page).n, 4);
  tap(page, '[data-choice="4"]');
  assert.equal(count(page), "2/8");
  assert.equal(page.saved("wb.periodic.memory")["name:4"], undefined);
  page.tick(1000);
  tap(page, '[data-choice="4"]');
  assert.equal(verdict(page), "Right");
});

test("after a right typed answer the same box is emptied and kept, so a phone's keyboard stays open", t => {
  const page = startTest(t, { answer: "type" });
  const box = page.$("#actions input");
  answerTyping(page, "lithium");
  page.tick(550);
  assert.ok(page.$("#actions input") === box);
  assert.ok(page.document.activeElement === box);
  assert.equal(box.value, "");
  answerTyping(page, "beryllium");
  assert.equal(stat(page, "Streak"), "2");
});

test("a round on Last misses keeps no best result, because that set keeps changing", t => {
  const page = startTest(t, { set: "misses" }, { saved: { "wb.periodic.misses": [26, 79] } });
  finishRound(page);
  assert.equal(count(page), "2/2");
  assert.doesNotMatch(prompt(page), /Best/);
  assert.equal(page.saved("wb.periodic.bests"), undefined);
});

test("the timer waits while the page is hidden", t => {
  const page = startTest(t);
  const setHidden = hidden => {
    Object.defineProperty(page.document, "hidden", { configurable: true, value: hidden });
    page.fire(page.document, "visibilitychange");
  };
  page.tick(5000);
  setHidden(true);
  page.tick(60000);
  setHidden(false);
  page.tick(3000);
  assert.equal(stat(page, "Time"), "0:08");
});
