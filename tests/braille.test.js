// Braille: the alphabet and its patterns, lessons, reading, feeling and writing, the sprint and the translator.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const open = (t, { settings = {}, saved = {}, ...options } = {}) =>
  openPage("games/braille/index.html", { t, saved: { "wb.braille.settings": settings, ...saved }, ...options });
const text = el => el.textContent.replace(/\s+/g, " ").trim();
const title = page => text(page.$("#stage h2"));
const plain = value => JSON.parse(JSON.stringify(value));   // lists made by the page, as the test's own

// Reads the dots drawn on the page.
const drawn = el => [...el.querySelectorAll(".cell")].map(c => [...c.children].map((i, n) => i.classList.contains("on") ? n + 1 : "").join(""));
// What the plate says, worked out from its dots and the answers on offer.
function asked(page) {
  const { cells } = page.window.Braille, shown = drawn(page.$("#plate")).join(" ");
  return page.$$("[data-answer]").map(b => b.dataset.answer).find(a => cells(a).map(c => c.dots).join(" ") === shown);
}
const wanted = page => page.$("#word").textContent;
const answer = (page, say) => page.click(`[data-answer="${say}"]`);
const press = (page, dots) => { for (const d of dots) page.click(`[data-dot="${d}"]`); };
const write = (page, word) => { for (const s of page.window.Braille.steps(word)) { press(page, s.dots); page.click("[data-check]"); } };
const replyRight = page => page.$("#word") ? write(page, wanted(page)) : answer(page, asked(page));

const KEYS = { 1: "KeyF", 2: "KeyD", 3: "KeyS", 4: "KeyJ", 5: "KeyK", 6: "KeyL" };
function chord(page, dots) {
  const body = page.document.body;
  for (const d of dots) page.key(body, "x", { code: KEYS[d] });
  for (const d of dots) page.fire(page.document, "keyup", { key: "x", code: KEYS[d] });
}

// ---------- the alphabet ----------

test("the cells are Unified English Braille", t => {
  const { LETTERS, NUMBERS, CODES, DIGITS, SIGNS, MARKS, SHORTCUTS, toChar } = open(t).window.Braille;
  const all = (list, from) => list.map(x => [].concat(from[x]).map(toChar).join("")).join(" ");
  assert.equal(all([...LETTERS], CODES), "⠁ ⠃ ⠉ ⠙ ⠑ ⠋ ⠛ ⠓ ⠊ ⠚ ⠅ ⠇ ⠍ ⠝ ⠕ ⠏ ⠟ ⠗ ⠎ ⠞ ⠥ ⠧ ⠺ ⠭ ⠽ ⠵");
  assert.equal(all([...NUMBERS], DIGITS), "⠁ ⠃ ⠉ ⠙ ⠑ ⠋ ⠛ ⠓ ⠊ ⠚");
  assert.equal(all(["capital", "number", "letter"], SIGNS), "⠠ ⠼ ⠰");
  assert.equal(all([...".,?!'-:;“”()/&@#%$+=*"], MARKS), "⠲ ⠂ ⠦ ⠖ ⠄ ⠤ ⠒ ⠆ ⠦ ⠴ ⠐⠣ ⠐⠜ ⠸⠌ ⠈⠯ ⠈⠁ ⠸⠹ ⠨⠴ ⠈⠎ ⠐⠖ ⠐⠶ ⠐⠔");
  assert.equal(all("AND FOR OF THE WITH".split(" "), SHORTCUTS), "⠯ ⠿ ⠷ ⠮ ⠾");
  const borrowed = "but can do every from go have just knowledge like more not people quite rather so that us very will it you as".toUpperCase().split(" ");
  assert.equal(all(borrowed, SHORTCUTS), "⠃ ⠉ ⠙ ⠑ ⠋ ⠛ ⠓ ⠚ ⠅ ⠇ ⠍ ⠝ ⠏ ⠟ ⠗ ⠎ ⠞ ⠥ ⠧ ⠺ ⠭ ⠽ ⠵");
  assert.equal(Object.keys(SHORTCUTS).length, 28);
});

