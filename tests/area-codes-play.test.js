// The area codes game: exploring, every way of playing, and what's saved.
const test = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const START = Date.parse("2026-01-15T12:00:00Z"), DAY = 864e5;

// Opens the game as if on a 1440 by 900 window, so the map has room for its labels.
function open(t, settings = {}, { memory, misses, bests, ...options } = {}) {
  const saved = { "wb.areacodes.settings": settings };
  if (memory) saved["wb.areacodes.memory"] = memory;
  if (misses) saved["wb.areacodes.misses"] = misses;
  if (bests) saved["wb.areacodes.bests"] = bests;
  const page = openPage("games/area-codes/index.html", {
    t, saved, now: START, ...options,
    before(window) {
      window.matchMedia = media => ({ media, matches: media.includes("min-width"), addEventListener() {}, removeEventListener() {} });
      window.Element.prototype.getBoundingClientRect = function () {
        const [x, y, width, height] = this.id === "prompt" ? [284, 16, 840, 195] : [0, 0, 1440, 900];
        return { x, y, width, height, left: x, top: y, right: x + width, bottom: y + height };
      };
    }
  });
  page.AREAS = JSON.parse(page.window.eval("JSON.stringify(AREAS)"));
  page.STATES = JSON.parse(page.window.eval("JSON.stringify(STATES)"));
  return page;
}
const start = page => page.click("[data-start]");
const text = el => el.textContent.replace(/\s+/g, " ").trim();
const said = page => page.$$("#said p, #said h2").map(text).join(" ");   // the card's lines, apart from each other
const pickOnMap = (page, id) => page.fire(`path[data-area="${id}"]`, "click");
const asked = page => page.$(".phone b")?.textContent;
const areasOf = (page, code) => page.AREAS.filter(a => a.codes.includes(code));
const choices = page => page.$$("[data-choice]").map(b => b.dataset.choice);
const looks = (page, id) => page.$(`path.area[data-area="${id}"]`).getAttribute("class").split(" ");
const labels = page => page.$$("#labels .mark").map(text);
const memory = page => page.saved("wb.areacodes.memory") || {};

// Works out the right choice for the question on screen, the way someone who knew every code would.
function rightChoice(page) {
  const label = text(page.$("#said .label")), code = asked(page);
  if (/state is calling/.test(label)) return areasOf(page, code)[0].state;
  if (/call from/.test(label)) return choices(page).find(id => areasOf(page, code).some(a => a.codes[0] === id));
  const place = text(page.$("#said h2"));
  const area = page.AREAS.find(a => place === "Washington, DC" ? a.state === "DC" : place === `${a.cities[0]}, ${page.STATES[a.state].name}`);
  return choices(page).find(c => area.codes.includes(c));
}
function answer(page, ok = true) {
  const right = rightChoice(page);
  page.click(ok ? `[data-choice="${right}"]` : page.$$("[data-choice]").find(b => b.dataset.choice !== right));
  if (ok) page.tick(1000); else page.click(".actions .next");
}

/* ---------- Explore ---------- */

test("it opens on the whole country, ready to explore", t => {
  const page = open(t);
  assert.equal(page.$$("path.area").length, 235);
  assert.equal(text(page.$(".number")), "212");
  assert.equal(text(page.$("#said h2")), "Manhattan, New York");
  assert.deepEqual(page.$$("#meta [data-code]").map(text), ["212", "917", "646", "332"]);
  assert.ok(looks(page, "212").includes("selected"));
  assert.equal(page.$("#stats").hidden, true);
  assert.deepEqual(page.errors, []);
});

test("picking a place on the map shows its code, and flies to its state", t => {
  const page = open(t);
  const before = page.$("#map > g").getAttribute("transform");
  pickOnMap(page, "512");
  page.tick(1500);
  assert.equal(text(page.$("#said h2")), "Austin, Texas");
  assert.match(text(page.$("#note")), /512 started in 1947\. 737 was added later/);
  assert.notEqual(page.$("#map > g").getAttribute("transform"), before);
  assert.equal(page.saved("wb.areacodes.settings").at, "512");

  page.click('[data-code="737"]');
  assert.equal(text(page.$(".number")), "737");
  assert.match(text(page.$("#note")), /737 was added in 2013.*shares the area with 512/);
});

test("find works for a code, a city that isn't the biggest, a state, and nothing at all", t => {
  const page = open(t);
  const find = words => { page.type("#search", words); return text(page.$(".number")); };
  assert.equal(find("737"), "737");
  assert.equal(find("plano"), "214");
  assert.equal(text(page.$("#nohit")), "Plano is in the 214 area.");
  find("texas");
  assert.equal(page.$$("path.area:not(.dim)").length, page.AREAS.filter(a => a.state === "TX").length);
  find("zzz");
  assert.match(text(page.$("#nohit")), /Nothing matches/);
  find("");
  assert.equal(page.$$("path.area.dim").length, 0);
});

