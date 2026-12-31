// The top of the homepage: greeting, date, true or false, today's clue, element of the day. Then the note pad.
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

test("every fact is complete, and no statement is used twice", t => {
  const { FACTS } = openHome(t, NOON).window;
  for (const [statement, truth, why] of FACTS) {
    assert.match(statement, /^[A-Z].*\.$/);
    assert.equal(typeof truth, "boolean", statement);
    assert.match(why, /^[A-Z].*\.$/, statement);
  }
  assert.equal(new Set(FACTS.map(f => f[0])).size, FACTS.length);
});

test("answering true or false says whether it's right and why, and is kept for the day", t => {
  for (const say of [true, false]) {
    const page = openHome(t, NOON), [statement, truth, why] = page.window.FACTS[dayOf(NOON) % page.window.FACTS.length];
    assert.equal(text(page.$("#fact")), statement);
    assert.equal(text(page.$("#fact-answer")), "");
    page.click(`#fact-choices [value="${say}"]`);
    const answer = `${say === truth ? "Right" : "Not quite"}, it’s ${truth}. ${why}`;
    assert.equal(text(page.$("#fact-answer")), answer);
    assert.equal(page.$("#fact-choices").hidden, true);
    assert.equal(page.document.activeElement, page.$("#fact-answer"), "the keyboard keeps its place");

    const saved = { "wb.fact": page.saved("wb.fact") };
    assert.equal(text(openHome(t, "2027-01-04T23:00:00", { saved }).$("#fact-answer")), answer, "later the same day");
    const tomorrow = openHome(t, "2027-01-05T00:10:00", { saved });
    assert.equal(tomorrow.$("#fact-choices").hidden, false);
    assert.notEqual(text(tomorrow.$("#fact")), statement);
  }
});

test("shows the same clue Clue Corner does, and how far you've got", t => {
  for (const now of ["2026-12-30T12:00:00", "2026-12-31T12:00:00", NOON, "2027-03-20T12:00:00"]) {
    const home = openHome(t, now), game = openPage("games/clue-corner/index.html", { t, now });
    assert.equal(text(home.$("#daily-clue")), text(game.$("#clue")), now);
  }
  const answer = openHome(t, NOON).window.CLUES[4].answer, state = saved => text(openHome(t, NOON, { saved: { "wb.clue.days": saved } }).$("#clue-state"));
  assert.match(state({ 4: { a: answer, done: true } }), /^Solved/);
  assert.match(state({ 4: { a: answer, done: false } }), /started/);
  for (const other of [{}, null, 5, { 3: { a: answer, done: true } }, { 4: { a: "OTHER", done: true } }]) assert.match(state(other), /every day/, JSON.stringify(other));
});

test("the element of the day links to that element in the Periodic Table", t => {
  const seen = new Set();
  for (let i = 1; i <= 9; i++) {
    const page = openHome(t, `2027-01-0${i}T12:00:00`), [file, hash] = page.$("#element").getAttribute("href").split("#");
    const table = openPage(file, { t, hash: "#" + hash, saved: { "wb.periodic.settings": { mode: "test", set: "noble" } } });
    assert.equal(text(table.$("#prompt h2")), text(page.$("#element")));
    assert.equal(table.$(".tile.selected").dataset.n, hash);
    assert.ok(!table.$(".tile.selected").classList.contains("dim"), "its row is the one picked");
    seen.add(hash);
  }
  assert.equal(seen.size, 9, "a different one each day");
});

test("coming back after midnight shows the new day", t => {
  const page = openHome(t, "2027-01-04T23:59:00"), before = text(page.$("#fact"));
  page.tick(2 * 60e3);
  page.document.dispatchEvent(new page.window.Event("visibilitychange"));
  assert.equal(text(page.$("#today")), "Tuesday, January 5, 2027");
  assert.notEqual(text(page.$("#fact")), before);
});

test("damaged or blocked storage doesn't stop the homepage", t => {
  for (const options of [{ savedRaw: { "wb.fact": "{oops", "wb.clue.days": "{oops" } }, { saved: { "wb.fact": 5 } }, { storageBlocked: true }]) {
    const page = openHome(t, NOON, options);
    page.click("#fact-choices button");
    assert.notEqual(text(page.$("#fact-answer")), "", JSON.stringify(options));
    assert.deepEqual(page.errors, []);
  }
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