test("what's said about each letter's shape and pattern is true", t => {
  const { LETTERS, CODES, pattern, note } = open(t).window.Braille;
  const sorted = s => [...s].sort().join("");
  const mirror = c => sorted([...CODES[c]].map(d => ({ 1: 4, 2: 5, 3: 6, 4: 1, 5: 2, 6: 3 })[d]));
  for (const c of LETTERS) {
    const p = pattern(c);
    if (p) { assert.equal(CODES[c], sorted(CODES[p.from] + p.added), c); assert.equal(note(c), `${p.from} plus dot ${p.added}`); }
  }
  assert.equal([...LETTERS].filter(c => !pattern(c)).join(""), "ABCDEFGHIJW");
  for (const [a, b] of ["DF", "EI", "HJ", "RW"]) assert.equal(mirror(a), CODES[b], `${a} and ${b} are mirror images`);
  assert.equal(CODES.G, "1245");
  const corner = { 1: "top left", 2: "bottom left", 4: "top right", 5: "bottom right" };
  for (const c of "DFHJ") assert.equal(note(c), `The square, missing the ${corner[[..."1245"].find(d => !CODES[c].includes(d))]}`);
});

test("the practice words look the same on a real sign, with no shortcuts hiding inside", t => {
  const { WORDS, LESSONS, SHORTCUTS, CODES } = open(t).window.Braille;
  const groups = "and for of the with ar ch ed er gh ou ow sh st th wh en in ing be. con. dis. .ea. .bb. .cc. .ff. .gg. day ever father here know lord mother name one part question right some time under upon where whose word work world young cannot character had many spirit their these those through ought ound ance ence sion tion less ness ment ful ity ong ount".split(" ");
  const has = (w, g) => new RegExp(g.replace(/^\./, "(?<=.)").replace(/\.$/, "(?=.)"), "i").test(w);
  for (const w of [...WORDS, ...LESSONS.find(l => l.id === "words").items]) {
    assert.ok([...w].every(c => CODES[c]), w);
    assert.ok(!SHORTCUTS[w], `${w} is a shortcut`);
    assert.deepEqual(groups.filter(g => has(w, g)), [], w);
  }
  assert.equal(new Set(WORDS).size, WORDS.length);
});

test("the lessons teach every letter and number once", t => {
  const { LESSONS, LETTERS, NUMBERS } = open(t).window.Braille;
  const taught = plain(LESSONS).flatMap(l => l.items).filter(x => x.length === 1);
  assert.deepEqual(taught.sort(), [...LETTERS, ...NUMBERS].sort());
});

test("messages go to braille and back", t => {
  const { encode, toText, read, missing, isBraille } = open(t).window.Braille;
  const both = {
    "hello": "⠓⠑⠇⠇⠕", "Hello": "⠠⠓⠑⠇⠇⠕", "HELP me": "⠠⠠⠓⠑⠇⠏ ⠍⠑", "A": "⠠⠁", "McDonald": "⠠⠍⠉⠠⠙⠕⠝⠁⠇⠙", "USA-UK": "⠠⠠⠥⠎⠁⠤⠠⠠⠥⠅",
    "Room 214": "⠠⠗⠕⠕⠍ ⠼⠃⠁⠙", "3b": "⠼⠉⠰⠃", "3rd": "⠼⠉⠗⠙", "4x4": "⠼⠙⠭⠼⠙", "5B": "⠼⠑⠠⠃", "2.5, 1,000": "⠼⠃⠲⠑⠂ ⠼⠁⠂⠚⠚⠚", ".5": "⠼⠲⠑",
    "50% off!": "⠼⠑⠚⠨⠴ ⠕⠋⠋⠖", "it's 7:30.": "⠊⠞⠄⠎ ⠼⠛⠒⠼⠉⠚⠲", "why?": "⠺⠓⠽⠦", "“hi”": "⠦⠓⠊⠴", "a@b (or c/d)": "⠁⠈⠁⠃ ⠐⠣⠕⠗ ⠉⠸⠌⠙⠐⠜"
  };
  for (const [message, braille] of Object.entries(both)) {
    assert.equal(toText(encode(message)), braille, message);
    assert.equal(read(braille), message, braille);
  }
  assert.equal(toText(encode('  "Café"  ')), "⠦⠠⠉⠁⠋⠑⠴", "accents and straight quotes");
  assert.equal(read("⠮ ⠉⠁⠞ ⠯ ⠙⠕⠛"), "the cat and dog", "the five words with cells of their own");
  assert.equal(read("⠁⠀⠃"), "a b", "a blank braille cell is a space");
  assert.equal(read("⠡"), "�");
  assert.equal(missing("hi 🙂 ^1").join(""), "🙂^");
  assert.equal(toText(encode("🙂 hi")), "⠓⠊");
  assert.ok(isBraille("⠓⠊ ⠽⠕⠥") && !isBraille("hi") && !isBraille("") && !isBraille("⠓i") && !isBraille(" "));
});