test("Previous and Next go around the set and stay inside it", t => {
  const page = open(t, { set: "UT", at: "801" });
  const seen = [];
  for (let i = 0; i < 4; i++) { seen.push(text(page.$(".number"))); page.click('[data-step="1"]'); }
  assert.deepEqual(seen, ["801", "435", "385", "801"]);
  page.click('[data-step="-1"]');
  assert.equal(text(page.$(".number")), "801");
  page.click('[data-step="-1"]');
  assert.equal(text(page.$(".number")), "385");
});

test("a link can open one code", t => {
  const page = open(t, {}, { hash: "#907" });
  assert.equal(text(page.$("#said h2")), "Anchorage, Alaska");
  assert.ok(page.$('[data-set="AK"][aria-pressed="true"]'));
});

test("Alaska and Hawaii step aside for a close-up of another state", t => {
  const page = open(t, { set: "TX", at: "512" });
  const hidden = id => page.$(`[data-state="${id}"]`).style.display === "none";
  assert.ok(hidden("AK") && hidden("HI") && !hidden("OK"));
  page.click('[data-set="HI"]');
  assert.ok(hidden("AK") && !hidden("HI"));
});

test("the arrow keys move around the map and Enter picks", t => {
  const page = open(t, { set: "TX", at: "512" });
  const path = page.$('path[data-area="915"]');
  path.focus();
  page.key(path, "ArrowRight");
  const next = page.document.activeElement;
  assert.notEqual(next.dataset.area, "915");
  page.key(next, "Enter");
  assert.equal(text(page.$(".number")), next.dataset.area);
});

/* ---------- questions ---------- */

for (const ask of ["state", "city", "code"]) {
  test(`there's always exactly one right choice when it asks for a ${ask}`, t => {
    const page = open(t, { mode: "test", set: "all", asks: [ask], count: "all" }, { seed: ask.length });
    start(page);
    for (let i = 0; i < 372; i++) {
      const picks = choices(page), code = asked(page);
      assert.equal(new Set(picks).size, 4, `four different choices for ${code}`);
      if (ask === "city") assert.equal(picks.filter(id => areasOf(page, code).some(a => a.codes[0] === id)).length, 1, `${code}: ${picks}`);
      if (ask === "code") {
        const right = rightChoice(page), area = page.AREAS.find(a => a.codes.includes(right) && looks(page, a.codes[0]).includes("asked"));
        assert.equal(picks.filter(c => area.codes.includes(c)).length, 1, `${area.codes}: ${picks}`);
      }
      page.click(`[data-choice="${rightChoice(page)}"]`);
      page.tick(650);
    }
    assert.match(said(page), /100%.*372\/372/);
  });
}

test("one state never asks which state, and a one-code state never asks for the map", t => {
  const kinds = set => { const page = open(t, { mode: "test", set }); return page.$$('[data-key="asks"]').map(text); };
  assert.deepEqual(kinds("TX"), ["City", "Code", "Map"]);
  assert.deepEqual(kinds("AK"), ["State", "Code"]);
  assert.deepEqual(kinds("all"), ["State", "City", "Code", "Map"]);
});

test("the last kind of question can't be switched off", t => {
  const page = open(t, { mode: "test", set: "all", asks: ["state"] });
  page.click('[data-key="asks"][data-value="state"]');
  assert.match(text(page.$("#lastask")), /At least one/);
  assert.deepEqual(page.$$('[data-key="asks"][aria-pressed="true"]').map(text), ["State"]);
});

test("the map never shows the code being asked about", t => {
  const page = open(t, { mode: "learn", set: "UT", asks: ["city", "code", "map"] });
  start(page);
  for (let i = 0; i < 30; i++) {
    if (page.$("[data-extra]")) page.click("[data-extra]");
    if (page.$("[data-ready]")) page.click("[data-ready]");
    const code = asked(page);
    if (code) assert.ok(!labels(page).some(l => l.includes(code)), `${code} is on the map: ${labels(page)}`);
    else assert.ok(labels(page).includes("?"));
    if (choices(page).length) answer(page);
    else { pickOnMap(page, areasOf(page, code)[0].codes[0]); page.tick(1000); }
  }
});

