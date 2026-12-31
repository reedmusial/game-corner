// The top of the homepage: greeting, date, who built it, word of the day. Then the note pad.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { openPage, ROOT } = require("./helpers/page.js");

const openHome = (t, now, options) => openPage("index.html", { t, now, ...options });   // times have no Z, so they're local wherever the tests run
const text = el => el.textContent.replace(/\s+/g, " ").trim();
const NOON = "2027-01-04T12:00:00";
const dayOf = now => Date.parse(now.slice(0, 10) + "T00:00Z") / 864e5;

test("the greeting follows the time of day", t => {
  const times = { "00:30": "evening", "05:00": "morning", "11:59": "morning", "12:00": "afternoon", "17:59": "afternoon", "18:00": "evening" };
  for (const [time, part] of Object.entries(times)) {
    assert.equal(text(openHome(t, `2027-01-04T${time}:00`).$("#greeting")), `Good ${part}`, time);
  }
});

test("says who built it", t => {
  assert.equal(text(openHome(t, NOON).$("#home .by")), "Built by Reed");
});

test("every word has a kind, a meaning and an example that uses it, and none is listed twice", t => {
  const { WORDS } = openHome(t, NOON).window;
  for (const [word, kind, meaning, example] of WORDS) {
    assert.match(word, /^[a-z]+$/);
    assert.ok(["noun", "verb", "adjective", "adverb"].includes(kind), `${word}: ${kind}`);
    assert.match(meaning, /^[A-Z].*\.$/, word);
    assert.doesNotMatch(meaning, new RegExp(`\\b${word}\\b`, "i"), `${word} is explained with itself`);
    assert.match(example, /^[A-Z].*[.?!]’?$/, word);
    assert.match(example, new RegExp(`\\b${word}\\b`, "i"), `the example doesn't use ${word}`);
    assert.doesNotMatch(example, /[“”]/, `${word}: the page adds the outer quotation marks`);
  }
  assert.equal(new Set(WORDS.map(w => w[0])).size, WORDS.length);
});

test("the word of the day comes with its meaning and an example, and changes each day", t => {
  const seen = new Set();
  for (let i = 1; i <= 9; i++) {
    const now = `2027-01-0${i}T12:00:00`, page = openHome(t, now), { WORDS } = page.window;
    const [word, kind, meaning, example] = WORDS[dayOf(now) % WORDS.length];
    assert.deepEqual(["#word", "#word-kind", "#word-meaning", "#word-example"].map(id => text(page.$(id))), [word, kind, meaning, `“${example}”`]);
    assert.equal(text(openHome(t, `2027-01-0${i}T23:59:00`).$("#word")), word, "the same all day");
    seen.add(word);
  }
  assert.equal(seen.size, 9, "a different one each day");
});

test("coming back after midnight shows the new day", t => {
  const page = openHome(t, "2027-01-04T23:59:00"), before = text(page.$("#word"));
  page.tick(2 * 60e3);
  page.document.dispatchEvent(new page.window.Event("visibilitychange"));
  assert.equal(text(page.$("#today")), "Tuesday, January 5, 2027");
  assert.notEqual(text(page.$("#word")), before);
});

test("each game's small picture exists", t => {
  for (const g of openHome(t, NOON).window.GAMES) if (g.icon) assert.ok(fs.existsSync(path.join(ROOT, g.icon)), g.icon);
});

test("the bar under the games opens the note pad, and says how many ideas are in it", t => {
  const page = openHome(t, NOON), pad = page.$("#ideas");
  assert.match(text(page.$("#open-ideas")), /note pad/);
  page.click("#open-ideas");
  assert.equal(pad.open, true);
  assert.equal(page.document.activeElement, page.$("#idea"));
  for (const idea of ["Bone Atlas", "<b>Bigger</b> buttons"]) {
    page.type("#idea", idea);
    page.key("#idea", "Enter");
  }
  assert.deepEqual(page.saved("wb.ideas").map(i => i.text), ["<b>Bigger</b> buttons", "Bone Atlas"]);
  assert.match(text(page.$("#idea-count")), /^2 /);
  page.click(page.$("#idea-list p"));
  assert.equal(pad.open, true, "clicking inside keeps it open");
  page.click("#close-ideas");
  assert.equal(pad.open, false);
  page.click("#open-ideas");
  page.click(pad);   // the area around it
  assert.equal(pad.open, false);
});