// ---------- learn ----------

test("every lesson can be finished and leads to the next", t => {
  const page = open(t), LESSONS = plain(page.window.Braille.LESSONS);
  for (const [i, l] of LESSONS.entries()) {
    assert.equal(title(page), l.title);
    assert.equal(page.$$(".samples li").length, l.items.length);
    page.click("[data-drill]");
    const done = { read: [], write: [] };
    for (let n = 0; page.$("#feedback"); n++) {
      assert.ok(n < 30, `${l.id} ends`);
      done[page.$("#word") ? "write" : "read"].push(page.$("#word") ? wanted(page) : asked(page));
      replyRight(page);
      page.tick(1000);
    }
    assert.deepEqual([...done.read].sort(), [...l.items].sort(), `${l.id} asks for everything once`);
    assert.equal(new Set(done.write).size, l.write || l.items.length);
    assert.match(text(page.$(".card p")), /You didn’t miss any/);
    if (LESSONS[i + 1]) page.click(".row [data-lesson]");
  }
  assert.equal(title(page), "You know the basics");
  assert.equal(Object.keys(page.saved("wb.braille.learned")).length, LESSONS.length);
  page.click(".row [data-mode]");
  assert.equal(page.saved("wb.braille.settings").mode, "practice");
  assert.deepEqual(page.errors, []);
});

test("a wrong answer shows both letters, comes back later, and doesn't count", t => {
  const page = open(t);
  page.click("[data-drill]");
  const right = asked(page), wrong = page.$$("[data-answer]").map(b => b.dataset.answer).find(c => c !== right);
  answer(page, wrong);
  assert.match(text(page.$("#feedback")), new RegExp(`^It’s ${right}\\..*You picked ${wrong}:`));
  assert.match(text(page.$(".status")), /0 of 10/);
  page.tick(5000);
  const next = [];
  for (let i = 0; i < 4; i++) {
    if (page.$("[data-next]")) page.click("[data-next]");
    next.push(page.$("#word") ? "" : asked(page));
    replyRight(page);
    page.tick(1000);
  }
  assert.ok(next.includes(right), "asked again soon");
});

test("the page opens on the first lesson that isn't finished", t => {
  const page = open(t, { saved: { "wb.braille.learned": { first: true, square: true } } });
  assert.equal(title(page), "Add dot 3");
  assert.equal(page.$$(".lessons i").length, 2);
  assert.equal(page.$$(".samples .new").length, 5, "the added dot stands out in each");
});

// ---------- reading ----------

test("practice asks for the kind picked, and answers can be typed", t => {
  const { LETTERS, WORDS, SHORTCUTS } = open(t).window.Braille;
  const fits = { letters: a => LETTERS.includes(a), numbers: a => /^(\d|[1-9]\d{1,2})$/.test(a), words: a => WORDS.includes(a), shortcuts: a => !!SHORTCUTS[a] };
  for (const set of Object.keys(fits)) {
    const page = open(t, { settings: { mode: "practice", set } });
    for (let i = 0, last = ""; i < 40; i++) {
      const it = asked(page), options = page.$$("[data-answer]").map(b => b.dataset.answer);
      assert.ok(it && fits[set](it) && it !== last, `${set}: ${it}`);
      last = it;
      assert.equal(new Set(options).size, options.length);
      assert.equal(options.length, it.length > 1 ? 4 : set === "letters" ? 26 : 10);
      for (const o of options) assert.ok(fits[set](o), o);
      page.key(page.document.body, it.length > 1 ? String(options.indexOf(it) + 1) : it.toLowerCase());
      assert.match(text(page.$("#feedback")), /^Right\./);
      page.tick(1000);
    }
    assert.match(text(page.$(".status")), /40 of 40 right ?Streak 40/);
  }
});