test("on the map, any place in the right state counts when there are several states", t => {
  const page = open(t, { mode: "test", set: "pacific", asks: ["map"] });
  start(page);
  const { state } = areasOf(page, asked(page))[0];
  pickOnMap(page, page.AREAS.filter(a => a.state === state).at(-1).codes[0]);
  assert.match(said(page), /Right/);
  page.tick(650);
  const next = areasOf(page, asked(page))[0].state, wrong = ["CA", "OR"].find(s => s !== next);
  pickOnMap(page, page.AREAS.find(a => a.state === wrong).codes[0]);
  assert.match(said(page), /Not quite/);
  assert.ok(page.$$(`[data-state="${wrong}"] .area`).every(p => p.classList.contains("no")));
});

test("a code that covers two places can be picked at either one", t => {
  for (const place of ["212", "718"]) {
    const page = open(t, { mode: "test", set: "NY", asks: ["map"], count: "all" });
    start(page);
    while (asked(page) !== "917") { pickOnMap(page, areasOf(page, asked(page))[0].codes[0]); page.tick(650); }
    pickOnMap(page, place);
    assert.match(said(page), /Right/, place);
    page.close();
  }
});

test("typing takes a state's name, its two letters or a small slip", t => {
  const page = open(t, { mode: "test", set: "all", asks: ["state"], answer: "type", count: "25" });
  start(page);
  const say = make => {
    const s = areasOf(page, asked(page))[0].state;
    page.type("[data-type] input", make(s, page.STATES[s].name));
    page.fire("[data-type]", "submit");
    const ok = /Right/.test(said(page));
    if (ok) page.tick(650); else page.click(".next");
    return ok;
  };
  assert.ok(say(s => s.toLowerCase()));
  assert.ok(say((s, name) => name.toUpperCase()));
  while (page.STATES[areasOf(page, asked(page))[0].state].name.length < 7) say(s => s);
  assert.ok(say((s, name) => name.slice(0, 3) + name.slice(4)));
  assert.ok(!say(() => "Atlantis"));
});

test("typing takes any code of the place, and says so when it's a different one", t => {
  const page = open(t, { mode: "test", set: "all", asks: ["code"], answer: "type", count: "all" });
  start(page);
  for (;;) {
    const area = page.AREAS.find(a => looks(page, a.codes[0]).includes("asked"));
    page.type("[data-type] input", "12");
    page.fire("[data-type]", "submit");
    assert.match(text(page.$("#note")), /three digits/);   // and it isn't marked wrong
    for (const code of area.codes) if (area.codes.length > 1) { page.type("[data-type] input", code); break; }
    if (area.codes.length === 1) page.type("[data-type] input", area.codes[0]);
    page.fire("[data-type]", "submit");
    assert.match(said(page), /Right/);
    const other = /covers it too/.test(text(page.$("#note")));
    page.tick(650);
    if (other) break;
  }
});

/* ---------- modes ---------- */

test("Learn introduces a code before asking, and two in a row makes it known", t => {
  const page = open(t, { mode: "learn", set: "WY", asks: ["state"] });
  start(page);
  assert.match(said(page), /307 New code Cheyenne, Wyoming/);
  page.click("[data-ready]");
  answer(page);
  assert.equal(memory(page)["state:307"].box, 1);
  answer(page);
  assert.match(text(page.$("#said h2")), /caught up/);
  assert.match(text(page.$("#note")), /next review is in 24 hours/);
  assert.match(text(page.$('[data-set="WY"] .count')), /1 of 1 known/);
});

test("Learn brings a miss back two questions later", t => {
  const page = open(t, { mode: "learn", set: "UT", asks: ["city"] });
  start(page);
  page.click("[data-ready]");
  const missed = asked(page);
  answer(page, false);
  const order = [];
  while (order.length < 3) { if (page.$("[data-ready]")) page.click("[data-ready]"); order.push(asked(page)); answer(page); }
  assert.ok(order.indexOf(missed) >= 1, `${missed} came back in ${order}`);
});

test("finding a code's state and finding its own area are remembered apart", t => {
  const page = open(t, { mode: "test", set: "UT", asks: ["map"] });
  start(page);
  const code = asked(page);
  pickOnMap(page, areasOf(page, code)[0].codes[0]);
  assert.deepEqual(Object.keys(memory(page)), [`area:${code}`]);
});

test("Test scores the round, saves the best and lists the misses", t => {
  const page = open(t, { mode: "test", set: "all", asks: ["state"], count: "10" });
  start(page);
  answer(page, false);
  for (let i = 0; i < 9; i++) answer(page);
  assert.match(said(page), /90%.*9\/10/);
  assert.equal(page.saved("wb.areacodes.misses").length, 1);
  assert.equal(Object.values(page.saved("wb.areacodes.bests"))[0].score, 9);
  page.click("[data-practice]");
  assert.ok(page.$('[data-set="misses"][aria-pressed="true"]'));
  assert.ok(page.$('[data-key="mode"][data-value="learn"][aria-pressed="true"]'));
});

