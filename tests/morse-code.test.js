// Morse Code: the alphabet and its phrases, lessons, the four ways to practice, the sprint and the translator.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const open = (t, { settings = {}, saved = {}, ...options } = {}) =>
  openPage("games/morse-code/index.html", { t, saved: { "wb.morse.settings": settings, ...saved }, ...options });
const text = el => el.textContent.replace(/\s+/g, " ").trim();
const title = page => text(page.$("#stage h2"));
const TONE = 600;

// Reads the marks drawn on the page back into dots and dashes.
const drawn = el => [...el.querySelectorAll(".code > span")].map(s => [...s.children].map(i => i.classList.contains("d") ? "-" : ".").join("")).join(" ");
const asked = page => page.window.Morse.decode(drawn(page.$("#tape")).replace(/ /g, " "));
const wanted = page => page.$("#word").textContent;
const answer = (page, say) => page.click(`[data-answer="${say}"]`);
// Taps with the space bar, held the way a person would hold it.
function tap(page, code, hold = { ".": 90, "-": 320 }) {
  for (const mark of code) {
    page.key(page.document.body, " ");
    page.tick(hold[mark]);
    page.fire(page.document, "keyup", { key: " " });
    page.tick(120);
  }
}
const tapWord = (page, word) => { for (const c of word) tap(page, page.window.Morse.CODES[c]); };
function replyRight(page) {
  if (page.$("#word")) tapWord(page, wanted(page)); else answer(page, asked(page));
}

// ---------- the alphabet ----------

test("the codes are International Morse code", t => {
  const { CODES, LETTERS, NUMBERS } = open(t).window.Morse;
  const letters = ".- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..";
  const numbers = ".---- ..--- ...-- ....- ..... -.... --... ---.. ----. -----";
  assert.equal(LETTERS.map(c => CODES[c]).join(" "), letters);
  assert.equal(NUMBERS.map(c => CODES[c]).join(" "), numbers);
  assert.equal(new Set(Object.values(CODES)).size, Object.keys(CODES).length, "no two share a code");
});

test("every phrase has the rhythm of its letter", t => {
  const { CODES, PHRASES, LETTERS } = open(t).window.Morse;
  for (const c of LETTERS) {
    const beats = PHRASES[c].split(/[\s-]+/).map(s => s === s.toUpperCase() ? "-" : ".").join("");
    // "a" is a small syllable, and the letter X on its own is a big one, which is what capitals already say.
    assert.equal(beats, CODES[c], `${c}: ${PHRASES[c]}`);
  }
});

test("the lessons teach every letter and number once, and words only after that", t => {
  const { LESSONS, LETTERS, NUMBERS, WORDS, CODES } = open(t).window.Morse;
  const taught = LESSONS.flatMap(l => [...(l.chars || [])]);
  assert.deepEqual([...taught].sort(), [...LETTERS, ...NUMBERS].sort());
  assert.ok(LESSONS.at(-1).words.length > 3);
  for (const w of [...WORDS, ...LESSONS.at(-1).words]) assert.ok([...w].every(c => CODES[c]), w);
  assert.equal(new Set(WORDS).size, WORDS.length);
});

test("messages go to Morse and back", t => {
  const { encode, decode, missing, isCode } = open(t).window.Morse;
  assert.equal(encode("Hi you"), ".... .. / -.-- --- ..-");
  assert.equal(decode(".... .. / -.-- --- ..-"), "HI YOU");
  assert.equal(decode("··· −−− ···"), "SOS", "other kinds of dots and dashes");
  assert.equal(encode("  Café – “déjà vu”  "), encode('CAFE - "DEJA VU"'));
  for (const s of ["SOS", "HELLO WORLD", "AREA 51, OK?", "A+B=C"]) assert.equal(decode(encode(s)), s);
  assert.equal(encode("hi 🙂 you"), encode("hi you"));
  assert.equal(missing("hi 🙂 #1").join(""), "🙂#");
  assert.ok(isCode("... --- ...") && isCode("-") && !isCode("well-known") && !isCode("") && !isCode("/ /"));
  assert.equal(decode("........"), "�");
});

// ---------- learn ----------

