/* Mental Math: a page for each trick, mixed practice with hints, a one-minute sprint, and any problem worked out. The tricks are in tricks.js. */
(() => {
  const { TOPICS, TRICKS, answer, show: sumText, read, say, tricksFor } = MathTricks;
  const { pick, asObject, esc, settingsFor, beep } = Tips;
  const $ = id => document.getElementById(id), stage = $("stage");

  const MODES = { learn: "Learn", practice: "Practice", sprint: "Sprint", any: "Any problem" };
  const SETS = { all: "Everything", ...TOPICS };
  const NEED = 5;          // right answers to finish a trick
  const SPRINT = 60000;
  const TRY = ["15% of 64", "48 × 5", "30% off $85", "91 − 38"];

  const settings = settingsFor("math.settings", { mode: MODES, set: SETS });
  const learned = asObject(WB.get("math.learned", {}));   // { trick id: true }
  const bests = asObject(WB.get("math.bests", {}));       // { set: most right in a sprint }
  const save = () => WB.set("math.settings", settings);

  let trick = null;     // the trick that's open in Learn, or null for the list
  let sample = null;    // the problem worked through on its page
  let round = null;     // { type: "lesson" | "practice" | "sprint", q, answered, right, done, ... }
  let typedSum = "";    // what's in the box in Any problem

  // ---------- drawing ----------

  function drawModes() {
    $("modes").innerHTML = Object.entries(MODES).map(([id, name]) => `<button data-mode="${id}" aria-pressed="${settings.mode === id}">${name}</button>`).join("");
  }
  const setList = () => `<div class="options"><div class="seg" role="group" aria-label="Kinds of problem">${Object.entries(SETS).map(([id, name]) =>
    `<button data-set="${id}" aria-pressed="${settings.set === id}">${name}</button>`).join("")}</div></div>`;

  // Redraws everything under the modes. The button just pressed may be gone, so focus goes to the new heading.
  let opened = false;   // the page itself opens without moving the focus
  function show(html) {
    stage.innerHTML = html;
    if (opened && document.activeElement === document.body) stage.querySelector("h2")?.focus({ preventScroll: true });
  }
  const card = (title, body, buttons) => `<section class="card"><h2 tabindex="-1">${title}</h2>${body}<div class="row">${buttons}</div></section>`;

  // The working, one line at a time, with the result of each line standing out.
  const working = lines => `<ol class="working">${lines.map(line => `<li>${esc(line).replace(/((?:=|is|:) )([\d,.]*\d)(\.?)$/, "$1<b>$2</b>$3")}</li>`).join("")}</ol>`;

  function drawList() {
    trick = null;
    show(Object.entries(TOPICS).map(([topic, name]) => `<section class="topic"><h2 tabindex="-1">${name}</h2><div class="tricks">${TRICKS.filter(t => t.topic === topic).map(t =>
      `<button data-trick="${t.id}"><b>${sumText(t.example)}</b><span>${t.name}</span>${learned[t.id] === true ? `<i aria-hidden="true">✓</i><span class="offscreen">, learned</span>` : ""}</button>`).join("")}</div></section>`).join(""));
  }

  function drawTrick(p = trick.example) {
    sample = p;
    show(`<button class="back" data-list><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>All tricks</button>` +
      card(trick.name, `<p>${trick.how}</p>
        <div class="example"><p class="sum">${sumText(p)}</p>${working(trick.steps(p))}</div>
        <p class="small">${trick.why}</p>`,
      `<button class="btn" data-drill>Try it</button><button class="btn quiet" data-example>Another example</button>`));
  }

  function drawSprint() {
    const best = bests[settings.set];
    show(setList() + card("How many in 60 seconds?", `<p>Type each answer. It moves on by itself when you’re right. ${best > 0 ? `Your best is <b>${best}</b>.` : ""}</p>`, `<button class="btn" data-sprint>Start</button>`));
  }

  function drawAny() {
    show(`<section class="card"><h2 tabindex="-1">Type any problem</h2>
      <p>See the quickest way to do it in your head.</p>
      <input type="text" id="any" aria-label="A math problem" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="18 × 22" value="${esc(typedSum)}">
      <div class="row try">${TRY.map(t => `<button class="btn quiet" data-try="${t}">${t}</button>`).join("")}</div>
      <div id="found" role="status"></div></section>`);
    drawFound();
  }

  function drawFound() {
    const p = read(typedSum), found = $("found");
    if (!typedSum.trim()) { found.innerHTML = ""; return; }
    if (!p || !Number.isFinite(answer(p))) { found.innerHTML = `<p>${p ? "Nothing can be divided by 0." : "Type two numbers, such as 48 x 5 or 15% of 64."}</p>`; return; }
    const ways = tricksFor(p).slice(0, 3);
    found.innerHTML = `<p class="sum">${sumText(p)} = <b>${p.op === "off" ? "$" : ""}${say(answer(p))}</b></p>` +
      (ways.length ? ways.map((t, i) => `<section class="way"><h3>${t.name}</h3>${i ? "" : `<p>${t.how}</p>`}${working(t.steps(p))}</section>`).join("") : `<p>None of the tricks here fit this one.</p>`);
  }

  function drawMode() {
    stop();
    drawModes();
    ({ learn: drawList, practice: startPractice, sprint: drawSprint, any: drawAny })[settings.mode]();
  }

  // ---------- questions ----------

  function stop() {
    if (round) { clearInterval(round.ticker); clearTimeout(round.next); }
    round = null;
  }
  function startLesson() { stop(); round = { type: "lesson", right: 0, done: 0 }; ask(); }
  function startPractice() { stop(); round = { type: "practice", right: 0, done: 0, streak: 0 }; ask(); }
  function startSprint() {
    stop();
    round = { type: "sprint", right: 0, done: 0, ends: Date.now() + SPRINT };
    round.ticker = setInterval(tick, 200);
    ask();
  }

  function newQuestion() {
    const from = round.type === "lesson" ? [trick] : TRICKS.filter(t => settings.set === "all" || t.topic === settings.set);
    const fresh = from.length > 1 ? from.filter(t => t !== round.q?.trick) : from;
    const t = pick(fresh), p = t.make();
    return { trick: t, p, text: sumText(p), answer: answer(p), steps: t.steps(p) };
  }

  const secondsLeft = () => Math.max(0, Math.ceil((round.ends - Date.now()) / 1000));
  function status() {
    if (round.type === "sprint") return `<span id="clock">${secondsLeft()} seconds</span><span>${round.right} right</span>`;
    if (round.type === "practice") return `<span>${round.done ? `${round.right} of ${round.done} right` : ""}</span><span>Streak ${round.streak}</span>`;
    return `<span>${trick.name}</span><span>${round.right} of ${NEED}</span>`;
  }
  const progress = () => round.type !== "lesson" ? "" : `<div class="progress" aria-hidden="true"><i style="width:${100 * round.right / NEED}%"></i></div>`;
  const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const ERASE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9L3 12zM12 9.500l5 5M17 9.500l-5 5"/></svg>`;

  function ask() {
    const last = round.q?.text;
    do round.q = newQuestion(); while (round.q.text === last);
    const { q } = round;
    round.answered = false;
    round.hints = 0;
    show(`${round.type === "lesson" ? "" : setList()}<section class="card question">
      <div class="status">${status()}</div>${progress()}
      <form id="form" class="board" autocomplete="off">
        <div class="asked">
          <h2 tabindex="-1" class="sum">${q.text}</h2>
          <input id="typed" type="text" inputmode="none" maxlength="6" aria-label="Your answer to ${q.text}">
          <div id="feedback" role="status"></div>
        </div>
        <div class="keys" role="group" aria-label="Number keys">
          ${KEYS.map(k => `<button type="button" data-key="${k}">${k}</button>`).join("")}
          <button type="button" data-erase aria-label="Erase">${ERASE}</button><button type="button" data-key="0">0</button>
          <button class="enter">Check</button>
        </div>
      </form>
      <div class="row" id="buttons">${round.type === "sprint" ? `<button class="btn quiet" data-skip>Skip</button>` : `<button class="btn quiet" data-hint>Hint</button>`}${round.type === "lesson" ? `<button class="btn quiet" data-look>Look back</button>` : ""}</div>
    </section>`);
    $("typed").focus({ preventScroll: true });
  }

  function hint() {
    const { q } = round;
    round.hints++;
    $("feedback").innerHTML = `${round.type === "practice" ? `<p class="verdict">${q.trick.name}</p>` : ""}${working(q.steps.slice(0, round.hints))}`;
    if (round.hints === q.steps.length) stage.querySelector("[data-hint]").remove();
    $("typed").focus({ preventScroll: true });
  }

  function typed(text) {
    if (!round?.q || round.answered) return;
    const box = $("typed"), clean = text.replace(/\D/g, "").slice(0, 6);
    if (box.value !== clean) box.value = clean;
    // Against the clock there's no need to press Check.
    if (round.type === "sprint" && clean && +clean === round.q.answer) settle(+clean);
  }

  function settle(given) {
    if (!round?.q || round.answered) return;
    const { q } = round, ok = given === q.answer, sprint = round.type === "sprint";
    round.answered = true;
    round.done++;
    if (ok) round.right++;
    if (round.type === "practice") round.streak = !ok ? 0 : round.streak + (round.hints ? 0 : 1);
    beep(ok);

    const box = $("typed");
    box.readOnly = true;
    box.classList.add(ok ? "good" : "bad");
    stage.querySelectorAll(".keys button").forEach(b => { b.disabled = true; });
    stage.querySelector(".status").innerHTML = status();
    const bar = stage.querySelector(".progress");
    if (bar) bar.outerHTML = progress();
    // The working is worth seeing in practice even when it's right.
    const lines = sprint || (ok && round.type === "lesson") ? "" : `${round.type === "practice" ? `<p class="small">${q.trick.name}</p>` : ""}${working(q.steps)}`;
    $("feedback").innerHTML = `<p class="verdict">${ok ? "Right." : `It’s ${say(q.answer)}.`}</p>${lines}`;

    if (round.type === "lesson" && round.right === NEED) { $("buttons").innerHTML = ""; round.next = setTimeout(finishLesson, 600); return; }
    if (sprint || (ok && round.type === "lesson")) {
      $("buttons").innerHTML = "";
      round.next = setTimeout(ask, ok ? (sprint ? 250 : 600) : 1400);
      return;
    }
    $("buttons").innerHTML = `<button class="btn" data-next>Next</button>${round.type === "lesson" ? `<button class="btn quiet" data-look>Look back</button>` : ""}`;
    stage.querySelector("[data-next]").focus({ preventScroll: true });
  }

  function finishLesson() {
    const { done, right } = round;
    learned[trick.id] = true;
    WB.set("math.learned", learned);
    stop();
    // The next one not learned yet, starting after this one.
    const at = TRICKS.indexOf(trick), next = [...TRICKS.slice(at + 1), ...TRICKS.slice(0, at)].find(t => learned[t.id] !== true);
    show(card(next ? `${trick.name}: done` : "That’s every trick",
      `<p>${done === right ? "You didn’t miss any." : `You got there in ${done} tries.`} ${next ? "" : "Practice mixes them up, so you learn to spot which one to use."}</p>`,
      `${next ? `<button class="btn" data-trick="${next.id}">Next: ${next.name}</button>` : `<button class="btn" data-mode="practice">Practice</button>`}<button class="btn quiet" data-drill>Do it again</button><button class="btn quiet" data-list>All tricks</button>`));
  }

  function tick() {
    if (Date.now() >= round.ends) return finishSprint();
    $("clock").textContent = `${secondsLeft()} seconds`;
  }

  function finishSprint() {
    const { right, done } = round, old = bests[settings.set] > 0 ? bests[settings.set] : 0, record = right > old;
    if (record) { bests[settings.set] = right; WB.set("math.bests", bests); }
    stop();
    show(setList() + card(`Time’s up: ${right} right`, `<p>${done ? `Out of ${done} answered.` : "No answers this time."} ${record && old ? `That beats your old best of ${old}.` : old ? `Your best is ${old}.` : ""}</p>`, `<button class="btn" data-sprint>Go again</button>`));
  }

  // ---------- buttons and keys ----------

  document.querySelector(".page").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.mode) { settings.mode = d.mode; save(); drawMode(); $("modes").querySelector(`[data-mode="${d.mode}"]`).focus({ preventScroll: true }); }
    else if (d.set) { settings.set = d.set; save(); drawMode(); if (settings.mode === "sprint") stage.querySelector(`[data-set="${d.set}"]`).focus({ preventScroll: true }); }
    else if (d.trick) { stop(); trick = TRICKS.find(t => t.id === d.trick); drawTrick(); scrollTo({ top: 0 }); }
    else if ("list" in d) { stop(); drawList(); }
    else if ("drill" in d) startLesson();
    else if ("look" in d) { stop(); drawTrick(); }
    else if ("example" in d) { let p; do p = trick.make(); while (sumText(p) === sumText(sample)); drawTrick(p); stage.querySelector("[data-example]").focus({ preventScroll: true }); }
    else if ("sprint" in d) startSprint();
    else if ("hint" in d) hint();
    else if ("next" in d) ask();
    else if ("skip" in d) settle(null);
    else if (d.try) { typedSum = $("any").value = d.try; drawFound(); }
    else if (d.key) { typed($("typed").value + d.key); }
    else if ("erase" in d) typed($("typed").value.slice(0, -1));
  });

  stage.addEventListener("input", e => {
    if (e.target.id === "typed") typed(e.target.value);
    if (e.target.id === "any") { typedSum = e.target.value; drawFound(); }
  });
  stage.addEventListener("submit", e => {
    e.preventDefault();
    const { value } = $("typed");
    if (value) settle(+value);
  });
  // Typing works even after a tap has moved the focus to a button.
  document.addEventListener("keydown", e => {
    if (!round?.q || round.answered || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, .set-panel")) return;
    if (/^\d$/.test(e.key)) typed($("typed").value + e.key);
    else if (e.key === "Backspace") typed($("typed").value.slice(0, -1));
  });

  drawMode();
  opened = true;
})();