test("Sprint stops after 60 seconds, not counting time spent reading", t => {
  const page = open(t, { mode: "sprint", set: "all", asks: ["state"] });
  start(page);
  answer(page); answer(page);
  page.tick(57500);
  assert.ok(!page.$("[data-practice]") && asked(page));
  page.tick(1000);
  assert.match(said(page), /Sprint finished 2 right/);
});

test("Survival ends on the third miss", t => {
  const page = open(t, { mode: "survival", set: "all", asks: ["city"] });
  start(page);
  const lives = () => page.$(".lives").getAttribute("aria-label");
  assert.equal(lives(), "3 left");
  answer(page); answer(page, false); answer(page); answer(page, false);
  assert.equal(lives(), "1 left");
  answer(page, false);
  assert.match(said(page), /Survival finished 2 right/);
  assert.equal(page.saved("wb.areacodes.misses").length, 3);
});

test("Survival can be won, and never repeats a code", t => {
  const page = open(t, { mode: "survival", set: "NV", asks: ["city"] });
  start(page);
  const seen = [];
  for (let i = 0; i < 3; i++) { seen.push(asked(page)); answer(page); }
  assert.equal(new Set(seen).size, 3);
  assert.match(said(page), /3 right That’s every code in the set/);
});

test("Fill lights up each code once, and explains the ones that don't count", t => {
  const page = open(t, { mode: "fill", set: "UT" });
  start(page);
  const enter = code => { page.type("#fill", code); return text(page.$("#note")); };
  assert.equal(enter("801"), "801 is Salt Lake City, Utah.");
  assert.ok(looks(page, "801").includes("fresh"));
  assert.equal(enter("801"), "You already have 801.");
  assert.equal(enter("212"), "212 is Manhattan, New York, which isn’t in this set.");
  assert.equal(enter("999"), "999 isn’t a US area code.");
  assert.equal(page.$("#fill").value, "");
  enter("385"); enter("435");
  assert.match(said(page), /Fill finished 3\/3/);
});

test("number keys answer, and the letters of a typed code play phone tones", t => {
  const page = open(t, { mode: "test", set: "all", asks: ["state"] });
  start(page);
  page.key(page.document.body, "1");
  assert.match(text(page.$("#said .label")), /Right|Not quite/);
  page.close();

  const typing = open(t, { mode: "fill", set: "UT" });
  start(typing);
  const box = typing.$("#fill");
  box.value = "5";
  box.dispatchEvent(new typing.window.InputEvent("input", { data: "5", bubbles: true }));
  assert.deepEqual(typing.sounds, [770, 1336]);   // the two notes for 5
});

/* ---------- leaving, and what's saved ---------- */

test("changing sets partway through a test asks first", t => {
  const page = open(t, { mode: "test", set: "all", asks: ["state"] });
  start(page);
  answer(page);
  page.click('[data-set="big"]');
  assert.equal(page.$("#leave").open, true);
  page.click('#leave [value="keep"]');
  assert.ok(page.$('[data-set="all"][aria-pressed="true"]') && asked(page));
  page.click('[data-set="big"]');
  page.click('#leave [value="end"]');
  assert.ok(page.$('[data-set="big"][aria-pressed="true"]') && page.$("[data-start]"));
});

test("damaged or outdated saves don't stop it from opening", t => {
  for (const settings of [null, 5, "x", { mode: "nope", set: "nope", asks: 7, color: 1, at: "000", count: 3 }, { set: "misses" }, { mode: "test", asks: [] }]) {
    const page = open(t, settings, { memory: [1], bests: "no", misses: { a: 1 } });
    assert.deepEqual(page.errors, []);
    assert.ok(page.$("#said h2"), JSON.stringify(settings));
    page.close();
  }
  const blocked = openPage("games/area-codes/index.html", { t, storageBlocked: true });
  assert.deepEqual(blocked.errors, []);
});

test("it only saves under its own names", t => {
  const page = open(t, { mode: "test", set: "all", asks: ["state"] });
  start(page);
  answer(page); answer(page, false);
  page.click("[data-finish]");
  const names = Object.keys(page.window.localStorage);
  assert.deepEqual(names.filter(n => !n.startsWith("wb.areacodes.")), []);
});

test("a code known days ago comes back when it's due", t => {
  const m = { box: 2, due: START - DAY, seen: 2, right: 2 };
  const page = open(t, { mode: "learn", set: "NV", asks: ["city"] }, { memory: { "city:702": { ...m, due: START + DAY }, "city:775": m, "city:725": { ...m, due: START + DAY } } });
  start(page);
  assert.equal(asked(page), "775");
});