test("every lesson can be finished, asks for each letter twice, and leads to the next", t => {
  const page = open(t), { LESSONS } = page.window.Morse;
  assert.equal(page.$$("[data-lesson]").length, LESSONS.length);
  for (const [i, l] of LESSONS.entries()) {
    assert.equal(title(page), l.title);
    assert.equal(page.$$(".samples [data-hear]").length, (l.chars || l.words).length);
    page.click("[data-drill]");
    const seen = {};
    for (let n = 0; page.$("#feedback"); n++) {
      assert.ok(n < 20, `${l.id} ends`);
      const what = page.$("#word") ? wanted(page) : asked(page);
      assert.ok((l.chars || l.words).includes(what), what);
      (seen[what] ||= new Set()).add(page.$("#word") ? "tap" : "see");
      replyRight(page);
      page.tick(1000);
    }
    assert.equal(Object.keys(seen).length, (l.chars || l.words).length, `${l.id} asks for all of them`);
    if (l.chars && l.id !== "numbers") for (const [c, ways] of Object.entries(seen)) assert.equal(ways.size, 2, `${c} is read and tapped`);
    assert.match(text(page.$(".card p")), /You didn’t miss any/);
    if (LESSONS[i + 1]) page.click(".row [data-lesson]");
  }
  assert.equal(title(page), "You know Morse code");
  assert.equal(Object.keys(page.saved("wb.morse.learned")).length, LESSONS.length);
  page.click(".row [data-mode]");
  assert.equal(page.saved("wb.morse.settings").mode, "practice");
  assert.deepEqual(page.errors, []);
});

test("a wrong answer shows both letters, comes back later, and doesn't count", t => {
  const page = open(t);
  page.click("[data-drill]");
  const right = asked(page), wrong = page.$$("[data-answer]").map(b => b.dataset.answer).find(c => c !== right);
  answer(page, wrong);
  assert.match(text(page.$("#feedback")), new RegExp(`^It’s ${right}\\..*You picked ${wrong}:`));
  assert.match(text(page.$(".status")), /0 of 12/);
  page.tick(5000);
  const next = [];
  for (let i = 0; i < 4; i++) {
    if (page.$("[data-next]")) page.click("[data-next]");
    next.push(page.$("#word") ? "tap" : asked(page));
    replyRight(page);
    page.tick(1000);
  }
  assert.ok(next.includes(right), "asked again soon");
});

test("the page opens on the first lesson that isn't finished", t => {
  const page = open(t, { saved: { "wb.morse.learned": { short: true, sos: true } } });
  assert.equal(title(page), "The rest of the threes");
  assert.equal(page.$$(".lessons i").length, 2);
});

// ---------- playing it ----------

test("letters are played at the right length, with the marks lighting up in step", t => {
  const page = open(t, { settings: { mode: "practice", way: "hear", speed: "medium" } });
  page.tick(300);
  assert.equal(page.sounds.length, 0, "not before you're ready");
  page.click('[data-mode="learn"]');
  page.click('[data-hear="A"]');
  assert.deepEqual(page.sounds, [TONE, TONE]);
  const lit = () => page.$$('[data-hear="A"] .code i').map(i => i.classList.contains("lit"));
  page.tick(100); assert.deepEqual(lit(), [true, false]);
  page.tick(120); assert.deepEqual(lit(), [false, false]);
  page.tick(120); assert.deepEqual(lit(), [false, true]);
  page.tick(240); assert.deepEqual(lit(), [false, true], "a dash is three dots long");
  page.tick(200); assert.deepEqual(lit(), [false, false]);
});

test("the light never flashes more than three times a second, whatever the speed", t => {
  const page = open(t, { settings: { mode: "practice", way: "blink", set: "words", speed: "fast" } });
  const on = [];
  let was = false;
  for (let i = 0; i < 1500; i++) {
    page.tick(10);
    const lit = page.$("#lamp").classList.contains("on");
    if (lit && !was) on.push(page.now());
    was = lit;
  }
  assert.ok(on.length >= 2);
  for (let i = 3; i < on.length; i++) assert.ok(on[i] - on[i - 3] >= 1000, "four flashes start within a second");
  assert.equal(page.sounds.length, 0, "the light is silent");
});

test("hearing and watching never give the answer away in the page", t => {
  for (const way of ["hear", "blink"]) {
    const page = open(t, { settings: { mode: "practice", way } });
    page.tick(3000);
    assert.equal(page.$$(".question .code").length, 0, way);
    page.click("[data-hint]");
    const c = page.window.Morse.decode(drawn(page.$("#written")));
    answer(page, c);
    assert.match(text(page.$("#feedback")), /^Right\./);
    assert.match(text(page.$(".status")), /1 of 1 right ?Streak 0/, "a hint doesn't build a streak");
  }
});

