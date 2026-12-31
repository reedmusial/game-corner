/*
  Clue Corner: one cryptic clue a day. The clues are in clues.js and wordplay.js reads them.

  Saved in this browser:
    clue.days       { "0": { a: "EARTH", l: "E  TH", r: [0], h: ["def"], live: true, done: true } }
                    day → answer, letters so far (a space for each gap), revealed boxes, hints taken,
                    whether it was started on its own day, and whether it's solved
    clue.practiced  the kinds of practice clue solved so far
*/
(() => {
  const $ = id => document.getElementById(id);
  const DAY = 864e5;
  const HINTS = {
    def: { name: "Definition", about: "the meaning" },
    ind: { name: "Indicator", about: "what to do" },
    fod: { name: "Fodder", about: "what to use" }
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const escape = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const list = words => words.length < 2 ? words.join("") : words.slice(0, -1).join(", ") + " and " + words.at(-1);
  const quote = parts => list(parts.map(p => `“${p.text}”`));

  // ---------- days ----------

  // Days are counted from FIRST_DAY by the player's own calendar, so a new clue comes out at their midnight.
  const firstDay = Date.parse(FIRST_DAY + "T00:00Z");
  function today() {
    const now = new Date();
    return Math.max(0, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - firstDay) / DAY));
  }
  const clueOf = day => CLUES[day % CLUES.length];
  const dateOf = (day, style) => new Date(firstDay + day * DAY).toLocaleDateString("en-US", { ...style, timeZone: "UTC" });
  const long = { weekday: "long", month: "long", day: "numeric" }, short = { month: "short", day: "numeric" };

  // ---------- scores ----------

  const parOf = answer => 1 + Math.ceil(answer.length / 4);   // one hint, plus a letter for every four
  // Asking for a part the clue doesn't have is free.
  const scoreOf = (clue, hints, revealed) => revealed.length + hints.filter(h => Wordplay.parse(clue.clue).some(p => p.role === h)).length;
  function versusPar(by) {
    const n = Math.round(Math.abs(by) * 10) / 10;
    return n === 0 ? "Par" : `${n} ${by < 0 ? "under" : "over"} par`;
  }

  // What's saved for a day, unless the clue for that day has changed since.
  function saved(day, days = WB.get("clue.days", {})) {
    const s = days[day];
    return s && s.a === clueOf(day).answer ? s : null;
  }

  // ---------- the clue being played ----------

  let round;   // { clue, day, live, parts, letters, revealed, hints, at, done }; day is null for practice

  function save() {
    if (round.day === null) return;
    const days = WB.get("clue.days", {});
    days[round.day] = { a: round.clue.answer, l: round.letters.map(c => c || " ").join(""), r: round.revealed, h: round.hints, live: round.live, done: round.done };
    WB.set("clue.days", days);
  }

  function open(clue, day) {
    const s = day === null ? null : saved(day);
    const letters = [...clue.answer].map((c, i) => s && s.l[i] !== " " && s.l[i] || "");
    round = {
      clue, day, letters,
      parts: Wordplay.parse(clue.clue),
      live: s ? s.live : day === today(),
      revealed: s ? s.r : [],
      hints: s ? s.h : [],
      done: s ? s.done : false,
      at: 0
    };
    round.at = Math.max(0, free().find(i => !letters[i]) ?? free()[0] ?? 0);
    document.querySelectorAll(".fly").forEach(el => el.remove());

    $("which").textContent = day === null ? `Practice: ${CLUE_TYPES[clue.type].name.toLowerCase()}` : `${dateOf(day, long)}, clue\u00a0${day + 1}`;   // the space keeps "clue 25" on one line
    $("clue").innerHTML = round.parts.map(p => p.role ? `<span class="part ${p.role}">${escape(p.text)}</span>` : escape(p.text)).join("")
      + `&nbsp;<span class="count">(${clue.answer.length})</span>`;
    $("typing").setAttribute("aria-label", `Your answer, ${clue.answer.length} letters`);
    $("boxes").style.setProperty("--n", clue.answer.length);
    $("boxes").innerHTML = round.letters.map((c, i) => `<span class="box" data-box="${i}"></span>`).join("");
    $("boxes").className = "boxes";
    $("play").hidden = round.done;
    $("result").hidden = !round.done;

    drawMarks();
    drawBoxes();
    drawHints();
    drawScore();
    drawToday();
    if (round.done) {
      $("boxes").classList.add("done");
      boxes().forEach(b => b.classList.add("right"));
      drawResult();
      tell("");
    } else greet();
  }

  const boxes = () => [...$("boxes").children];
  const free = () => round.letters.map((c, i) => i).filter(i => !round.revealed.includes(i));   // boxes that can still be typed in
  const has = role => round.parts.some(p => p.role === role);
  const partsOf = role => round.parts.filter(p => p.role === role);
  const untouched = () => !round.hints.length && !round.letters.some(Boolean);

  // ---------- drawing ----------

  function drawMarks(fresh) {
    $("clue").querySelectorAll(".part").forEach(el => {
      const role = Object.keys(HINTS).find(r => el.classList.contains(r));
      el.classList.toggle("fresh", !el.classList.contains("on") && (role === fresh || fresh === "all"));
      el.classList.toggle("on", round.done || round.hints.includes(role));
    });
  }

  function drawBoxes() {
    boxes().forEach((b, i) => {
      b.textContent = round.letters[i];
      b.classList.toggle("shown", round.revealed.includes(i));
      b.classList.toggle("at", !round.done && i === round.at);
    });
    $("typing").value = round.letters.join("");
  }

  function drawHints() {
    $("hints").innerHTML = Object.entries(HINTS).map(([role, h]) => {
      const used = round.hints.includes(role);
      return `<button class="hint" type="button" data-hint="${role}" ${used ? "disabled" : ""}>
        <b><i class="swatch ${role}"></i>${h.name}</b><small>${used ? has(role) ? "shown" : "none here" : h.about}</small></button>`;
    }).join("") + `<button class="hint" type="button" data-letter><b><i class="swatch letter">A</i>Letter</b><small>fill one box</small></button>`;
  }

  function drawScore() {
    const score = scoreOf(round.clue, round.hints, round.revealed);
    $("score").innerHTML = `Score <b>${score}</b> <span>Par ${parOf(round.clue.answer)}</span>`;
  }

  // The line under the boxes. It's a status region, so screen readers hear it too.
  function tell(html) { $("message").innerHTML = html; }

  function greet() {
    const isNew = !WB.get("clue.practiced", []).length && !Object.keys(WB.get("clue.days", {})).length;
    if (round.day === null) tell(CLUE_TYPES[round.clue.type].rule + " Try it, or take the hints one at a time.");
    else if (isNew) tell(`New to cryptic clues? <a href="#practice-${PRACTICE[0].type}">Start with an easy one</a> or <a href="#how">see how they work</a>.`);
    else tell("Type your answer. Wrong guesses are free.");
  }

  function untilTomorrow() {
    const now = new Date(), minutes = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 6e4);
    const h = Math.floor(minutes / 60), m = minutes % 60;
    return [h && count(h, "hour"), (m || !h) && count(m, "minute")].filter(Boolean).join(" ");
  }

  // Keeps up with midnight: the countdown, and the way back to today's clue.
  function drawToday() {
    $("to-today").hidden = round.day === today();
    const next = $("next");
    if (next) next.textContent = round.day === today() ? `Next clue in ${untilTomorrow()}.` : "";
  }

  function drawResult() {
    const { clue, day } = round, type = CLUE_TYPES[clue.type];
    const score = scoreOf(clue, round.hints, round.revealed), by = score - parOf(clue.answer);
    const upNext = day === null && (PRACTICE.find(c => !WB.get("clue.practiced", []).includes(c.type)));
    const title = day === null ? "Solved" : score === 0 ? "Solved with no hints" : by === 0 ? "Solved, right on par" : `Solved, ${versusPar(by)}`;
    $("result").innerHTML = `
      <h3 id="solved" tabindex="-1">${title}</h3>
      <p class="why">${escape(clue.why)}</p>
      <p><b>${type.name}.</b> ${type.rule}</p>
      <div class="legend">${Object.entries(HINTS).filter(([role]) => has(role)).map(([role, h]) => `<span><i class="swatch ${role}"></i>${h.name}</span>`).join("")}</div>
      <div class="buttons">
        ${day === null
          ? upNext ? `<a class="btn" href="#practice-${upNext.type}">Next: ${CLUE_TYPES[upNext.type].name}</a>` : `<a class="btn" href="#today">Play today’s clue</a>`
          : `<button class="btn" type="button" data-share>${shares() ? "Share" : "Copy"} result</button>`}
        ${Wordplay.trace(clue) && !calm.matches ? `<button class="btn quiet" type="button" data-again>Replay the letters</button>` : ""}
      </div>
      <p class="next" id="next"></p>
      <p role="status" id="shared"></p>`;
    drawToday();
  }

  // ---------- playing ----------

  function type(letter) {
    if (round.done) return;
    const spots = free();
    round.letters[round.at] = letter;
    round.at = spots.find(i => i > round.at) ?? spots.find(i => !round.letters[i]) ?? round.at;
    changed();
  }

  function erase() {
    if (round.done) return;
    if (!round.letters[round.at]) round.at = free().findLast(i => i < round.at) ?? round.at;
    if (!round.revealed.includes(round.at)) round.letters[round.at] = "";
    changed();
  }

  function clear() {
    free().forEach(i => { round.letters[i] = ""; });
    round.at = free()[0];
    changed();
    greet();
  }

  function move(by) {
    const spots = free();
    round.at = (by > 0 ? spots.find(i => i > round.at) : spots.findLast(i => i < round.at)) ?? round.at;
    drawBoxes();
  }

  function changed() {
    $("boxes").classList.remove("wrong");
    drawBoxes();
    if (round.letters.every(Boolean)) {
      if (round.letters.join("") === round.clue.answer) return solve();
      void $("boxes").offsetWidth;   // so the shake plays again on the next wrong guess
      $("boxes").classList.add("wrong");
      beep([220, 165], "triangle");
      tell(`${round.letters.join("")} isn’t it. Wrong guesses are free. <button type="button" data-clear>Clear the boxes</button>`);
    } else if ($("message").querySelector("[data-clear]")) tell("");
    save();
  }

  function hint(role) {
    if (round.done || round.hints.includes(role)) return;
    round.hints.push(role);
    drawMarks(role);
    drawHints();
    drawScore();
    save();
    const parts = partsOf(role), does = CLUE_TYPES[round.clue.type].does;
    if (!parts.length) tell(`This clue has no ${HINTS[role].name.toLowerCase()}, so that one’s free.`);
    else if (role === "def") tell(parts.length > 1
      ? `${quote(parts)} both mean the answer. There’s no wordplay in this one.`
      : `${quote(parts)} is the definition. The answer means the same thing.`);
    else if (role === "ind") tell(`${quote(parts)} ${parts.length > 1 ? "are" : "is"} the indicator. It tells you to ${does}.`);
    else {
      const swap = parts.filter(p => p.gives), keep = parts.filter(p => !p.gives);
      tell(`${quote(parts)} ${parts.length > 1 ? "are" : "is"} the fodder. ` + (
        !swap.length ? "The letters you need are all in there."
        : keep.length ? `Use ${quote(keep)} as it is, but swap ${quote(swap)} for something that means the same.`
        : swap.length > 1 ? "Swap each one for a word that means the same."
        : "Think of another word for it."));
    }
    beep([520]);
    // The button just pressed is now off, so keep a keyboard player's place.
    ($("hints").querySelector(`[data-hint="${role}"] ~ button:not(:disabled)`) || $("typing")).focus({ preventScroll: true });
  }

  // Fills the chosen box, or the first one that needs it if the chosen one is already right.
  function reveal() {
    if (round.done) return;
    const { answer } = round.clue, needs = i => round.letters[i] !== answer[i];
    const i = needs(round.at) ? round.at : round.letters.findIndex((c, i) => needs(i));
    round.letters[i] = answer[i];
    round.revealed.push(i);
    round.at = free().find(j => j > i && !round.letters[j]) ?? free().find(j => !round.letters[j]) ?? free()[0] ?? 0;
    drawScore();
    beep([520]);
    tell(`Letter ${i + 1} is ${answer[i]}.`);
    changed();
  }

  function solve() {
    round.done = true;
    save();
    if (round.day === null) WB.set("clue.practiced", [...new Set([...WB.get("clue.practiced", []), round.clue.type])]);
    $("boxes").classList.add("done");
    drawMarks("all");
    drawBoxes();
    drawResult();
    $("play").hidden = true;
    $("result").hidden = false;
    tell("");
    $("solved").focus({ preventScroll: true });
    drawLists();
    fly();
  }

  // ---------- the letters flying from the clue to the boxes ----------

  // Where a letter sits on the page. `from` is one letter of a Wordplay.trace().
  function placeOf(from) {
    const el = $("clue").childNodes[from.part], range = document.createRange();
    if (from.char === undefined) range.selectNodeContents(el);
    else { range.setStart(el.firstChild, from.char); range.setEnd(el.firstChild, from.char + 1); }
    const r = range.getClientRects()[0];
    return { x: r.left + r.width * (from.spot ?? 0.5), y: r.top + r.height / 2 };
  }

  async function fly() {
    const mine = round, trace = Wordplay.trace(round.clue), targets = boxes();
    const land = i => { targets[i].classList.add("right", "land"); beep([[523, 587, 659, 784, 880, 1047, 1175, 1319, 1568][i]], "sine", 0.05); };
    if (calm.matches) { targets.forEach(b => b.classList.add("right")); return beep([660, 990]); }

    const wait = ms => new Promise(done => setTimeout(done, ms));
    targets.forEach(b => b.classList.remove("right", "land"));
    await wait(trace ? 420 : 120);   // time to see the clue light up first
    for (let i = 0; i < targets.length; i++) {
      if (round !== mine) return;
      if (trace) launch(trace[i], targets[i]).then(() => { if (round === mine) land(i); });
      else land(i);
      await wait(95);
    }
  }

  function launch(from, box) {
    const a = placeOf(from), to = box.getBoundingClientRect(), b = { x: to.left + to.width / 2, y: to.top + to.height / 2 };
    const el = document.createElement("span");
    el.className = "fly";
    el.setAttribute("aria-hidden", "true");
    el.textContent = from.letter;
    document.body.append(el);
    const page = document.body.getBoundingClientRect(), w = el.offsetWidth / 2, h = el.offsetHeight / 2;
    const at = (x, y, scale) => `translate(${x - page.left - w}px, ${y - page.top - h}px) scale(${scale})`;
    const flight = el.animate([
      { transform: at(a.x, a.y, 0.9), opacity: from.char === undefined ? 0 : 1 },
      { transform: at((a.x + b.x) / 2, Math.min(a.y, b.y) - 24, 1.35), opacity: 1, offset: 0.45 },
      { transform: at(b.x, b.y, 1) }
    ], { duration: 620, easing: "cubic-bezier(.45, .05, .35, 1)" });
    return flight.finished.catch(() => {}).then(() => el.remove());
  }

  // ---------- sharing ----------

  const shares = () => matchMedia("(pointer: coarse)").matches && !!navigator.share;

  function shareText() {
    const { clue, day, hints, revealed } = round, score = scoreOf(clue, hints, revealed), by = score - parOf(clue.answer);
    const marks = hints.filter(has).map(h => ({ def: "🟨", ind: "🟪", fod: "🟩" }[h])).join("") + "🔤".repeat(revealed.length);
    const lines = [`Clue Corner ${day + 1}`, `“${Wordplay.text(clue)}” (${clue.answer.length})`, score ? `${marks} ${versusPar(by)}` : "⭐ No hints"];
    // A page opened from a folder has no address anyone else could use.
    if (/^https?:$/.test(location.protocol)) lines.push(location.href.split("#")[0] + "#" + (day + 1));
    return lines.join("\n");
  }

  async function share() {
    const text = shareText();
    if (shares()) {
      try { return await navigator.share({ text }); }
      catch (err) { if (err.name === "AbortError") return; }   // closed on purpose; anything else falls through to copying
    }
    try {
      await navigator.clipboard.writeText(text);
      $("shared").textContent = "Copied. It doesn’t give the answer away.";
    } catch {
      $("shared").innerHTML = `Copy this to share it:<textarea readonly aria-label="Your result">${escape(text)}</textarea>`;
      $("shared").querySelector("textarea").select();
    }
  }

  // ---------- below the game ----------

  let showAll = false;

  function drawLists() {
    const now = today(), days = WB.get("clue.days", {}), practiced = WB.get("clue.practiced", []);
    const line = clue => `<q>${escape(Wordplay.text(clue))}&nbsp;(${clue.answer.length})</q>`;

    $("kinds").innerHTML = PRACTICE.map(c => `<li><a href="#practice-${c.type}"><b>${CLUE_TYPES[c.type].name}</b>
      <span>${CLUE_TYPES[c.type].rule}</span>${line(c)}<em>${practiced.includes(c.type) ? "Solved" : ""}</em></a></li>`).join("");

    // Back to when the list last started over, so no clue shows up twice.
    const past = Array.from({ length: Math.min(now, CLUES.length - 1) }, (_, i) => now - 1 - i);
    const status = s => !s ? "" : s.done ? `Score ${scoreOf(clueByAnswer(s.a), s.h, s.r)}` : "Started";
    $("no-past").hidden = past.length > 0;
    $("days").hidden = !past.length;
    $("days").innerHTML = (showAll ? past : past.slice(0, 7)).map(d => `<li><a href="#${d + 1}"><time>${dateOf(d, short)}, clue ${d + 1}</time>
      ${line(clueOf(d))}<em>${status(saved(d, days))}</em></a></li>`).join("");
    $("all-days").hidden = showAll || past.length <= 7;
    $("all-days").textContent = `Show all ${past.length}`;

    // The streak counts clues started on their own day. Today's doesn't break it until the day is over.
    const solved = Object.keys(days).map(Number).filter(d => saved(d, days)?.done).sort((a, b) => a - b);
    const live = new Set(solved.filter(d => days[d].live));
    const run = d => live.has(d) ? 1 + run(d - 1) : 0;
    const streak = run(live.has(now) ? now : now - 1), best = Math.max(0, ...[...live].map(run));
    $("record").hidden = !solved.length;
    if (!solved.length) return;
    const over = solved.reduce((sum, d) => sum + scoreOf(clueOf(d), days[d].h, days[d].r) - parOf(days[d].a), 0) / solved.length;
    $("stats").innerHTML = Object.entries({
      "Clues solved": solved.length, "Current streak": count(streak, "day"), "Best streak": count(best, "day"), "On average": versusPar(over)
    }).map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join("");
  }
  const clueByAnswer = answer => CLUES.find(c => c.answer === answer);

  // ---------- sound ----------

  let audio;
  function beep(notes, shape = "sine", loud = 0.08) {
    if (!WB.look.soundOn()) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      notes.forEach((hz, i) => {
        const tone = audio.createOscillator(), volume = audio.createGain(), t = audio.currentTime + i * 0.08;
        tone.type = shape;
        tone.frequency.value = hz;
        volume.gain.setValueAtTime(0.0001, t);
        volume.gain.exponentialRampToValueAtTime(loud, t + 0.01);
        volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        tone.connect(volume).connect(audio.destination);
        tone.start(t); tone.stop(t + 0.18);
      });
    } catch (e) { /* no sound available */ }
  }

  // ---------- events ----------

  const ERASE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5h12v14H8l-6-7zM11 9.500l5 5M16 9.500l-5 5"/></svg>`;
  $("keys").innerHTML = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((row, i) =>
    `<div>${[...row].map(c => `<button class="key" type="button" data-key="${c}">${c}</button>`).join("")}${
      i === 2 ? `<button class="key wide" type="button" data-key="erase" aria-label="Delete">${ERASE}</button>` : ""}</div>`).join("");

  $("keys").addEventListener("click", ev => {
    const key = ev.target.closest("button")?.dataset.key;
    if (key) key === "erase" ? erase() : type(key);
  });

  $("boxes").addEventListener("click", ev => {
    const i = +ev.target.closest(".box")?.dataset.box;
    if (round.done || !free().includes(i)) return;
    round.at = i;
    drawBoxes();
  });

  $("hints").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (b) "letter" in b.dataset ? reveal() : hint(b.dataset.hint);
  });

  $("message").addEventListener("click", ev => {
    if (!ev.target.closest("[data-clear]")) return;
    clear();
    if (ev.detail === 0) $("typing").focus({ preventScroll: true });   // pressed from a keyboard, which would lose its place
  });

  $("result").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    if ("share" in b.dataset) share();
    if ("again" in b.dataset && !document.querySelector(".fly")) {
      $("clue").scrollIntoView({ block: "nearest" });
      fly();
    }
  });

  $("all-days").addEventListener("click", () => {
    showAll = true;
    drawLists();
    $("days").children[7].querySelector("a").focus();
  });

  // Typing works anywhere on the page, except in the settings panel.
  document.addEventListener("keydown", ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.target.closest(".set-panel") || (ev.target.matches("input, select, textarea") && ev.target !== $("typing"))) return;
    const act = /^[a-z]$/i.test(ev.key) ? () => type(ev.key.toUpperCase())
      : { Backspace: erase, ArrowLeft: () => move(-1), ArrowRight: () => move(1) }[ev.key];
    if (!act) return;
    ev.preventDefault();   // even once it's solved, when Backspace would leave the page in some browsers
    if (!round.done) act();
  });

  // Phone keyboards change the text without a usable keydown, so read what changed instead.
  $("typing").addEventListener("input", ev => {
    if (ev.inputType.startsWith("delete")) erase();
    else [...Wordplay.lettersOf(ev.data || "")].forEach(type);
    $("typing").value = round.letters.join("");
  });

  // ---------- which clue to show ----------

  // #12 is clue 12 and #practice-anagram a practice clue. Other addresses are places on the page.
  function route() {
    const hash = location.hash.slice(1);
    const practice = PRACTICE.find(c => hash === "practice-" + c.type), day = /^\d+$/.test(hash) ? hash - 1 : -1;
    if (round && hash && hash !== "today" && !practice && day < 0) return;
    if (practice) open(practice, null);
    else {
      const early = day > today(), d = day < 0 || early ? today() : day;
      open(clueOf(d), d);
      if (early) tell(`Clue ${day + 1} isn’t out yet where you are. Here’s today’s.`);
    }
    drawLists();
  }
  addEventListener("hashchange", () => {
    const before = round;
    route();
    if (round === before) return;
    scrollTo({ top: 0, behavior: "instant" });
    $("clue").focus({ preventScroll: true });
  });

  // A link to the address you're already at changes nothing, so start that clue over here.
  document.addEventListener("click", ev => {
    const link = ev.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash && /^#(today|practice-|\d)/.test(link.hash)) {
      ev.preventDefault();
      route();
      scrollTo({ top: 0, behavior: "instant" });
    }
  });

  let shownOn = today();
  function tick() {
    if (today() !== shownOn) {
      const wasToday = round.day === shownOn;
      shownOn = today();
      if (wasToday && !round.done && untouched() && !/^#\d/.test(location.hash)) route();
      drawLists();
    }
    drawToday();
  }
  setInterval(tick, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });

  route();
})();
