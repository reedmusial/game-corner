/* Braille: eight lessons, practice three ways, a one-minute sprint, and a translator. The alphabet and lessons are in braille.js. */
(() => {
  const { LETTERS, NUMBERS, MARKS, OWN, SHORTCUTS, WORDS, LESSONS, CODES, byDots, numberFor, isNumber, steps, cells, pattern, note, borrows,
    encode, missing, toText, isBraille, decode, read } = Braille;
  const { between, pick, shuffle, asObject, esc, settingsFor, note: play, beep } = Tips;
  const $ = id => document.getElementById(id), stage = $("stage");

  const MODES = { learn: "Learn", practice: "Practice", sprint: "Sprint", translate: "Translate" };
  const WAYS = { read: "Read", feel: "Feel", write: "Write" };
  const SETS = { letters: "Letters", numbers: "Numbers", words: "Words", shortcuts: "Shortcuts" };
  const GUIDES = { on: "Guides on", off: "Guides off" };   // the faint marks where a dot could be

  const SPRINT = 60000;
  const SURE = 3;         // right this many times in a row, a letter comes up less often
  const FADE = 900;       // how long a dot stays after a finger leaves it
  const KEYS = { KeyF: 1, KeyD: 2, KeyS: 3, KeyJ: 4, KeyK: 5, KeyL: 6 };   // laid out like a braille typewriter

  const settings = settingsFor("braille.settings", { mode: MODES, way: WAYS, set: SETS, guides: GUIDES });
  const learned = asObject(WB.get("braille.learned", {}));   // { lesson id: true }
  const bests = asObject(WB.get("braille.bests", {}));       // { "way.set": most right in a sprint }
  const streaks = asObject(WB.get("braille.streaks", {}));   // { letter: times right in a row }
  const save = () => WB.set("braille.settings", settings);

  let lesson = Math.max(0, LESSONS.findIndex(l => learned[l.id] !== true));   // the first one not finished
  let round = null;      // { type: "lesson" | "practice" | "sprint", q, answered, right, done, ... }
  let message = "Hello"; // what's in the box in Translate

  // ---------- drawing braille ----------

  const spoken = dots => dots ? `dot${dots.length > 1 ? "s" : ""} ${[...dots].join(" ")}` : "blank";
  const SPOTS = [1, 2, 3, 4, 5, 6];
  const cell = (dots, added = "") => `<span class="cell">${SPOTS.map(n => `<i class="${dots.includes(n) ? added.includes(n) ? "on new" : "on" : ""}"></i>`).join("")}</span>`;
  // A list of { dots, text, added }, as one picture. With labels, each cell has its letter underneath.
  const row = (list, { labels = false, name = list.map(c => spoken(c.dots)).join(", ") } = {}) =>
    `<span class="braille" role="img" aria-label="${name}">${list.map(c => labels ? `<span class="letter">${cell(c.dots)}<small>${c.text}</small></span>` : cell(c.dots, c.added)).join("")}</span>`;
  const letterRow = c => row([{ dots: CODES[c], added: pattern(c)?.added }]);

  const why = text => borrows(text) ? `The letter ${borrows(text)} on its own.` : SHORTCUTS[text] ? "It has a cell of its own." : `${note(text)}.`;
  const single = text => text.length === 1 && !isNumber(text);
  const explain = text => `<div class="tells"><b>${text}</b>${single(text) ? letterRow(text) : row(cells(text), { labels: !SHORTCUTS[text] })}${
    single(text) || SHORTCUTS[text] ? `<span class="phrase">${why(text)}</span>` : ""}</div>`;

  // ---------- the six keys ----------

  let writer = null;        // what the keys write into: { add(dots), want() }, or null when there's nothing to write
  const on = new Set();     // the dots pressed so far
  const held = new Set();   // the ones being held down on the keyboard

  const padHtml = () => `<div class="pad" role="group" aria-label="A braille cell">${SPOTS.map(n => `<button type="button" data-dot="${n}" aria-pressed="false" aria-label="Dot ${n}">${n}</button>`).join("")}</div>`;
  const KEY_HELP = `<p class="small desk">On a keyboard, hold F D S for dots 1 2 3 and J K L for dots 4 5 6, then let go.</p>`;
  const drawPad = () => stage.querySelectorAll("[data-dot]").forEach(b => b.setAttribute("aria-pressed", String(on.has(+b.dataset.dot))));
  const click = () => { if (WB.look.soundOn()) play(240, { length: 0.02, type: "triangle", loud: 0.12 }); };

  function pressDot(n) {
    if (!writer) return;
    if (on.has(n)) on.delete(n); else on.add(n);
    click();
    drawPad();
    // In a sprint there's no need to press Check.
    if (round?.type === "sprint" && [...on].sort().join("") === writer.want()) check();
  }
  function check() {
    if (!writer || !on.size) return;
    writer.add([...on].sort().join(""));
    if (writer) { on.clear(); drawPad(); }   // once it's settled, the dots stay to be looked at
  }
  function putPadDown() { writer = null; on.clear(); held.clear(); }

  // ---------- drawing ----------

  function drawModes() {
    $("modes").innerHTML = Object.entries(MODES).map(([id, name]) => `<button data-mode="${id}" aria-pressed="${settings.mode === id}">${name}</button>`).join("");
  }
  const seg = (name, options, label) => `<div class="seg" role="group" aria-label="${label}">${Object.entries(options).map(([id, text]) =>
    `<button data-option="${name}" data-value="${id}" aria-pressed="${settings[name] === id}">${text}</button>`).join("")}</div>`;
  const lessonList = () => `<nav class="lessons" aria-label="Lessons">${LESSONS.map((l, i) =>
    `<button data-lesson="${i}"${i === lesson ? ' aria-current="step"' : ""}>${l.name}${learned[l.id] === true ? ' <i aria-hidden="true">✓</i><span class="offscreen">, finished</span>' : ""}</button>`).join("")}</nav>`;
  const optionList = () => `<div class="options">${seg("way", WAYS, "How")}${seg("set", SETS, "What")}${settings.way === "read" ? seg("guides", GUIDES, "Guides") : ""}</div>`;
  const above = () => settings.mode === "learn" ? lessonList() : optionList();

  // Redraws everything under the modes. The button just pressed may be gone, so focus goes to the new heading.
  let opened = false;   // the page itself opens without moving the focus
  function show(html) {
    putPadDown();
    stage.innerHTML = html;
    if (opened && document.activeElement === document.body) stage.querySelector("h2")?.focus({ preventScroll: true });
  }
  const card = (title, body, buttons) => `<section class="card"><h2 tabindex="-1">${title}</h2>${body}<div class="row">${buttons}</div></section>`;

  function sample(text) {
    if (single(text)) return `<li><b>${text}</b>${letterRow(text)}<span class="phrase">${note(text)}</span></li>`;
    if (SHORTCUTS[text]) return `<li><b>${text}</b>${row(cells(text))}<span class="phrase">${OWN[text] ? "Its own cell" : `The letter ${borrows(text)}`}</span></li>`;
    return `<li><b>${text}</b>${row(cells(text), { labels: !isNumber(text) })}</li>`;
  }
  const NUMBERED = `<div class="numbered" role="img" aria-label="Dots 1, 2 and 3 go down the left, and 4, 5 and 6 go down the right.">${SPOTS.map(n => `<i>${n}</i>`).join("")}</div>`;

  function drawLesson() {
    const l = LESSONS[lesson], kind = l.id === "numbers" ? " digits" : l.id === "words" ? " words" : l.id === "shortcuts" ? " shortcuts" : "";
    show(above() + card(l.title, `<div class="intro"><p>${l.text}</p>${l.numbered ? NUMBERED : ""}</div><ul class="samples${kind}">${l.items.map(sample).join("")}</ul>`, `<button class="btn" data-drill>Try it</button>`));
  }

  const bestKey = () => `${settings.way}.${settings.set}`;
  function drawSprint() {
    const best = bests[bestKey()];
    show(above() + card("How many in 60 seconds?", `<p>${{ read: "Read the dots and pick what they say.", feel: "Feel for the dots and pick what they say.", write: "Press the right dots for each one. There’s no need to press Check." }[settings.way]} ${best > 0 ? `Your best is <b>${best}</b>.` : ""}</p>`, `<button class="btn" data-sprint>Start</button>`));
  }

  function drawMode() {
    stop();
    drawModes();
    ({ learn: drawLesson, practice: startPractice, sprint: drawSprint, translate: drawTranslate })[settings.mode]();
  }

  // ---------- questions ----------

  function stop() {
    if (round) { clearInterval(round.ticker); clearTimeout(round.next); }
    round = null;
  }

  function startLesson() {
    stop();
    const l = LESSONS[lesson], order = shuffle(l.items), deck = [];
    // Everything gets read once. Letters get written too, soon after being read, but only some of the others do.
    const written = l.write ? order.slice(0, l.write) : order;
    order.forEach((text, i) => {
      deck.push({ text, way: "read" });
      if (written.includes(order[i - 1])) deck.push({ text: order[i - 1], way: "write" });
    });
    if (written.includes(order.at(-1))) deck.push({ text: order.at(-1), way: "write" });
    round = { type: "lesson", right: 0, done: 0, need: deck.length, deck };
    ask();
  }
  function startPractice() { stop(); round = { type: "practice", right: 0, done: 0, streak: 0 }; ask(); }
  function startSprint() {
    stop();
    round = { type: "sprint", right: 0, done: 0, ends: Date.now() + SPRINT };
    round.ticker = setInterval(tick, 200);
    ask();
  }

  // Room and floor numbers, mostly with two or three digits.
  const newNumber = () => String({ 1: () => between(0, 9), 2: () => between(10, 99), 3: () => between(100, 999) }[pick([1, 2, 2, 3])]());
  function newQuestion() {
    if (round.type === "lesson") {
      const { text, way } = round.deck.shift(), items = LESSONS[lesson].items;
      return { text, way, options: text.length === 1 ? [...items].sort() : fourWords(text, items) };
    }
    const { set, way } = settings, last = round.q?.text, other = list => list.filter(t => t !== last);
    if (set === "numbers") {
      let text = newNumber();
      while (text === last) text = newNumber();
      return { text, way, options: text.length === 1 ? NUMBERS : fourNumbers(text) };
    }
    if (set !== "letters") { const from = set === "words" ? WORDS : Object.keys(SHORTCUTS), text = pick(other(from)); return { text, way, options: fourWords(text, from) }; }
    // Letters you don't know yet come up three times as often.
    return { text: pick(other(LETTERS).flatMap(c => streaks[c] >= SURE ? [c] : [c, c, c])), way, options: LETTERS };
  }
  // The right word with three others, as close to its length as there are.
  const fourWords = (text, from) => shuffle([text, ...shuffle(from.filter(w => w !== text)).sort((a, b) => Math.abs(a.length - text.length) - Math.abs(b.length - text.length)).slice(0, 3)]);
  // The right number with three that are one digit off.
  function fourNumbers(text) {
    const set = new Set([text]);
    while (set.size < 4) {
      const at = between(0, text.length - 1);
      set.add(text.slice(0, at) + between(at ? 0 : 1, 9) + text.slice(at + 1));
    }
    return shuffle([...set]);
  }

  const secondsLeft = () => Math.max(0, Math.ceil((round.ends - Date.now()) / 1000));
  function status() {
    if (round.type === "sprint") return `<span id="clock">${secondsLeft()} seconds</span><span>${round.right} right</span>`;
    if (round.type === "practice") return `<span>${round.done ? `${round.right} of ${round.done} right` : ""}</span><span>Streak ${round.streak}</span>`;
    return `<span>${LESSONS[lesson].title}</span><span>${round.right} of ${round.need}</span>`;
  }
  const progress = () => round.type !== "lesson" ? "" : `<div class="progress" aria-hidden="true"><i style="width:${100 * round.right / round.need}%"></i></div>`;

  // The sign plate. A blank one has nothing on it to give the answer away.
  const plate = (list, { blank = false, guides = true, strip = false } = {}) => `<div class="plate${blank ? " blank" : guides ? "" : " bare"}${strip ? " strip" : ""}" id="plate">${
    blank ? row(list.map(() => ({ dots: "" })), { name: `A blank plate with room for ${list.length} cell${list.length > 1 ? "s" : ""}` }) : row(list)}</div>`;

  const long = text => text.length > 5 ? " long" : "";   // set smaller, so KNOWLEDGE fits on a phone

  function ask() {
    round.q = newQuestion();
    const { q } = round, { text, way } = q, four = text.length > 1, sprint = round.type === "sprint";
    const thing = isNumber(text) ? "number" : four ? "word" : "letter";
    round.answered = false;
    round.hinted = false;
    q.cells = cells(text);
    q.steps = steps(text);
    const body = {
      read: () => `<h2 tabindex="-1">Which ${thing} is this?</h2>${plate(q.cells, { guides: round.type === "lesson" || settings.guides === "on" })}`,
      feel: () => `<h2 tabindex="-1">Which ${thing} do you feel?</h2>${plate(q.cells, { blank: true })}<p class="small">Slide a finger or the pointer over the plate to find the dots.</p>`,
      write: () => `<h2 tabindex="-1" class="send${long(text)}">Write <b id="word">${spell(text, 0)}</b></h2>${
        SHORTCUTS[text] ? `<p class="small">The whole word takes one cell.</p>` : q.cells.length > 1 ? plate(soFar(q, 0), { strip: true }) : ""}${padHtml()}`
    }[way]();
    const answers = way === "write" ? "" : `<div class="answers${four ? " words" : ""}" role="group" aria-label="Answers">${q.options.map((o, i) => `<button class="${long(o)}" data-answer="${o}">${four ? `<kbd>${i + 1}</kbd>` : ""}${o}</button>`).join("")}</div>`;
    show(`${above()}<section class="card question">
      <div class="status">${status()}</div>${progress()}
      ${body}${answers}
      <div id="feedback" role="status"></div>
      <div class="row" id="buttons">${way === "write" && !sprint ? `<button class="btn" data-check>Check</button>` : ""}${
        sprint ? `<button class="btn quiet" data-skip>Skip</button>` : `<button class="btn quiet" data-hint>${way === "read" ? "Hint" : "Show me"}</button>`}${
        round.type === "lesson" ? `<button class="btn quiet" data-look>Look back</button>` : ""}</div>${way === "write" ? KEY_HELP : ""}
    </section>`);
    if (way === "write") {
      q.at = 0; q.missed = false;
      writer = { add: addCell, want: () => q.steps[q.at].dots };
    }
  }

  // The word being written, with the letters already done ticked off, and its cells filled in so far.
  const spell = (text, at) => steps(text).length === 1 ? text : [...text].map((c, i) => `<span class="${i < at ? "sent" : i === at ? "now" : ""}">${c}</span>`).join("");
  const soFar = (q, at) => { const before = q.cells.length - q.steps.length; return q.cells.map((c, i) => i < before + at ? c : { dots: "" }); };

  const wasText = (dots, number) => { const c = number ? numberFor[dots] : byDots[dots]; return c ? `That’s ${c}.` : `That isn’t a ${number ? "number" : "letter"}.`; };
  function addCell(dots) {
    const { q } = round, { text } = q, step = q.steps[q.at], ok = dots === step.dots;
    if (q.steps.length === 1) return settle(ok, dots);
    // In a word, a wrong letter gets another go, but the word doesn't count.
    if (ok) q.at++; else q.missed = true;
    if (q.at === q.steps.length) return settle(!q.missed, dots);
    $("word").innerHTML = spell(text, q.at);
    $("plate").innerHTML = row(soFar(q, q.at));
    $("feedback").innerHTML = ok ? "" : `<p class="verdict">${wasText(dots, isNumber(text))} Try the ${step.text} again.</p>${explain(step.text)}`;
  }

  function hint() {
    const { q } = round, { text, way } = q;
    round.hinted = true;
    stage.querySelector("[data-hint]").remove();
    if (way === "feel") { revealPlate(); return; }
    const help = way === "write" ? explain(text)
      : isNumber(text) ? `<p>After the sign, it reads ${q.steps.map(s => byDots[s.dots]).join(" ")} as letters.</p>`
      : SHORTCUTS[text] ? `<p>${why(text)}</p>` : text.length > 1 ? `<p>The first letter is ${text[0]}. ${note(text[0])}.</p>` : `<p>${note(text)}.</p>`;
    $("feedback").innerHTML = help;
  }
  function revealPlate() {
    const { q } = round;
    $("plate").className = "plate";
    $("plate").innerHTML = row(q.cells);
  }

  // `given` is the answer picked, or the dots written.
  function settle(ok, given) {
    if (!round?.q || round.answered) return;
    const { q } = round, { text, way } = q, sprint = round.type === "sprint", writing = way === "write", number = isNumber(text);
    round.answered = true;
    writer = null;
    held.clear();
    round.done++;
    if (ok) round.right++;
    if (round.type === "practice") round.streak = !ok ? 0 : round.streak + (round.hinted ? 0 : 1);
    if (single(text)) { streaks[text] = ok ? (streaks[text] || 0) + (round.hinted ? 0 : 1) : 0; WB.set("braille.streaks", streaks); }
    // Missed ones in a lesson come back after two others.
    if (!ok && round.deck) round.deck.splice(2, 0, { text, way });
    beep(ok);

    stage.querySelectorAll("[data-answer]").forEach(b => {
      b.disabled = true;
      if (b.dataset.answer === text) b.classList.add("good");
      else if (b.dataset.answer === given) b.classList.add("bad");
    });
    if (writing) {
      stage.querySelectorAll("[data-dot]").forEach(b => { b.disabled = true; });
      $("word").innerHTML = spell(text, q.steps.length);
      if ($("plate")) $("plate").innerHTML = row(q.cells);
      if (given !== null) stage.querySelector(".pad").classList.add(ok || q.at === q.steps.length ? "right" : "wrong");
    } else if (way === "feel") revealPlate();
    stage.querySelector(".status").innerHTML = status();
    const bar = stage.querySelector(".progress");
    if (bar) bar.outerHTML = progress();

    const verdict = ok ? "Right." : !writing ? `It’s ${text}.` : given === null ? `${text} looks like this.` : q.steps.length > 1 ? "You got there, but not in one go." : SHORTCUTS[text] ? "Not quite." : wasText(given, number);
    $("feedback").innerHTML = `<p class="verdict">${verdict}</p>${explain(text)}${!ok && !writing && given ? `<p class="small also">You picked ${given}:</p>${explain(given)}` : ""}`;

    if (round.type === "lesson" && round.right === round.need) { $("buttons").innerHTML = ""; round.next = setTimeout(finishLesson, 900); return; }
    if (sprint || ok) {
      $("buttons").innerHTML = "";
      round.next = setTimeout(ask, ok ? (sprint ? 350 : 900) : 1600);
      return;
    }
    $("buttons").innerHTML = `<button class="btn" data-next>Next</button>${round.type === "lesson" ? `<button class="btn quiet" data-look>Look back</button>` : ""}`;
    stage.querySelector("[data-next]").focus({ preventScroll: true });
  }

  function finishLesson() {
    const { done, right } = round, l = LESSONS[lesson], next = LESSONS[lesson + 1];
    learned[l.id] = true;
    WB.set("braille.learned", learned);
    stop();
    show(above() + card(next ? "Got it" : "You know the basics",
      `<p>${done === right ? "You didn’t miss any." : `You got there in ${done} tries.`} ${next ? `Next up: ${next.title.toLowerCase()}.` : "Practice makes it quick. Look for it on signs, elevators and medicine boxes."}</p>`,
      `${next ? `<button class="btn" data-lesson="${lesson + 1}">Next lesson</button>` : `<button class="btn" data-mode="practice">Practice</button>`}<button class="btn quiet" data-drill>Do it again</button>`));
  }

  function tick() {
    if (Date.now() >= round.ends) return finishSprint();
    $("clock").textContent = `${secondsLeft()} seconds`;
  }

  function finishSprint() {
    const { right, done } = round, key = bestKey(), old = bests[key] > 0 ? bests[key] : 0, record = right > old;
    if (record) { bests[key] = right; WB.set("braille.bests", bests); }
    stop();
    show(above() + card(`Time’s up: ${right} right`, `<p>${done ? `Out of ${done} answered.` : "No answers this time."} ${record && old ? `That beats your old best of ${old}.` : old ? `Your best is ${old}.` : ""}</p>`, `<button class="btn" data-sprint>Go again</button>`));
  }

  // ---------- feeling for dots ----------

  let finger = null;   // where it was last, so a quick swipe doesn't jump over a dot

  // How far a point is from the line between two others.
  function distance(p, a, b) {
    const x = b.x - a.x, y = b.y - a.y, along = x || y ? Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y))) : 0;
    return Math.hypot(p.x - a.x - along * x, p.y - a.y - along * y);
  }
  function feel(e) {
    const blank = e.target.closest?.(".plate.blank");
    if (!blank || !round?.q || round.answered) { finger = null; return; }
    const to = { x: e.clientX, y: e.clientY }, from = finger || to;
    finger = to;
    blank.querySelectorAll(".cell").forEach((box, c) => round.q.cells[c].dots.split("").forEach(d => {
      const dot = box.children[d - 1], r = dot.getBoundingClientRect();
      if (distance({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, from, to) > r.width * 0.8) return;
      if (!dot.fading) { click(); navigator.vibrate?.(12); }
      clearTimeout(dot.fading);
      dot.className = "on";
      dot.fading = setTimeout(() => { dot.className = ""; dot.fading = 0; }, FADE);
    }));
  }
  stage.addEventListener("pointerdown", e => { finger = null; feel(e); });
  stage.addEventListener("pointermove", feel);
  for (const end of ["pointerup", "pointercancel"]) stage.addEventListener(end, () => { finger = null; });

  // ---------- translate ----------

  let mine = [];   // the cells written on the spare keys, with "" for a space

  function drawTranslate() {
    const chart = (c, dots) => `<li><b>${esc(c)}</b>${row(dots.map(d => ({ dots: d })))}</li>`;
    show(`<section class="card"><h2 tabindex="-1">Type a message</h2>
        <textarea id="message" rows="2" maxlength="200" aria-label="A message, or braille characters" spellcheck="false">${esc(message)}</textarea>
        <div id="out"></div>
        <div class="row"><button class="btn" data-copy>Copy</button><span id="copied" role="status"></span></div>
      </section>
      <section class="card"><h2>Write your own</h2>
        <p>Press the dots for a letter, then Add.</p>
        <div class="plate" id="mine"></div><p id="said" class="said" role="status"></p>${padHtml()}
        <div class="row middle"><button class="btn" data-check>Add</button><button class="btn quiet" data-space>Space</button><button class="btn quiet" data-erase>Erase</button></div>${KEY_HELP}
      </section>
      <section class="card"><h2>The whole alphabet</h2>
        <ul class="samples chart">${LETTERS.map(c => `<li><b>${c}</b>${letterRow(c)}</li>`).join("")}</ul>
        <h3>Numbers and marks</h3>
        <ul class="samples chart">${NUMBERS.map(n => chart(n, cells(n).map(c => c.dots))).join("")}${Object.entries(MARKS).map(([mark, dots]) => chart(mark, dots)).join("")}</ul>
        <p class="small">A capital letter has dot 6 in front of it.</p>
      </section>`);
    mine = [];
    writer = { add(dots) { mine.push(dots); drawMine(); }, want: () => "" };
    drawOut();
    drawMine();
  }

  function drawOut() {
    const out = $("out");
    $("copied").textContent = "";
    if (isBraille(message)) { out.innerHTML = `<p class="said">${esc(read(message))}</p>`; return; }
    const left = missing(message);
    // Each letter stays under its cells, and words stay in one piece.
    out.innerHTML = `<div class="written">${encode(message).map(word => `<span class="word">${word.map(p =>
      `<span class="letter${p.sign ? " sign" : ""}">${row(p.cells.map(d => ({ dots: d })))}<small>${esc(p.text)}</small></span>`).join("")}</span>`).join("")}</div>${
      left.length ? `<p class="small">There’s no braille here for ${esc(left.join(" "))}, so it’s left out.</p>` : ""}${
      message.trim() ? `<p class="small">Everything is spelled out here. Signs and books often use shortcuts for common words.</p>` : ""}`;
  }

  function drawMine() {
    $("mine").innerHTML = mine.length ? mine.map(d => d ? cell(d) : `<span class="gap"></span>`).join("") : cell("");
    $("mine").scrollLeft = 1e6;
    $("said").textContent = decode(mine).trim() || "Your message shows up here.";
    $("said").classList.toggle("empty", !mine.length);
  }

  async function copy() {
    try { await navigator.clipboard.writeText(isBraille(message) ? read(message) : toText(encode(message))); $("copied").textContent = "Copied."; }
    catch (e) { $("copied").textContent = "Your browser didn’t allow copying."; }
  }

  // ---------- buttons and keys ----------

  const actions = {
    drill: startLesson,
    look() { stop(); drawLesson(); },
    sprint: startSprint,
    hint,
    next: ask,
    skip() { settle(false, null); },
    check,
    copy,
    space() { if (mine.length && mine.at(-1)) mine.push(""); drawMine(); },
    erase() { mine.pop(); drawMine(); }
  };

  document.querySelector(".page").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset, action = Object.keys(actions).find(name => name in d);
    if (d.mode) { settings.mode = d.mode; save(); drawMode(); $("modes").querySelector(`[data-mode="${d.mode}"]`).focus({ preventScroll: true }); }
    else if (d.option) {
      settings[d.option] = d.value; save();
      // Guides can come and go without a new question.
      if (d.option === "guides" && settings.mode === "practice") {
        b.parentElement.querySelectorAll("button").forEach(o => o.setAttribute("aria-pressed", String(o === b)));
        $("plate").classList.toggle("bare", d.value === "off");
        return;
      }
      const top = scrollY;
      drawMode();
      scrollTo({ top, behavior: "instant" });
      stage.querySelector(`[data-option="${d.option}"][data-value="${d.value}"]`)?.focus({ preventScroll: true });
    }
    else if (d.lesson) { stop(); lesson = +d.lesson; drawLesson(); }
    else if (d.dot) pressDot(+d.dot);
    else if (d.answer) settle(d.answer === round?.q?.text, d.answer);
    else if (action) actions[action]();
  });

  stage.addEventListener("input", e => {
    if (e.target.id !== "message") return;
    message = e.target.value;
    drawOut();
  });

  // Writing: hold the keys for a cell together and let go, or press 1 to 6 and then Enter.
  // Reading: letters and numbers pick an answer, and 1 to 4 pick a word.
  const elsewhere = e => e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select, .set-panel, .top");
  document.addEventListener("keydown", e => {
    if (elsewhere(e) || e.repeat) return;
    if (writer) {
      const dot = KEYS[e.code];
      if (dot) {
        if (!held.size) on.clear();
        held.add(dot); on.add(dot);
        click();
        drawPad();
      }
      else if (/^[1-6]$/.test(e.key)) pressDot(+e.key);
      else if (e.key === "Enter" && !e.target.closest?.("button")) check();
      else if (settings.mode === "translate" && e.key === "Backspace") actions.erase();
      else if (settings.mode === "translate" && e.key === " " && !e.target.closest?.("button")) { e.preventDefault(); actions.space(); }
      return;
    }
    if (!round?.q || round.answered) return;
    const { text, options } = round.q, given = text.length > 1 ? options[e.key - 1] : e.key.toUpperCase();
    if (options.includes(given)) settle(given === text, given);
  });
  document.addEventListener("keyup", e => {
    if (!held.delete(KEYS[e.code]) || held.size) return;
    check();
  });
  addEventListener("blur", () => { if (held.size) { held.clear(); on.clear(); drawPad(); } });

  drawMode();
  opened = true;
})();