// ---------- the key ----------

test("a short press is a dot, a long one is a dash, and a pause ends the letter", t => {
  const page = open(t, { settings: { mode: "practice", way: "tap" } }), { CODES } = page.window.Morse;
  for (let i = 0; i < 12; i++) {
    const c = wanted(page);
    tap(page, CODES[c], { ".": 190, "-": 210 });
    assert.match(text(page.$("#feedback")), /^Right\./, c);
    page.tick(1000);
  }
  while (CODES[wanted(page)].length < 2) { tapWord(page, wanted(page)); page.tick(1000); }
  const c = wanted(page), half = CODES[c].slice(0, 1);
  tap(page, half);
  assert.equal(text(page.$("#feedback")), "", "waits for the rest");
  page.tick(1300);
  assert.match(text(page.$("#feedback")), new RegExp(`^That was ${half === "." ? "E" : "T"}\\.`));
});

test("the key works with a finger, and letting go anywhere ends the press", t => {
  const page = open(t, { settings: { mode: "practice", way: "tap" } });
  page.fire("#key", "pointerdown", { button: 0, pointerId: 1 });
  assert.ok(page.$("#key").classList.contains("down"));
  page.tick(300);
  assert.equal(drawn(page.$("#tape")), "-", "stretches into a dash while it's held");
  page.fire(page.window, "pointerup", { pointerId: 1 });
  assert.ok(!page.$("#key")?.classList.contains("down"));
  page.fire(page.window, "pointerup", { pointerId: 1 });
  assert.deepEqual(page.errors, []);
});

test("two keys, and the . and - keys, make whole marks", t => {
  const page = open(t, { settings: { mode: "practice", way: "tap", keys: "two" } }), { CODES } = page.window.Morse;
  assert.equal(page.$("#key"), null);
  for (const m of CODES[wanted(page)]) page.click(`[data-mark="${m}"]`);
  assert.match(text(page.$("#feedback")), /^Right\./);
  page.tick(1000);
  for (const m of CODES[wanted(page)]) page.key(page.document.body, m);
  assert.match(text(page.$("#feedback")), /^Right\./);
});

test("a wrong letter in a word gets another go, but the word doesn't count", t => {
  const page = open(t, { settings: { mode: "practice", way: "tap", set: "words" } });
  const word = wanted(page), first = word[0];
  tap(page, first === "E" ? "-" : ".");
  page.tick(1300);
  assert.match(text(page.$("#feedback")), new RegExp(`Try the ${first} again`));
  tapWord(page, word);
  assert.match(text(page.$("#feedback")), /^You got there, but not in one go\./);
  assert.match(text(page.$(".status")), /0 of 1 right/);
  page.click("[data-next]");
  tapWord(page, wanted(page));
  assert.match(text(page.$("#feedback")), /^Right\./);
});

// ---------- practice and sprint ----------

test("practice asks for the kind picked, and answers can be typed", t => {
  const { Morse } = open(t).window;
  for (const [set, from] of [["letters", Morse.LETTERS], ["numbers", Morse.NUMBERS], ["words", Morse.WORDS]]) {
    const page = open(t, { settings: { mode: "practice", way: "see", set } });
    for (let i = 0, last = ""; i < 20; i++) {
      const it = asked(page);
      assert.ok(from.includes(it) && it !== last, it);
      last = it;
      const options = page.$$("[data-answer]").map(b => b.dataset.answer);
      assert.equal(options.length, set === "words" ? 4 : from.length);
      assert.equal(new Set(options).size, options.length);
      page.key(page.document.body, set === "words" ? String(options.indexOf(it) + 1) : it.toLowerCase());
      assert.match(text(page.$("#feedback")), /^Right\./);
      page.tick(1000);
    }
    assert.match(text(page.$(".status")), /20 of 20 right ?Streak 20/);
  }
});