test("a hint helps without naming the answer, and doesn't build a streak", t => {
  for (const set of ["letters", "numbers", "words", "shortcuts"]) {
    const page = open(t, { settings: { mode: "practice", set } }), it = asked(page);
    page.click("[data-hint]");
    const hint = text(page.$("#feedback"));
    assert.ok(hint.length > 5);
    assert.doesNotMatch(hint, new RegExp(`\\b${it}\\b`), set);
    answer(page, it);
    assert.match(text(page.$(".status")), /1 of 1 right ?Streak 0/);
  }
});

test("guides can be turned off without changing the question", t => {
  const page = open(t, { settings: { mode: "practice" } }), before = asked(page);
  page.click('[data-option="guides"][data-value="off"]');
  assert.ok(page.$("#plate").classList.contains("bare"));
  assert.equal(asked(page), before);
  answer(page, before);
  page.tick(1000);
  assert.ok(page.$("#plate").classList.contains("bare"), "and they stay off");
});

test("letters you don't know yet come up more often", t => {
  const streaks = Object.fromEntries([..."ABCDEFGHIJKLMNOPQRSTUVWXY"].map(c => [c, 3]));
  const page = open(t, { settings: { mode: "practice" }, saved: { "wb.braille.streaks": streaks } });
  let z = 0;
  for (let i = 0; i < 300; i++) {
    const it = asked(page);
    if (it === "Z") { z++; answer(page, "A"); page.click("[data-next]"); } else { answer(page, it); page.tick(1000); }
  }
  assert.ok(z > 300 / 26 * 1.5, `Z came up ${z} times`);
});

// ---------- feeling ----------

// Lays the plate out, since there's no real layout here: each cell is 100 wide, with dots 40 apart and 20 across.
function layOut(page) {
  page.$$("#plate .cell").forEach((cell, c) => [...cell.children].forEach((dot, i) => {
    const left = c * 100 + 40 * Math.floor(i / 3), top = 40 * (i % 3);
    dot.getBoundingClientRect = () => ({ left, top, width: 20, height: 20 });
  }));
}
const move = (page, x, y, type = "pointermove") => page.fire("#plate", type, { clientX: x, clientY: y });

test("a blank plate gives nothing away until it's touched, and then each dot fades", t => {
  const page = open(t, { settings: { mode: "practice", way: "feel", set: "words" } }), { Braille } = page.window;
  assert.equal(page.$$("#plate .on").length, 0);
  assert.doesNotMatch(page.$("#plate .braille").getAttribute("aria-label"), /\d \d|dot/);
  layOut(page);
  const count = page.$$("#plate .cell").length, felt = Array.from({ length: count }, () => new Set());
  for (const row of [0, 1, 2]) {
    move(page, -50, 10 + 40 * row, "pointerdown");
    move(page, count * 100, 10 + 40 * row);   // one quick swipe, straight across
    drawn(page.$("#plate")).forEach((dots, c) => [...dots].forEach(d => felt[c].add(d)));
    page.fire("#plate", "pointerup");
    page.tick(1000);
    assert.equal(page.$$("#plate .on").length, 0, "faded again");
  }
  assert.ok(page.sounds.length > 0, "each one clicks");
  const word = felt.map(s => Braille.byDots[[...s].sort().join("")]).join("");
  answer(page, word);
  assert.match(text(page.$("#feedback")), /^Right\./);
  assert.equal(asked(page), word, "the plate shows itself at the end");
});

test("lifting a finger and starting somewhere else doesn't touch what's in between", t => {
  const page = open(t, { settings: { mode: "practice", way: "feel", set: "words" } });
  layOut(page);
  move(page, -50, 10, "pointerdown");
  page.fire("#plate", "pointerup");
  move(page, 1000, 10, "pointerdown");
  assert.equal(page.$$("#plate .on").length, 0);
});

