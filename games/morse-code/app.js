/* Morse Code: seven lessons, practice four ways, a one-minute sprint, and a translator. The alphabet and lessons are in morse.js. */
(() => {
  const { CODES, PHRASES, LETTERS, NUMBERS, WORDS, LESSONS, byCode, encode, decode, missing, isCode } = Morse;
  const { pick, shuffle, asObject, esc, settingsFor, note, beep } = Tips;
  const $ = id => document.getElementById(id), stage = $("stage");

  const MODES = { learn: "Learn", practice: "Practice", sprint: "Sprint", translate: "Translate" };
  const WAYS = { see: "See", hear: "Hear", blink: "Blink", tap: "Tap" };
  const SETS = { letters: "Letters", numbers: "Numbers", words: "Words" };
  const SPEEDS = { slow: "Slow", medium: "Medium", fast: "Fast" };
  const KEYS = { one: "One key", two: "Two keys" };

  const TONE = 600;
  const UNIT = { slow: 180, medium: 120, fast: 70 };   // how long a dot lasts
  const CALM = 180;       // the same for the light, which always goes slowly so it can't flash more than 3 times a second
  const HOLD = 200;       // a press longer than this is a dash
  const PAUSE = 1200;     // a wait this long ends a letter
  const SPRINT = 60000;
  const SURE = 3;         // right this many times in a row, a letter comes up less often

  const settings = settingsFor("morse.settings", { mode: MODES, way: WAYS, set: SETS, speed: SPEEDS, keys: KEYS });
  const learned = asObject(WB.get("morse.learned", {}));   // { lesson id: true }
  const bests = asObject(WB.get("morse.bests", {}));       // { "way.set": most right in a sprint }
  const streaks = asObject(WB.get("morse.streaks", {}));   // { letter: times right in a row }
  const save = () => WB.set("morse.settings", settings);

  let lesson = Math.max(0, LESSONS.findIndex(l => learned[l.id] !== true));   // the first one not finished
  let round = null;      // { type: "lesson" | "practice" | "sprint", q, answered, right, done, ... }
  let message = "Hello"; // what's in the box in Translate

  // ---------- writing it out ----------

  const spoken = code => [...code].map(c => ({ ".": "dot", "-": "dash", " ": ",", "/": "," })[c]).join(" ").replace(/( ,)+/g, ",");
  const dots = code => [...code].map(c => c === "-" ? `<i class="d"></i>` : "<i></i>").join("");
  // Marks for one letter, or for a word with a gap between its letters.
  const marks = code => `<span class="code" role="img" aria-label="${spoken(code)}">${code.split(" ").map(c => `<span>${dots(c)}</span>`).join("")}</span>`;
  const phrase = c => PHRASES[c] ? `<span class="phrase">${PHRASES[c].replace(/[A-Z]+/g, "<b>$&</b>")}</span>` : "";
  const codeFor = text => [...text].map(c => CODES[c]).join(" ");
  const explain = text => `<p class="tells"><b>${text}</b>${marks(codeFor(text))}${phrase(text)}</p>`;

  // ---------- playing it ----------

  let playing = null;   // { timers, notes, off }
  function hush() {
    if (!playing) return;
    playing.timers.forEach(clearTimeout);
    playing.notes.forEach(stop => stop());
    playing.off();
    playing = null;
  }

  // Plays a code out loud, by lighting up its marks inside `on`, or both. A lamp lights up for every mark.
  function play(code, { on = null, lamp = null, sound = WB.look.soundOn(), unit = UNIT[settings.speed] } = {}) {
    hush();
    const lights = on ? [...on.querySelectorAll(".code i")] : [], timers = [], notes = [];
    const light = (n, lit) => { lights[n]?.classList.toggle("lit", lit); lamp?.classList.toggle("on", lit); };
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    let t = 60, n = 0;
    for (const c of code) {
      if (c === " " || c === "/") { t += 2 * unit; continue; }   // 3 dots long between letters and 7 between words, counting the gap after each mark
      const long = (c === "-" ? 3 : 1) * unit, which = n++;
      if (sound) notes.push(note(TONE, { wait: t / 1000, length: long / 1000 }));
      at(t, () => light(which, true));
      at(t + long, () => light(which, false));
      t += long + unit;
    }
    playing = { timers, notes, off() { lights.forEach(i => i.classList.remove("lit")); lamp?.classList.remove("on"); } };
    at(t, () => { playing = null; });
  }

  // ---------- the key ----------

  let keyer = null;   // what the key types into: { add(mark) }, or null when there's nothing to tap
  let down = null;    // the press going on now: { el, dash, timer, quiet }
  let gap = 0;        // ends the letter if nothing else is tapped

  function press() {
    if (!keyer || down) return;
    hush();
    clearTimeout(gap);
    // The mark appears straight away as a dot, and stretches into a dash once it's been held for long enough.
    const el = document.createElement("i");
    $("tape").querySelector(".code span:last-child").append(el);
    down = { el, dash: false, quiet: WB.look.soundOn() ? note(TONE) : () => {} };
    down.timer = setTimeout(() => { down.dash = true; el.className = "d"; }, HOLD);
    $("key")?.classList.add("down");
  }
  function release() {
    if (!down) return;
    const { dash, timer, quiet } = down;
    down = null;
    clearTimeout(timer);
    quiet();
    $("key")?.classList.remove("down");
    keyer?.add(dash ? "-" : ".");
  }
  // One whole mark, from the two-key version or the . and - keys.
  function tapMark(mark) {
    if (!keyer || down) return;
    hush();
    clearTimeout(gap);
    if (WB.look.soundOn()) note(TONE, { length: mark === "-" ? 0.3 : 0.1 });
    keyer.add(mark);
  }
  function putKeyDown() {
    if (down) { clearTimeout(down.timer); down.quiet(); down = null; }
    clearTimeout(gap);
    keyer = null;
  }

  const keyHtml = () => settings.keys === "two"
    ? `<div class="keys two"><button type="button" data-mark="." aria-label="Dot">${dots(".")}</button><button type="button" data-mark="-" aria-label="Dash">${dots("-")}</button></div>`
    : `<div class="keys"><button type="button" id="key" aria-label="Telegraph key. Tap for a dot, hold for a dash."></button><p class="small">Tap for a dot, hold for a dash.<span class="desk"> The space bar works too.</span></p></div>`;
  const tape = (code, id = "") => `<div class="tape"${id ? ` id="${id}"` : ""}>${marks(code)}</div>`;

  // ---------- drawing ----------

  function drawModes() {
    $("modes").innerHTML = Object.entries(MODES).map(([id, name]) => `<button data-mode="${id}" aria-pressed="${settings.mode === id}">${name}</button>`).join("");
  }
  const seg = (name, options, label) => `<div class="seg" role="group" aria-label="${label}">${Object.entries(options).map(([id, text]) =>
    `<button data-option="${name}" data-value="${id}" aria-pressed="${settings[name] === id}">${text}</button>`).join("")}</div>`;
  const lessonList = () => `<nav class="lessons" aria-label="Lessons">${LESSONS.map((l, i) =>
    `<button data-lesson="${i}"${i === lesson ? ' aria-current="step"' : ""}>${l.name}${learned[l.id] === true ? ' <i aria-hidden="true">✓</i><span class="offscreen">, finished</span>' : ""}</button>`).join("")}</nav>`;
  const optionList = () => `<div class="options">${seg("way", WAYS, "How")}${seg("set", SETS, "What")}${
    settings.way === "tap" ? seg("keys", KEYS, "Keys") : settings.way === "hear" ? seg("speed", SPEEDS, "Speed") : ""}</div>`;
  const above = () => settings.mode === "learn" ? lessonList() : optionList();

  // Redraws everything under the modes. The button just pressed may be gone, so focus goes to the new heading.
  let opened = false;   // the page itself opens without moving the focus
  function show(html) {
    hush();
    putKeyDown();
    stage.innerHTML = html;
    if (opened && document.activeElement === document.body) stage.querySelector("h2")?.focus({ preventScroll: true });
  }
  const card = (title, body, buttons) => `<section class="card"><h2 tabindex="-1">${title}</h2>${body}<div class="row">${buttons}</div></section>`;
  const sample = text => `<button data-hear="${text}"><b>${text}</b>${marks(codeFor(text))}${phrase(text)}</button>`;

  function drawLesson() {
    const l = LESSONS[lesson];
    show(above() + card(l.title, `<p>${l.text}</p><div class="samples${l.words ? " words" : ""}">${(l.chars || l.words).map(sample).join("")}</div>
      <p class="small">${WB.look.soundOn() ? "Press any of them to hear it." : "Press any of them to see it light up. Sound is off in Settings."}</p>`, `<button class="btn" data-drill>Try it</button>`));
  }

  const bestKey = () => `${settings.way}.${settings.set}`;
  function drawSprint() {
    const best = bests[bestKey()];
    show(above() + card("How many in 60 seconds?", `<p>${{ see: "Read each code and pick what it says.", hear: "Listen to each code and pick what it says.", blink: "Watch the light and pick what it says.", tap: "Tap each one out on the key." }[settings.way]} ${best > 0 ? `Your best is <b>${best}</b>.` : ""}</p>`, `<button class="btn" data-sprint>Start</button>`));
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
    const l = LESSONS[lesson], read = shuffle(l.chars || l.words), deck = [];
    // Everything gets read once. Letters get tapped too, soon after being read, but only some of the numbers and words do.
    const tapped = l.id === "numbers" ? read.slice(0, 4) : l.words ? ["SOS", "HI", "NO"] : read;
    read.forEach((text, i) => {
      deck.push({ text, way: "see" });
      const before = read[i - 1];
      if (tapped.includes(before)) deck.push({ text: before, way: "tap" });
    });
    if (tapped.includes(read.at(-1))) deck.push({ text: read.at(-1), way: "tap" });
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

  function newQuestion() {
    if (round.type === "lesson") {
      const l = LESSONS[lesson], { text, way } = round.deck.shift();
      return { text, way, options: l.words ? fourWords(text, l.words) : LETTERS.concat(NUMBERS).filter(c => l.chars.includes(c)) };
    }
    const { set, way } = settings, last = round.q?.text;
    const from = { letters: LETTERS, numbers: NUMBERS, words: WORDS }[set].filter(t => t !== last);
    // Ones you don't know yet come up three times as often.
    const text = set === "words" ? pick(from) : pick(from.flatMap(c => streaks[c] >= SURE ? [c] : [c, c, c]));
    return { text, way, options: set === "words" ? fourWords(text, WORDS) : set === "letters" ? LETTERS : NUMBERS };
  }
  // The right word with three others, as close to its length as there are.
  const fourWords = (text, from) => shuffle([text, ...shuffle(from.filter(w => w !== text)).sort((a, b) => Math.abs(a.length - text.length) - Math.abs(b.length - text.length)).slice(0, 3)]);

  const secondsLeft = () => Math.max(0, Math.ceil((round.ends - Date.now()) / 1000));
  function status() {
    if (round.type === "sprint") return `<span id="clock">${secondsLeft()} seconds</span><span>${round.right} right</span>`;
    if (round.type === "practice") return `<span>${round.done ? `${round.right} of ${round.done} right` : ""}</span><span>Streak ${round.streak}</span>`;
    return `<span>${LESSONS[lesson].title}</span><span>${round.right} of ${round.need}</span>`;
  }
  const progress = () => round.type !== "lesson" ? "" : `<div class="progress" aria-hidden="true"><i style="width:${100 * round.right / round.need}%"></i></div>`;
  const SPEAKER = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>`;

  function ask() {
    round.q = newQuestion();
    const { q } = round, { text, way } = q, word = text.length > 1, code = codeFor(text);
    const thing = word ? "word" : NUMBERS.includes(text) ? "number" : "letter";
    round.answered = false;
    round.hinted = false;
    const body = {
      see: () => `<h2 tabindex="-1">Which ${thing} is this?</h2>${tape(code, "tape")}`,
      hear: () => `<h2 tabindex="-1">Which ${thing} do you hear?</h2><button class="again" data-again>${SPEAKER}Play it again</button><div id="written"></div>`,
      blink: () => `<h2 tabindex="-1">Which ${thing} is the light sending?</h2><div class="watch"><div class="lamp" id="lamp"></div><button class="btn quiet" data-again>Show it again</button></div><div id="written"></div>`,
      tap: () => `<h2 tabindex="-1" class="send">Tap <b id="word">${spell(text, 0)}</b></h2>${tape("", "tape")}<div id="written"></div>${keyHtml()}`
    }[way]();
    const answers = way === "tap" ? "" : `<div class="answers${word ? " words" : ""}" role="group" aria-label="Answers">${q.options.map((o, i) => `<button data-answer="${o}">${word ? `<kbd>${i + 1}</kbd>` : ""}${o}</button>`).join("")}</div>`;
    const hint = round.type === "sprint" ? "" : way === "see" ? `<button class="btn quiet" data-again>Play it</button>` : `<button class="btn quiet" data-hint>Show me</button>`;
    show(`${above()}<section class="card question">
      <div class="status">${status()}</div>${progress()}
      ${body}${answers}
      <div id="feedback" role="status"></div>
      <div class="row" id="buttons">${hint}${round.type === "lesson" ? `<button class="btn quiet" data-look>Look back</button>` : ""}${round.type === "sprint" ? `<button class="btn quiet" data-skip>Skip</button>` : ""}</div>
    </section>`);
    if (way === "tap") {
      q.at = 0; q.typed = ""; q.missed = false;
      keyer = { add: addMark };
    } else if (way !== "see" || round.type === "lesson") round.next = setTimeout(playQuestion, round.type === "sprint" ? 100 : 400);
  }

  function playQuestion() {
    const { text, way } = round.q, code = codeFor(text);
    if (way === "hear") play(code, { sound: true, on: $("written") });
    else if (way === "blink") play(code, { sound: false, lamp: $("lamp"), on: $("written"), unit: CALM });
    else play(code, { on: $("tape") });
  }

  // The word being tapped, with the letters already sent ticked off.
  const spell = (text, at) => text.length === 1 ? text : [...text].map((c, i) => `<span class="${i < at ? "sent" : i === at ? "now" : ""}">${c}</span>`).join("");

  function addMark(mark) {
    const { q } = round, want = CODES[q.text[q.at]];
    q.typed += mark;
    $("tape").innerHTML = marks(q.typed);
    if (q.typed.length >= want.length) endLetter();
    else gap = setTimeout(endLetter, PAUSE);
  }

  function endLetter() {
    const { q } = round, { text, typed } = q, letter = text[q.at], ok = typed === CODES[letter];
    if (text.length === 1) return settle(ok, typed);
    // In a word, a wrong letter gets another go, but the word doesn't count.
    q.typed = "";
    if (ok) q.at++; else q.missed = true;
    if (q.at === text.length) return settle(!q.missed, typed);
    $("word").innerHTML = spell(text, q.at);
    $("tape").innerHTML = marks("");
    $("feedback").innerHTML = ok ? "" : `<p class="verdict">${wasText(typed)} Try the ${letter} again.</p>${explain(letter)}`;
  }
  const wasText = typed => byCode[typed] ? `That was ${byCode[typed]}.` : "That isn’t a letter.";

  function hint() {
    const { q } = round, { text, way } = q;
    round.hinted = true;
    stage.querySelector("[data-hint]").remove();
    $("written").innerHTML = way === "tap" ? explain(text) : tape(codeFor(text));
    if (way !== "tap") playQuestion();
  }

  // `given` is the answer picked, or the marks tapped.
  function settle(ok, given) {
    if (!round?.q || round.answered) return;
    const { q } = round, { text, way } = q, sprint = round.type === "sprint", tapping = way === "tap";
    round.answered = true;
    clearTimeout(round.next);
    hush();
    putKeyDown();
    round.done++;
    if (ok) round.right++;
    if (round.type === "practice") round.streak = !ok ? 0 : round.streak + (round.hinted ? 0 : 1);
    if (text.length === 1) { streaks[text] = ok ? (streaks[text] || 0) + (round.hinted ? 0 : 1) : 0; WB.set("morse.streaks", streaks); }
    // Missed ones in a lesson come back after two others.
    if (!ok && round.deck) round.deck.splice(2, 0, { text, way });
    beep(ok);

    stage.querySelectorAll("[data-answer]").forEach(b => {
      b.disabled = true;
      if (b.dataset.answer === text) b.classList.add("good");
      else if (b.dataset.answer === given) b.classList.add("bad");
    });
    stage.querySelectorAll(".keys button, [data-again]").forEach(b => { b.disabled = true; });
    if (tapping) { $("tape").classList.add(ok ? "right" : "wrong"); if (text.length > 1) $("word").innerHTML = spell(text, text.length); }
    stage.querySelector(".status").innerHTML = status();
    const bar = stage.querySelector(".progress");
    if (bar) bar.outerHTML = progress();

    const verdict = ok ? "Right." : !tapping ? `It’s ${text}.` : given === null ? `${text} goes like this.` : text.length > 1 ? "You got there, but not in one go." : wasText(given);
    const written = $("written");
    if (written) written.innerHTML = "";
    $("feedback").innerHTML = `<p class="verdict">${verdict}</p>${explain(text)}${!ok && !tapping && given?.length === 1 ? `<p class="small also">You picked ${given}:</p>${explain(given)}` : ""}`;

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
    WB.set("morse.learned", learned);
    stop();
    show(above() + card(next ? "Got it" : "You know Morse code",
      `<p>${done === right ? "You didn’t miss any." : `You got there in ${done} tries.`} ${next ? `Next up: ${next.title.toLowerCase()}.` : "Practice makes it quick. Try hearing it, which is how operators did it."}</p>`,
      `${next ? `<button class="btn" data-lesson="${lesson + 1}">Next lesson</button>` : `<button class="btn" data-mode="practice">Practice</button>`}<button class="btn quiet" data-drill>Do it again</button>`));
  }

  function tick() {
    if (Date.now() >= round.ends) return finishSprint();
    $("clock").textContent = `${secondsLeft()} seconds`;
  }

  function finishSprint() {
    const { right, done } = round, key = bestKey(), old = bests[key] > 0 ? bests[key] : 0, record = right > old;
    if (record) { bests[key] = right; WB.set("morse.bests", bests); }
    stop();
    show(above() + card(`Time’s up: ${right} right`, `<p>${done ? `Out of ${done} answered.` : "No answers this time."} ${record && old ? `That beats your old best of ${old}.` : old ? `Your best is ${old}.` : ""}</p>`, `<button class="btn" data-sprint>Go again</button>`));
  }

  // ---------- translate ----------

  let free = { typed: "", text: "" };   // what's been tapped on the spare key

  function drawTranslate() {
    show(`<section class="card"><h2 tabindex="-1">Type a message</h2>
        <textarea id="message" rows="2" maxlength="200" aria-label="A message, or Morse code made of dots and dashes" spellcheck="false">${esc(message)}</textarea>
        <div id="out"></div>
        <div class="row"><button class="btn" data-send>Play</button><button class="btn quiet" data-copy>Copy</button><span id="copied" role="status"></span></div>
        <div class="options">${seg("speed", SPEEDS, "Speed")}</div>
      </section>
      <section class="card"><h2>Tap your own</h2>
        <p>Leave a short gap after each letter, and a longer one after each word.</p>
        <p id="said" class="said" role="status"></p>${tape("", "tape")}${keyHtml()}
        <div class="options">${seg("keys", KEYS, "Keys")}</div>
        <div class="row"><button class="btn quiet" data-clear>Clear</button></div>
      </section>
      <section class="card"><h2>The whole alphabet</h2><div class="samples chart">${[...LETTERS, ...NUMBERS].map(c => `<button data-hear="${c}"><b>${c}</b>${marks(CODES[c])}</button>`).join("")}</div></section>`);
    free = { typed: "", text: "" };
    keyer = { add: addFree };
    drawOut();
    drawFree();
  }

  function drawOut() {
    const out = $("out"), code = isCode(message);
    $("copied").textContent = "";
    if (code) { out.innerHTML = `<p class="said">${esc(decode(message))}</p>`; return; }
    const left = missing(message);
    // Each letter keeps its marks above it, and words stay in one piece.
    out.innerHTML = `<div class="written">${Morse.plain(message).trim().split(/\s+/).map(w => [...w].filter(c => CODES[c])).filter(w => w.length).map(w =>
      `<span class="word">${w.map(c => `<span class="letter">${marks(CODES[c])}<small>${esc(c)}</small></span>`).join("")}</span>`).join("")}</div>${
      left.length ? `<p class="small">There’s no Morse code for ${esc(left.join(" "))}, so it’s left out.</p>` : ""}`;
  }
  const messageCode = () => isCode(message) ? encode(decode(message)) : encode(message);

  function addFree(mark) {
    free.typed += mark;
    drawFree();
    gap = setTimeout(() => {
      free.text += byCode[free.typed] || "?";
      free.typed = "";
      drawFree();
      gap = setTimeout(() => { free.text += " "; }, 1400);
    }, 750);
  }
  function drawFree() {
    $("tape").innerHTML = marks(free.typed);
    $("said").textContent = free.text || "Your message shows up here.";
    $("said").classList.toggle("empty", !free.text);
  }

  async function copy() {
    try { await navigator.clipboard.writeText(isCode(message) ? decode(message) : encode(message)); $("copied").textContent = "Copied."; }
    catch (e) { $("copied").textContent = "Your browser didn’t allow copying."; }
  }

  // ---------- buttons and keys ----------

  document.querySelector(".page").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.mode) { settings.mode = d.mode; save(); drawMode(); $("modes").querySelector(`[data-mode="${d.mode}"]`).focus({ preventScroll: true }); }
    else if (d.option) {
      settings[d.option] = d.value; save();
      // A new speed doesn't need a new question.
      if (d.option === "speed" && settings.mode !== "sprint") {
        b.parentElement.querySelectorAll("button").forEach(o => o.setAttribute("aria-pressed", String(o === b)));
        if (round?.q && !round.answered) playQuestion();
        return;
      }
      const top = scrollY;
      drawMode();
      scrollTo({ top, behavior: "instant" });
      stage.querySelector(`[data-option="${d.option}"][data-value="${d.value}"]`)?.focus({ preventScroll: true });
    }
    else if (d.lesson) { stop(); lesson = +d.lesson; drawLesson(); }
    else if (d.hear) play(codeFor(d.hear), { on: b });
    else if (d.mark) tapMark(d.mark);
    else if (d.answer) settle(d.answer === round?.q?.text, d.answer);
    else if ("drill" in d) startLesson();
    else if ("look" in d) { stop(); drawLesson(); }
    else if ("sprint" in d) startSprint();
    else if ("again" in d) { clearTimeout(round.next); playQuestion(); }
    else if ("hint" in d) hint();
    else if ("next" in d) ask();
    else if ("skip" in d) settle(false, null);
    else if ("send" in d) play(messageCode(), { on: $("out"), sound: true });
    else if ("copy" in d) copy();
    else if ("clear" in d) { clearTimeout(gap); free = { typed: "", text: "" }; drawFree(); }
  });

  stage.addEventListener("input", e => {
    if (e.target.id !== "message") return;
    hush();
    message = e.target.value;
    drawOut();
  });

  stage.addEventListener("pointerdown", e => {
    if (e.target.id !== "key" || e.button) return;
    e.preventDefault();   // no text selection or menu from a long press
    try { e.target.setPointerCapture(e.pointerId); } catch (err) { /* the page still hears the release */ }
    press();
  });
  for (const end of ["pointerup", "pointercancel", "blur"]) addEventListener(end, release);
  stage.addEventListener("contextmenu", e => { if (e.target.closest(".keys")) e.preventDefault(); });

  // Space is the key. Dots and dashes can be typed too, letters and numbers pick an answer, and 1 to 4 pick a word.
  const elsewhere = e => e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select, .set-panel, .top");
  document.addEventListener("keydown", e => {
    if (elsewhere(e)) return;
    if (keyer) {
      if (e.key === " ") { e.preventDefault(); if (!e.repeat) press(); }
      else if (!e.repeat && (e.key === "." || e.key === "-")) tapMark(e.key);
      return;
    }
    if (!round?.q || round.answered || round.q.way === "tap") return;
    const { text, options } = round.q, given = text.length > 1 ? options[e.key - 1] : e.key.toUpperCase();
    if (options.includes(given)) settle(given === text, given);
  });
  document.addEventListener("keyup", e => { if (e.key === " " && down) { e.preventDefault(); release(); } });

  drawMode();
  opened = true;
})();