test("letters you don't know yet come up more often", t => {
  const streaks = Object.fromEntries([..."ABCDEFGHIJKLMNOPQRSTUVWXY"].map(c => [c, 3]));
  const page = open(t, { settings: { mode: "practice", way: "see" }, saved: { "wb.morse.streaks": streaks } });
  let z = 0;
  for (let i = 0; i < 300; i++) {
    const it = asked(page);
    if (it === "Z") { z++; answer(page, "A"); page.click("[data-next]"); } else { answer(page, it); page.tick(1000); }
  }
  assert.ok(z > 300 / 26 * 1.5, `Z came up ${z} times`);
});

test("a sprint lasts 60 seconds, can skip, and keeps the best for each kind", t => {
  const page = open(t, { settings: { mode: "sprint", way: "see", set: "letters" } });
  page.click("[data-sprint]");
  for (let i = 0; i < 5; i++) { answer(page, asked(page)); page.tick(400); }
  page.click("[data-skip]");
  page.tick(2000);
  assert.match(text(page.$(".status")), /5 right/);
  page.tick(60000);
  assert.match(title(page), /5 right/);
  assert.deepEqual(page.saved("wb.morse.bests"), { "see.letters": 5 });
  page.click("[data-sprint]");
  page.tick(61000);
  assert.match(text(page.$(".card p")), /Your best is 5/);
  page.click('[data-option="set"][data-value="numbers"]');
  assert.doesNotMatch(text(page.$(".card p")), /Your best/);
});

// ---------- translate ----------

test("the translator writes, reads and plays messages", t => {
  const page = open(t, { settings: { mode: "translate" } });
  page.type("#message", "Hi you");
  assert.equal(page.$$("#out .word").length, 2);
  assert.equal(drawn(page.$("#out")), ".... .. -.-- --- ..-");
  page.click("[data-send]");
  assert.equal(page.sounds.length, 4 + 2 + 4 + 3 + 3);
  page.type("#message", "... --- ...");
  assert.equal(text(page.$("#out")), "SOS");
  page.type("#message", "hi 🙂");
  assert.match(text(page.$("#out")), /no Morse code for 🙂/);
  page.type("#message", "<img src=x>");
  assert.equal(page.$$("#out img").length, 0);
  page.type("#message", "");
  page.click("[data-send]");
  assert.deepEqual(page.errors, []);
});

test("tapping your own turns gaps into letters and spaces", t => {
  const page = open(t, { settings: { mode: "translate" } }), { CODES } = page.window.Morse;
  for (const c of "HI") { tap(page, CODES[c]); page.tick(800); }
  page.tick(1500);
  tap(page, CODES.U); page.tick(800);
  assert.equal(page.$("#said").textContent, "HI U");
  page.click("[data-clear]");
  page.tick(5000);
  assert.equal(text(page.$("#said")), "Your message shows up here.");
});

// ---------- odds and ends ----------

test("typing in the message box doesn't work the key", t => {
  const page = open(t, { settings: { mode: "translate" } });
  assert.equal(page.key("#message", " "), true, "the space is typed as usual");
  page.tick(400);
  assert.equal(drawn(page.$("#tape")), "");
});

test("leaving halfway stops the sound, the clock and the light", t => {
  const page = open(t, { settings: { mode: "sprint", way: "blink" } });
  page.click("[data-sprint]");
  page.tick(500);
  page.click('[data-mode="learn"]');
  page.tick(200);
  assert.equal(page.waiting(), 0);
  page.tick(70000);
  assert.equal(title(page), "The short ones");
});

test("damaged settings, blocked storage and the sound switch are all handled", t => {
  const odd = open(t, { settings: { mode: "x", way: 1, set: null, speed: "warp", keys: [] }, saved: { "wb.morse.learned": 5, "wb.morse.streaks": "x", "wb.morse.bests": [] } });
  assert.equal(title(odd), "The short ones");
  const blocked = open(t, { storageBlocked: true });
  blocked.click("[data-drill]");
  replyRight(blocked);
  assert.ok(blocked.sounds.length > 0);
  const quiet = open(t, { settings: { mode: "practice", way: "tap" }, saved: { "wb.look": { sound: false } } });
  tapWord(quiet, wanted(quiet));
  assert.equal(quiet.sounds.length, 0);
  quiet.click('[data-option="way"][data-value="hear"]');
  quiet.tick(3000);
  assert.ok(quiet.sounds.length > 0, "Hear can't work without sound, so it always plays");
  for (const page of [odd, blocked, quiet]) assert.deepEqual(page.errors, []);
});