test("Show me uncovers the plate", t => {
  const page = open(t, { settings: { mode: "practice", way: "feel" } });
  page.click("[data-hint]");
  answer(page, asked(page));
  assert.match(text(page.$(".status")), /1 of 1 right ?Streak 0/);
});

// ---------- writing ----------

test("letters are written by pressing dots, in any order, and a second press takes one back", t => {
  const page = open(t, { settings: { mode: "practice", way: "write" } }), { CODES, byDots } = page.window.Braille;
  page.click("[data-check]");
  assert.equal(text(page.$("#feedback")), "", "an empty cell isn't an answer");
  for (let i = 0; i < 8; i++) {
    const c = wanted(page), spare = [..."123456"].find(d => !CODES[c].includes(d));
    press(page, [...CODES[c]].reverse());
    press(page, spare + spare);
    page.click("[data-check]");
    assert.match(text(page.$("#feedback")), /^Right\./, c);
    page.tick(1000);
  }
  const c = wanted(page), wrong = c === "G" ? "A" : "G";
  press(page, CODES[wrong]);
  page.click("[data-check]");
  assert.match(text(page.$("#feedback")), new RegExp(`^That’s ${byDots[CODES[wrong]]}\\.`));
  assert.ok(page.$(".pad").classList.contains("wrong"));
});

test("the keyboard works like a braille typewriter", t => {
  const page = open(t, { settings: { mode: "practice", way: "write", set: "words" } }), { CODES } = page.window.Braille;
  const word = wanted(page);
  for (const c of word) chord(page, CODES[c]);
  assert.match(text(page.$("#feedback")), /^Right\./);
  page.tick(1000);
  const next = wanted(page);
  for (const d of CODES[next[0]]) page.key(page.document.body, d);
  page.key(page.document.body, "Enter");
  assert.equal(page.$$("#word .sent").length, 1, "numbers and Enter work too");
  // Switching away with a key held down doesn't leave it stuck.
  page.key(page.document.body, "f", { code: "KeyF" });
  page.fire(page.window, "blur");
  assert.equal(page.$$('.pad [aria-pressed="true"]').length, 0);
});

test("a wrong letter in a word gets another go, but the word doesn't count", t => {
  const page = open(t, { settings: { mode: "practice", way: "write", set: "words" } }), word = wanted(page);
  press(page, "123456");
  page.click("[data-check]");
  assert.match(text(page.$("#feedback")), new RegExp(`That isn’t a letter\\. Try the ${word[0]} again`));
  write(page, word);
  assert.match(text(page.$("#feedback")), /^You got there, but not in one go\./);
  assert.match(text(page.$(".status")), /0 of 1 right/);
  page.click("[data-next]");
  write(page, wanted(page));
  assert.match(text(page.$("#feedback")), /^Right\./);
});

test("numbers come with their sign, and shortcuts take one cell", t => {
  const numbers = open(t, { settings: { mode: "practice", way: "write", set: "numbers" } });
  for (let i = 0; i < 10; i++) {
    assert.equal(drawn(numbers.$("#plate"))[0], "3456");
    write(numbers, wanted(numbers));
    assert.match(text(numbers.$("#feedback")), /^Right\./);
    numbers.tick(1000);
  }
  const shortcuts = open(t, { settings: { mode: "practice", way: "write", set: "shortcuts" } });
  press(shortcuts, shortcuts.window.Braille.SHORTCUTS[wanted(shortcuts)]);
  shortcuts.click("[data-check]");
  assert.match(text(shortcuts.$("#feedback")), /^Right\./);
});

// ---------- sprint ----------

test("a sprint lasts 60 seconds, doesn't need Check, and keeps the best for each kind", t => {
  const page = open(t, { settings: { mode: "sprint", way: "write", set: "letters" } }), { CODES } = page.window.Braille;
  page.click("[data-sprint]");
  assert.equal(page.$("[data-check]"), null);
  for (let i = 0; i < 5; i++) { press(page, CODES[wanted(page)]); page.tick(400); }
  page.click("[data-skip]");
  page.tick(2000);
  assert.match(text(page.$(".status")), /5 right/);
  page.tick(60000);
  assert.match(title(page), /5 right/);
  assert.deepEqual(page.saved("wb.braille.bests"), { "write.letters": 5 });
  page.click('[data-option="way"][data-value="read"]');
  assert.doesNotMatch(text(page.$(".card p")), /Your best/);
  page.click("[data-sprint]");
  answer(page, asked(page));
  page.tick(61000);
  assert.equal(page.saved("wb.braille.bests")["read.letters"], 1);
});

// ---------- translate ----------

test("the translator writes braille with its signs, and reads it back", t => {
  const page = open(t, { settings: { mode: "translate" } });
  page.type("#message", "Room 12");
  assert.deepEqual(page.$$("#out small").map(text), ["capital", "R", "o", "o", "m", "number", "1", "2"]);
  assert.equal(page.$$("#out .word").length, 2);
  page.type("#message", "⠠⠓⠊ ⠼⠁⠃");
  assert.equal(text(page.$("#out")), "Hi 12");
  page.type("#message", "hi 🙂");
  assert.match(text(page.$("#out")), /no braille here for 🙂/);
  page.type("#message", "<img src=x>");
  assert.equal(page.$$("#out img").length, 0);
  page.type("#message", "");
  assert.equal(text(page.$("#out")), "");
  assert.deepEqual(page.errors, []);
});

test("Copy gives real braille characters, or plain text for braille", async t => {
  const copied = [];
  const page = open(t, { settings: { mode: "translate" }, before: w => { w.navigator.clipboard = { writeText: async s => { copied.push(s); } }; } });
  page.type("#message", "Hi you");
  page.click("[data-copy]");
  await page.settle();
  page.type("#message", "⠓⠊");
  page.click("[data-copy]");
  await page.settle();
  assert.deepEqual(copied, ["⠠⠓⠊ ⠽⠕⠥", "hi"]);
  assert.equal(text(page.$("#copied")), "Copied.");
});

test("writing your own spells it out, with spaces and erasing", t => {
  const page = open(t, { settings: { mode: "translate" } }), { CODES } = page.window.Braille, body = page.document.body;
  for (const c of "HI") { press(page, CODES[c]); page.click(".card [data-check]"); }
  page.click("[data-space]");
  page.click("[data-space]");
  chord(page, CODES.U);
  chord(page, CODES.S);
  assert.equal(text(page.$("#said")), "hi us", "two spaces in a row count as one");
  page.click("[data-erase]");
  page.key(body, "Backspace");
  page.key(body, "Backspace");
  assert.equal(text(page.$("#said")), "hi");
  for (let i = 0; i < 5; i++) page.click("[data-erase]");
  assert.equal(text(page.$("#said")), "Your message shows up here.");
  assert.equal(page.key("#message", "f", { code: "KeyF" }), true, "typing in the message box is just typing");
  assert.equal(page.$$('.pad [aria-pressed="true"]').length, 0);
});

// ---------- odds and ends ----------

test("leaving halfway stops the clock", t => {
  const page = open(t, { settings: { mode: "sprint" } });
  page.click("[data-sprint]");
  page.tick(500);
  page.click('[data-mode="learn"]');
  assert.equal(page.waiting(), 0);
  page.tick(70000);
  assert.equal(title(page), "The first five");
});

test("damaged settings, blocked storage and the sound switch are all handled", t => {
  const odd = open(t, { settings: { mode: "x", way: 1, set: null, guides: [] }, saved: { "wb.braille.learned": 5, "wb.braille.streaks": "x", "wb.braille.bests": [] } });
  assert.equal(title(odd), "The first five");
  const blocked = open(t, { storageBlocked: true });
  blocked.click("[data-drill]");
  replyRight(blocked);
  assert.ok(blocked.sounds.length > 0);
  const quiet = open(t, { settings: { mode: "practice", way: "write" }, saved: { "wb.look": { sound: false } } });
  write(quiet, wanted(quiet));
  assert.equal(quiet.sounds.length, 0);
  for (const page of [odd, blocked, quiet]) assert.deepEqual(page.errors, []);
});
