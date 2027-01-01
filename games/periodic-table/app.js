(() => {
  const $ = id => document.getElementById(id);
  const byNumber = Object.fromEntries(ELEMENTS.map(e => [e.n, e]));
  const MIN = 6e4, DAY = 864e5;

  const MODES = {
    explore: { name: "Explore" },
    learn: { name: "Learn", intro: "Meet a few elements at a time. The ones you miss come back sooner, and the ones you know come back days later." },
    test: { name: "Test", intro: "One try at each question. The ones you miss are marked on the table at the end." },
    sprint: { name: "Sprint", intro: "Sixty seconds. Answer as many as you can." },
    fill: { name: "Fill", intro: "The table starts empty. Type every element name you can remember, in any order." }
  };
  const ASKS = { name: "Names", symbol: "Symbols", place: "Places", clue: "Clues" };
  const COLORINGS = { family: "Family", state: "State", block: "Block", progress: "Progress" };
  const STATES = { solid: "Solid", liquid: "Liquid", gas: "Gas", unknown: "Not known" };
  const LEVELS = { new: "Not started", learning: "Learning", known: "Known" };

  // What to practice: every set, then the three lists they appear in on the left.
  const rowSet = row => {
    const inRow = ELEMENTS.filter(e => e.row === row);
    return { name: `Row ${row}`, detail: `${inRow[0].symbol} to ${inRow[inRow.length - 1].symbol}`, has: e => e.row === row };
  };
  const SETS = {
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(row => ["row" + row, rowSet(row)])),
    ...Object.fromEntries(Object.entries(FAMILIES).map(([id, name]) => [id, { name, has: e => e.family === id }])),
    all: { name: "All 118", has: () => true },
    first20: { name: "First 20", has: e => e.n <= 20 },
    first36: { name: "First 36", has: e => e.n <= 36 },
    main: { name: "Main groups", has: e => e.group !== null && (e.group <= 2 || e.group >= 13) },
    odd: { name: "Odd symbols", detail: "Na, Fe, W", has: e => e.n in SYMBOL_STORIES },
    misses: { name: "Last misses", has: e => misses.includes(e.n) }
  };
  const LISTS = {
    rows: { name: "Rows", ids: ["row1", "row2", "row3", "row4", "row5", "row6", "row7", "lanthanide", "actinide"] },
    families: { name: "Families", ids: Object.keys(FAMILIES) },
    more: { name: "More", ids: ["all", "first20", "first36", "main", "odd", "misses"] }
  };

  const settings = Object.assign(
    { mode: "explore", set: "row2", asks: ["name", "symbol"], answer: "pick", order: "inorder", count: "10", stretch: "all", color: "family", hints: true, at: 3 },
    WB.get("periodic.settings", {})
  );
  const asObject = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  let misses = [].concat(WB.get("periodic.misses", [])).filter(n => byNumber[n]);
  const memory = asObject(WB.get("periodic.memory", {}));   // "name:26" → { box, due, seen, right }
  const bests = asObject(WB.get("periodic.bests", {}));

  // What's saved can be damaged or out of date, so anything unknown goes back to where it started.
  if (!MODES[settings.mode]) settings.mode = "explore";
  if (!SETS[settings.set] || (settings.set === "misses" && !misses.length)) settings.set = "row2";
  if (!COLORINGS[settings.color]) settings.color = "family";
  if (!byNumber[settings.at]) settings.at = 3;
  if (!["10", "25", "all"].includes(settings.count)) settings.count = "10";
  settings.asks = Object.keys(ASKS).filter(a => [].concat(settings.asks).includes(a));
  if (!settings.asks.length) settings.asks = ["name", "symbol"];

  // A link such as index.html#26 opens on that element.
  const linked = ELEMENTS.find(e => `#${e.n}` === location.hash);
  if (linked) Object.assign(settings, { mode: "explore", at: linked.n, set: LISTS.rows.ids.find(id => SETS[id].has(linked)) });

  let round = null;        // the round being played, or null
  let query = "";          // Explore's search
  let onlyGroup = null;    // Explore's highlighted legend entry
  let list = Object.keys(LISTS).find(id => LISTS[id].ids.includes(settings.set));   // the list showing on the left

  const saveSettings = () => WB.set("periodic.settings", settings);
  const inSet = () => ELEMENTS.filter(SETS[settings.set].has);
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const escape = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clock = ms => `${Math.floor(ms / MIN)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
  const say = text => { $("say").textContent = text; };

  // ---------- memory: five boxes, each with a longer wait before the next check ----------

  const WAIT = [0, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
  const KNOWN = 2;   // right twice in a row
  const recall = (n, ask) => memory[ask + ":" + n];

  function remember(n, ask, ok) {
    const m = recall(n, ask) || { box: 0, due: 0, seen: 0, right: 0 }, now = Date.now();
    m.seen++;
    if (ok) {
      m.right++;
      // Practicing early doesn't count as remembering for longer.
      if (m.box < 2 || m.due <= now) { m.box = Math.min(5, m.box + 1); m.due = now + WAIT[m.box]; }
    } else {
      m.box = 0;   // so it takes two in a row to be known again
      m.due = now;
    }
    memory[ask + ":" + n] = m;
    WB.set("periodic.memory", memory);
  }

  function level(e) {
    const all = settings.asks.map(ask => recall(e.n, ask));
    return all.every(m => m && m.box >= KNOWN) ? "known" : all.some(Boolean) ? "learning" : "new";
  }

  // ---------- colors ----------

  function palette() {
    const { families: f, accent } = WB.look.current();
    return {
      family: f,
      state: { solid: f.transition, liquid: f.halogen, gas: f.metalloid, unknown: "#8b94a1" },
      block: { s: f.alkaline, p: f.halogen, d: f.transition, f: f.noble },
      progress: { new: "#77818f", learning: f.alkaline, known: accent }
    }[settings.color];
  }
  const groupOf = e => settings.color === "progress" ? level(e) : e[settings.color];
  const colorOf = e => palette()[groupOf(e)];

  // ---------- table ----------

  const tiles = {};
  for (const e of ELEMENTS) {
    const t = tiles[e.n] = document.createElement("button");
    t.style.gridArea = `${e.row} / ${e.col}`;
    t.dataset.n = e.n;
    t.tabIndex = e.n === 1 ? 0 : -1;
    $("board").append(t);
  }
  $("board").insertAdjacentHTML("beforeend",
    `<div class="span" style="grid-area:6/3">57–71</div><div class="span" style="grid-area:7/3">89–103</div>`);

  function paint() {
    const colors = palette(), set = new Set(inSet().map(e => e.n));
    const exploring = settings.mode === "explore";
    const q = query.trim().toLowerCase(), found = q && ELEMENTS.some(e => matches(e, q));
    // Tiles only respond when there's something to pick: exploring, placing an element, or looking back at a finished round.
    $("board").classList.toggle("still", !(exploring || (round && (round.over || (round.q && round.q.ask === "place" && !round.answered)))));
    for (const e of ELEMENTS) {
      const t = tiles[e.n];
      const shown = exploring || !round || round.over || round.lit.has(e.n);
      const plain = !exploring && !settings.hints && !shown;
      const c = plain ? "#8b94a1" : colors[groupOf(e)];
      t.style.setProperty("--c", c);
      t.style.setProperty("--t", WB.look.textOn(c));
      const dim = exploring
        ? (found ? !matches(e, q) : !set.has(e.n)) || (onlyGroup && groupOf(e) !== onlyGroup)
        : !set.has(e.n);
      const mark = round && round.marks[e.n];
      t.className = ["tile", !shown && "blank", dim && "dim", mark,
        (exploring ? settings.at : round && round.over && round.look) === e.n && "selected",
        round && !round.over && round.lastLit === e.n && "lit"].filter(Boolean).join(" ");
      t.innerHTML = shown ? `<small>${e.n}</small><b>${e.symbol}</b>` : "";
      t.setAttribute("aria-label", shown
        ? `${e.name}, ${e.symbol}, number ${e.n}`
        : `Blank, ${e.group ? `period ${e.period}, group ${e.group}` : `${e.period === 6 ? "upper" : "lower"} bottom row, position ${e.col - 2}`}`);
    }
    paintLegend(colors);
  }

  const matches = (e, q) => e.name.toLowerCase().includes(q) || e.symbol.toLowerCase() === q || String(e.n) === q;

  function paintLegend(colors) {
    const names = { family: FAMILIES, state: STATES, block: { s: "s-block", p: "p-block", d: "d-block", f: "f-block" }, progress: LEVELS }[settings.color];
    const exploring = settings.mode === "explore", tag = exploring ? "button" : "span";
    $("legend").innerHTML = !exploring && !settings.hints ? "" : Object.entries(names).map(([id, name]) =>
      `<${tag} ${exploring ? `data-group="${id}" aria-pressed="${onlyGroup === id}"` : ""} style="--c:${colors[id]}"><i></i>${name}</${tag}>`).join("");
  }

  function moveFocus(from, key) {
    const [dr, dc] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[key];
    const next = ELEMENTS
      .map(e => ({ e, along: (e.row - from.row) * dr + (e.col - from.col) * dc, off: Math.abs((e.row - from.row) * dc) + Math.abs((e.col - from.col) * dr) }))
      .filter(o => o.along > 0)
      .sort((a, b) => (a.off * 20 + a.along) - (b.off * 20 + b.along))[0];
    if (next) focusTile(next.e);
  }
  function focusTile(e) {
    Object.values(tiles).forEach(t => { t.tabIndex = -1; });
    tiles[e.n].tabIndex = 0;
    tiles[e.n].focus();
  }

  // ---------- small screens: one tall column, with the question held at the top (see style.css) ----------

  const small = matchMedia("(max-width: 1100px)");

  // New buttons often land where the last tap was, so a quick second tap would press one nobody has read yet.
  let calmUntil = 0;
  const calm = ms => { calmUntil = Math.max(calmUntil, performance.now() + ms); };
  const tooSoon = ev => ev.detail > 0 && performance.now() < calmUntil;   // detail is 0 when a key did it

  // Scrolls the page so the question is at the top of the screen.
  function toQuestion() {
    if (!small.matches) return;
    calm(500);
    scrollTo({ top: $("play").parentElement.getBoundingClientRect().top + scrollY - 8 });
  }

  // Brings a tile into view: sideways in the table, then up or down the page until it's clear of the question.
  function reveal(n, sidewaysOnly = false) {
    const box = $("scroller"), t = tiles[n], behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: t.offsetLeft - box.clientWidth / 2 + t.offsetWidth / 2, behavior });
    // The page stays still while you type: the keyboard covers the lower half of it anyway.
    if (!small.matches || sidewaysOnly || $("actions").querySelector("input:not(:disabled)")) return;
    // A frame later, because Safari drops a smooth scroll that starts while the page is still being redrawn.
    requestAnimationFrame(() => {
      const { top, bottom } = t.getBoundingClientRect();
      const least = bottom + scrollY + 10 - innerHeight, most = top + scrollY - 10 - $("play").offsetHeight;
      scrollTo({ top: Math.min(Math.max(scrollY, least), most), behavior });
    });
  }

  // ---------- left: sets, with how much of each you know ----------

  const listed = words => words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;

  function drawSets() {
    $("tally").innerHTML = `Known by <b>${listed(settings.asks)}</b><br>Right twice in a row counts`;
    $("lists").innerHTML = Object.entries(LISTS).map(([id, l]) =>
      `<button data-list="${id}" aria-pressed="${id === list}">${l.name}</button>`).join("");
    $("sets").innerHTML = LISTS[list].ids.filter(id => id !== "misses" || misses.length).map(id => {
      const { name, detail = "", has } = SETS[id], levels = ELEMENTS.filter(has).map(level), total = levels.length;
      const known = levels.filter(l => l === "known").length, started = levels.filter(l => l !== "new").length;
      return `<button class="set${known === total ? " done" : ""}" data-set="${id}" aria-pressed="${id === settings.set}">
        <span>${name} <small>${detail}</small></span><span class="count">${known}/${total}<span class="offscreen"> known</span></span>
        <i style="--known:${100 * known / total}%;--started:${100 * started / total}%"></i></button>`;
    }).join("");
  }

  // ---------- right: readout and options ----------

  const segment = (key, options, label) => `<div class="seg${Array.isArray(settings[key]) ? " many" : ""}" role="group" aria-label="${label}">${
    Object.entries(options).map(([id, name]) => {
      const on = Array.isArray(settings[key]) ? settings[key].includes(id) : String(settings[key]) === id;
      return `<button data-key="${key}" data-value="${id}" aria-pressed="${on}">${name}</button>`;
    }).join("")}</div>`;
  const group = (label, content) => `<div class="group"><span class="label">${label}</span>${content}</div>`;
  const option = (key, options, label) => group(label, segment(key, options, label));

  function drawModes() {
    $("modes").innerHTML = option("mode", Object.fromEntries(Object.entries(MODES).map(([id, m]) => [id, m.name])), "Mode");
  }

  function drawSetup() {
    const { mode } = settings, quiz = mode === "learn" || mode === "test" || mode === "sprint";
    const parts = [];
    if (mode === "explore") {
      parts.push(group("Find", `<input type="search" id="search" aria-label="Find an element" placeholder="Name, symbol or number" autocomplete="off" value="${escape(query)}"><p class="hint" id="nohit" role="status"></p>`));
      parts.push(option("color", COLORINGS, "Color by"));
    }
    if (quiz) parts.push(group("Ask (pick any)", segment("asks", ASKS, "Ask, pick any") + `<p class="hint" id="lastask" role="status"></p>`));
    if (quiz && settings.asks.some(a => a !== "place")) parts.push(option("answer", { pick: "Picking", type: "Typing" }, "Answer by"));
    if (mode === "test" || mode === "sprint") parts.push(option("order", { inorder: "In order", shuffled: "Shuffled" }, "Order"));
    const lengths = { 10: "10", 25: "25", all: "All" };
    if (mode === "test" && settings.order === "shuffled") parts.push(option("count", lengths, "Questions"));
    if (mode === "test" && settings.order === "inorder" && inSet().length > 10) parts.push(option("stretch", lengths, "Questions"));
    if (mode !== "explore") parts.push(`<div class="inline">${option("hints", { true: "On", false: "Off" }, "Color hints")}</div>`);
    $("setup").innerHTML = parts.join("");
    $("restart").hidden = mode === "explore";
  }

  function drawStats() {
    $("stats").hidden = settings.mode === "explore";
    const r = round || { right: 0, done: 0, streak: 0 };
    const time = `<span id="time" data-clock>${clock(round ? shownTime() : settings.mode === "sprint" ? 60000 : 0)}</span>`;
    const cells = settings.mode === "fill"
      ? { Found: `<span id="found">${r.right}</span>`, Time: time, Left: (r.of || inSet().length) - r.right }
      : { Accuracy: r.done ? Math.round(100 * r.right / r.done) + "%" : "–", [r.pausedAt ? "Paused" : "Time"]: time, Streak: r.streak };
    $("stats").innerHTML = Object.entries(cells).map(([name, value]) => `<div><dt class="label">${name}</dt><dd>${value}</dd></div>`).join("");
  }

  // ---------- middle: the prompt above the table, the note under it, and the buttons ----------

  function show({ badge = "?", color = "var(--accent)", label, title, long = false, sub = "", meta = "", note = "", actions }) {
    $("prompt").style.setProperty("--c", color);
    $("prompt").innerHTML = `
      <div class="badge${String(badge).length > 2 ? " small" : ""}">${badge}</div>
      <div class="said"><p class="label">${label}</p>${long ? `<p class="clue">${title}</p>` : `<h2>${title}</h2>`}${sub ? `<p class="sub">${sub}</p>` : ""}</div>
      <div class="meta">${meta}</div>`;
    $("note").innerHTML = note;
    if (actions !== undefined) $("actions").innerHTML = actions;   // left out, the buttons stay as they are
  }
  const readout = (label, value) => `<div><p class="label">${label}</p><p class="num">${value}</p></div>`;
  // Repeats a number from the stats, which are far down the page on a small screen. Hidden on big ones.
  const repeated = (label, value) => readout(label, value).replace("<div>", `<div class="repeat">`);
  const setName = () => { const s = SETS[settings.set]; return s.name + (s.detail ? `, ${s.detail}` : ""); };

  function drawExplore() {
    const e = byNumber[settings.at];
    show({
      badge: e.symbol, color: colorOf(e),
      label: FAMILIES[e.family].replace(/(gas)es$|s$/, "$1"),   // just one: Halogens → Halogen, Noble gases → Noble gas
      title: e.name,
      sub: [e.group ? `Group ${e.group}` : "No group", `Period ${e.period}`, e.state === "unknown" ? "State not known" : STATES[e.state]].join(" · "),
      meta: readout("Number", e.n) + readout("Mass", e.mass),
      note: `${e.clue}${SYMBOL_STORIES[e.n] ? " " + SYMBOL_STORIES[e.n] : ""}`,
      actions: `<button class="btn quiet" data-step="-1">Previous</button><button class="btn" data-step="1">Next</button>`
    });
  }

  // After a round, picking a tile shows what it is under the score.
  function lookUp(n) {
    const e = byNumber[n];
    round.look = n;
    $("note").innerHTML = `<b>${e.name} is ${e.symbol}, number ${n}.</b> ${e.clue}`;
    paint();
    say(`${e.name}. ${e.clue}`);
  }

  // Previous and Next stay inside the chosen set.
  function step(by) {
    const set = inSet(), at = settings.at;
    const next = by > 0 ? set.find(e => e.n > at) || set[0] : [...set].reverse().find(e => e.n < at) || set[set.length - 1];
    settings.at = next.n;
    saveSettings(); drawExplore(); paint(); reveal(next.n);
    say(next.name);
    $("actions").querySelector(`[data-step="${by}"]`).focus({ preventScroll: true });
  }

  const bestKey = () => [settings.mode, settings.set,
    ...(settings.mode === "fill" ? [] : [[...settings.asks].sort().join("+"), settings.answer]),
    ...(settings.mode === "fill" ? [] : settings.order === "inorder" ? ["in order", ...(settings.mode === "test" && shortened() ? [settings.stretch] : [])] : settings.mode === "test" ? [settings.count] : [])].join("|");

  // A shorter in-order test picks up at the first element you don't know yet.
  const shortened = () => settings.stretch !== "all" && inSet().length > +settings.stretch;
  function stretchOf(set) {
    if (!shortened()) return set;
    const first = Math.max(0, set.findIndex(e => level(e) !== "known"));
    const from = Math.min(first, set.length - settings.stretch);
    return set.slice(from, from + +settings.stretch);
  }
  const keepsBest = () => settings.set !== "misses";   // that set changes after every round, so scores can't be compared
  function bestScore() {
    const b = bests[bestKey()];
    if (settings.mode === "learn" || !keepsBest() || !b) return "";
    return readout("Best", settings.mode === "sprint" ? b.score : `${b.score}/${b.of}`) + (settings.mode === "sprint" ? "" : readout("In", clock(b.ms)));
  }

  function drawIntro() {
    const partial = settings.mode === "test" && settings.order === "inorder" && shortened();
    show({
      badge: partial ? settings.stretch : inSet().length, label: setName(), title: MODES[settings.mode].name, meta: bestScore(),
      note: MODES[settings.mode].intro + (partial ? ` This one starts at ${stretchOf(inSet())[0].name}.` : ""),
      actions: `<button class="btn" data-start>Start</button>`
    });
  }

  // ---------- rounds ----------

  function stop() {
    if (round) { clearInterval(round.ticker); clearTimeout(round.next); }
    round = null;
  }

  // Back to the start screen; used whenever a mode, set or option changes.
  function reset() {
    stop();
    // In a quiz the answers sit right under the question; in Explore the buttons go under the table.
    const exploring = settings.mode === "explore";
    document.querySelector(".page").classList.toggle("quiz", !exploring);
    drawModes(); drawSets(); drawSetup(); drawStats(); showSet();
    if (exploring) drawExplore(); else drawIntro();
    paint();
  }

  // On a phone the sets are a strip that scrolls sideways, so bring the chosen one into view.
  function showSet() {
    const box = $("sets"), on = box.querySelector('[aria-pressed="true"]');
    if (box.scrollWidth > box.clientWidth) box.scrollLeft = on ? on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2 : 0;
  }

  let answerLeave = null;   // set while "End this round?" is on screen

  // Checks before a click ends a round that's under way. Learn has no score to lose.
  function leaveRound(then) {
    const played = round && !round.over && settings.mode !== "learn" && (settings.mode === "fill" ? round.right : round.done);
    if (!played) return then();
    const box = $("leave"), wasPaused = round.pausedAt;
    pause(); clearTimeout(round.next);
    $("leave-text").textContent = `${settings.mode === "fill" ? `You’ve found ${played} of ${round.of}.` : settings.mode === "sprint" ? `You have ${round.right} right so far.` : `You’ve answered ${played} of ${round.of}.`} This round’s score won’t be saved. What you’ve learned will be.`;
    answerLeave = end => {
      answerLeave = null;
      if (box.open) box.close();
      if (end) return then();
      if (!wasPaused) resume();
      if (round.answered && round.quick) ask();   // it was about to move on by itself
    };
    box.showModal();
  }

  // The clock stops while you read about a miss, while Learn has nothing to ask, and while the page is out of sight.
  function pause() { if (!round.pausedAt) round.pausedAt = Date.now(); }
  function resume() {
    if (!round.pausedAt || round.away) return;
    round.idle += Date.now() - round.pausedAt;
    round.pausedAt = null;
    drawStats();
  }

  function start() {
    stop();
    round = { idle: 0, pausedAt: null, look: null, lit: new Set(), marks: {}, right: 0, done: 0, streak: 0, missed: [], recent: [], retry: [], q: null, over: false, startedAt: Date.now() };
    if (settings.mode === "test") {
      // In order goes left to right and top to bottom.
      const pool = settings.order === "inorder" ? stretchOf(inSet()) : shuffle(inSet());
      const all = settings.order === "inorder" || settings.count === "all";
      round.queue = (all ? pool : pool.slice(0, +settings.count)).map(e => ({ e, ask: pickAsk(e) }));
      round.of = round.queue.length;
    }
    round.ticker = setInterval(tick, 200);
    toQuestion();
    if (settings.mode === "fill") { round.of = inSet().length; drawFill(); paint(); }
    else ask();
    drawStats();
  }

  // Asks whichever kind of question you're weakest on for this element, so a good round always counts.
  const pickAsk = e => shuffle(settings.asks).sort((a, b) => (recall(e.n, a)?.box ?? 0) - (recall(e.n, b)?.box ?? 0))[0];
  const elapsed = () => (round.pausedAt || Date.now()) - round.startedAt - round.idle;

  // Sprint counts down; everything else counts up. It stops when the round does.
  const shownTime = () => settings.mode === "sprint" ? Math.max(0, 60999 - (round.ms ?? elapsed())) : round.ms ?? elapsed();

  function tick() {
    if (settings.mode === "sprint" && elapsed() >= 60000) return finish();
    document.querySelectorAll("[data-clock]").forEach(el => { el.textContent = clock(shownTime()); });
  }

  // How far along the round is, shown at the right of the prompt.
  function progress() {
    if (settings.mode === "learn") {
      const set = inSet();
      return readout("Known", `<b>${set.filter(e => level(e) === "known").length}</b>/${set.length}`);
    }
    const time = repeated("Time", `<span data-clock>${clock(shownTime())}</span>`);
    if (settings.mode === "sprint") return readout("Score", `<b>${round.right}</b>`) + time;
    if (settings.mode === "fill") return repeated("Found", `<b>${round.right}</b>/${round.of}`) + time;
    return readout("Question", `<b>${Math.min(round.done + (round.answered ? 0 : 1), round.of)}</b>/${round.of}`)
      + (round.done && round.done < round.of ? `<button class="btn quiet" data-finish>Finish</button>` : "");
  }

  // Learn: misses first, then anything due, then what's still being learned, then new elements.
  function nextToLearn() {
    const now = Date.now(), pairs = inSet().flatMap(e => settings.asks.map(ask => ({ e, ask })));
    const fresh = p => !round.recent.slice(-Math.min(2, inSet().length - 1) || Infinity).includes(p.e.n);
    const m = p => recall(p.e.n, p.ask);

    const again = round.retry.findIndex(p => p.after <= round.done && settings.asks.includes(p.ask) && fresh(p));
    if (again >= 0) return round.retry.splice(again, 1)[0];

    const open = pairs.filter(fresh);
    const due = open.filter(p => m(p) && m(p).box >= 2 && m(p).due <= now);
    if (due.length) return due[Math.floor(Math.random() * due.length)];

    const learning = open.filter(p => m(p) && m(p).box < 2).sort((a, b) => m(a).seen - m(b).seen);
    const unseen = open.filter(p => !m(p));
    if (learning.length && (learning.length >= 5 || !unseen.length || Math.random() < 0.5)) return learning[0];
    if (unseen.length) return unseen[0];
    if (round.extra) return open.sort((a, b) => m(a).box - m(b).box || Math.random() - 0.5)[0] || pairs[0];
    // Only the element just asked is left to practice.
    return pairs.find(p => !m(p) || m(p).box < 2 || m(p).due <= now) || null;
  }

  function ask() {
    clearTimeout(round.next);
    resume();
    let q;
    if (settings.mode === "learn") {
      q = nextToLearn();
      if (!q) return caughtUp();
      const met = settings.asks.some(a => recall(q.e.n, a)) || (round.met || (round.met = new Set())).has(q.e.n);
      if (!met) { round.met.add(q.e.n); return introduce(q); }
    } else if (settings.mode === "test") {
      q = round.queue[round.done];
      if (!q) return finish();
    } else if (settings.order === "inorder") {
      const set = inSet();
      const e = set[round.done % set.length];
      q = { e, ask: pickAsk(e) };
    } else {
      const set = inSet(), open = set.filter(e => !round.recent.slice(-Math.min(5, set.length - 1) || Infinity).includes(e.n));
      const e = shuffle(open.length ? open : set)[0];
      q = { e, ask: pickAsk(e) };
    }
    pose(q);
  }

  function introduce(q) {
    const { e } = q;
    round.q = null;
    round.pending = q;
    round.marks = { [e.n]: "asked" };
    round.lit.add(e.n);
    show({
      badge: e.symbol, color: colorOf(e), label: "New element", title: e.name, sub: `Number ${e.n}`, meta: progress(),
      note: SYMBOL_STORIES[e.n] || e.clue,
      actions: `<button class="btn" data-ready>Ask me</button>`
    });
    paint(); reveal(e.n);
    $("actions").querySelector("[data-ready]").focus({ preventScroll: true });
    say(`New element: ${e.name}, symbol ${e.symbol}`);
  }

  function pose(q) {
    const { e } = q;
    round.q = q;
    round.answered = false;
    round.lastLit = null;
    round.recent.push(e.n);
    // The asked tile goes dark, so the table never gives the answer away.
    round.lit.delete(e.n);
    round.marks = q.ask === "name" || q.ask === "symbol" ? { [e.n]: "asked" } : {};

    const skip = `<button type="button" class="btn quiet" data-skip>Not sure</button>`;
    const skipper = $("actions").querySelector("[data-type] [data-skip]");   // there when the last answer was typed and quick
    let actions;
    if (q.ask === "place") actions = skip;
    else if (settings.answer === "type") {
      const hint = q.ask === "symbol" ? "Type its symbol" : "Type its name";
      if (skipper) {
        // The same box again: a new one would close the phone's keyboard after every answer.
        skipper.form.reset();
        skipper.form.querySelector("input").placeholder = hint;
        skipper.form.querySelectorAll("button").forEach(b => { b.disabled = false; });
      } else actions = `<form class="type" data-type><input type="text" aria-label="Your answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${hint}"><button class="btn">Check</button>${skip}</form>`;
    } else {
      actions = choicesFor(q).map((o, i) => `<button class="choice" data-choice="${o.n}"><kbd>${i + 1}</kbd>${q.ask === "symbol" ? o.symbol : o.name}</button>`).join("");
    }
    show({
      label: { name: "What is it called?", symbol: "What is its symbol?", place: "Where does it go?", clue: "Which element?" }[q.ask],
      title: { name: e.symbol, symbol: e.name, place: e.name, clue: e.clue }[q.ask],
      long: q.ask === "clue",
      meta: progress(),
      note: q.ask === "place" ? "Pick its spot on the table." : "",
      actions
    });
    paint();
    if (q.ask !== "place" && q.ask !== "clue") reveal(e.n);
    // The button just pressed is gone, so keep keyboard users at the question instead of the top of the page.
    const input = $("actions").querySelector("input");
    if (input) input.focus({ preventScroll: true });
    else if (document.activeElement === document.body) $("prompt").focus({ preventScroll: true });
    say({ name: `What is ${e.symbol} called?`, symbol: `What is the symbol for ${e.name}?`, place: `Where does ${e.name} go?`, clue: e.clue }[q.ask]);
  }

  // Three wrong answers that are easy to mix up: same family, close by, or same first letter.
  function choicesFor({ e }) {
    const set = inSet(), pool = (set.length >= 8 ? set : ELEMENTS).filter(o => o !== e);
    const closeness = o => (o.family === e.family ? 1.5 : 0) + (Math.abs(o.n - e.n) <= 2 ? 1 : 0) + (o.name[0] === e.name[0] ? 2 : 0) + Math.random() * 3;
    const wrong = pool.map(o => [closeness(o), o]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(p => p[1]);
    return shuffle([e, ...wrong]);
  }

  const SPELLINGS = { __proto__: null, aluminium: 13, sulphur: 16, caesium: 55 };   // no prototype, so "constructor" isn't found in it
  const tidy = s => s.toLowerCase().replace(/[^a-z]/g, "");

  function readName(text) {
    const t = tidy(text);
    const exact = ELEMENTS.find(e => tidy(e.name) === t);
    return exact ? exact.n : SPELLINGS[t] || null;
  }

  // Is `a` one typo away from `b`? (one letter added, dropped, changed or swapped with its neighbor)
  function nearly(a, b) {
    if (b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1)
      || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }

  function checkTyped(text) {
    const { e, ask } = round.q;
    if (ask === "symbol") return settle(tidy(text) === e.symbol.toLowerCase(), null, text);
    const n = readName(text);
    settle(n ? n === e.n : nearly(tidy(text), tidy(e.name)), n, text);
  }

  function settle(ok, given, text) {
    if (!round || !round.q || round.answered) return;
    const { e, ask: kind } = round.q;
    round.answered = true;
    round.done++;
    remember(e.n, kind, ok);
    round.marks = { [e.n]: "good" };
    round.lit.add(e.n);
    if (ok) {
      round.right++; round.streak++;
      round.lastLit = e.n;
    } else {
      round.streak = 0;
      if (!round.missed.includes(e.n)) round.missed.push(e.n);
      if (given && given !== e.n) round.marks[given] = "bad";
      if (settings.mode === "learn") round.retry.push({ e, ask: kind, after: round.done + 2 });
    }
    const actions = $("actions"), typo = ok && text && kind !== "symbol" && readName(text) !== e.n;
    round.quick = settings.mode === "sprint" || (ok && !typo);
    if (!round.quick) pause();
    beep(ok);
    drawStats(); drawSets(); paint();

    actions.querySelectorAll(round.quick ? "button" : "button, input").forEach(b => { b.disabled = true; });
    actions.querySelectorAll("[data-choice]").forEach(b => {
      if (+b.dataset.choice === e.n) b.classList.add("good");
      else if (+b.dataset.choice === given) b.classList.add("bad");
    });

    // The prompt turns into the answer.
    const shown = `${e.name} is ${e.symbol}, number ${e.n}.`;
    show({
      badge: e.symbol, color: colorOf(e), label: ok ? "Right" : "Not quite", title: e.name, sub: `Number ${e.n}`, meta: progress(),
      // Places has a line above the table on a phone, so it always says something: otherwise the table would jump.
      note: typo ? `It’s spelled <b>${e.name}</b>.` : ok ? (kind === "place" ? shown : "") : `<b>${shown}</b> ${kind === "clue" ? "" : e.clue}`
    });
    say(`${ok ? "Right" : "Not quite"}. ${shown}`);

    if (round.quick) {
      const input = actions.querySelector("input");
      if (input) input.focus({ preventScroll: true });   // Check may have taken it
      round.next = setTimeout(ask, ok ? 550 : 1300);
    } else {
      actions.querySelectorAll("[data-skip], [data-type] button").forEach(b => { b.remove(); });
      actions.insertAdjacentHTML("beforeend", `<button class="btn next" data-next>Next</button>`);
      actions.querySelector("[data-next]").focus({ preventScroll: true });
    }
    reveal(e.n);
  }

  function caughtUp() {
    round.q = null;
    round.marks = {};
    pause(); drawStats();
    const waits = inSet().flatMap(e => settings.asks.map(a => recall(e.n, a).due)), hours = Math.max(1, Math.round((Math.min(...waits) - Date.now()) / 36e5));
    show({
      badge: "✓", label: setName(), title: "You’re caught up", meta: progress(),
      note: `The next review is in ${hours < 36 ? `${hours} hour${hours === 1 ? "" : "s"}` : `${Math.round(hours / 24)} days`}. Waiting is what makes it stick.`,
      actions: `<button class="btn" data-extra>Keep practicing</button>`
    });
    paint();
  }

  // `early` is a test stopped partway: it's scored on what was answered and can't set a best.
  function finish(early = false) {
    clearInterval(round.ticker); clearTimeout(round.next);
    const ms = settings.mode === "sprint" ? 60000 : elapsed(), mode = settings.mode;
    const result = { score: round.right, of: mode === "sprint" || early ? round.done : round.of, ms };
    const old = bests[bestKey()];
    const record = !early && keepsBest() && result.score > 0 && (!old || result.score > old.score || (mode !== "sprint" && result.score === old.score && ms < old.ms));
    if (record) { bests[bestKey()] = result; WB.set("periodic.bests", bests); }

    round.over = true; round.q = null; round.ms = ms; round.pausedAt = null;
    if (mode === "fill") round.missed = inSet().filter(e => !round.lit.has(e.n)).map(e => e.n);
    round.marks = Object.fromEntries(round.missed.map(n => [n, "bad"]));
    // Finishing Fill without naming any says nothing about which ones you know, so the last list is kept.
    const learnable = round.missed.length > 0 && !(mode === "fill" && !round.right);
    if (learnable) { misses = round.missed; WB.set("periodic.misses", misses); }
    drawSets(); drawStats();

    const missed = round.missed.map(n => byNumber[n].name), more = missed.length - 6;
    const names = listed(more > 1 ? [...missed.slice(0, 6), `${more} more`] : missed);
    show({
      badge: result.of ? Math.round(100 * result.score / result.of) + "%" : "–",
      label: record && old ? "New best score" : early ? "Test ended early" : `${MODES[mode].name} finished`,
      title: mode === "sprint" ? `${result.score} right` : `${result.score}/${result.of}`,
      sub: mode === "sprint" ? `Out of ${result.of} answered` : early ? `${result.of} of ${round.of} answered` : setName(),
      meta: bestScore(),
      note: `${missed.length ? `You missed ${names}.` : result.of ? "Nothing missed." : ""} Pick any tile to read about it.`,
      actions: `${learnable ? `<button class="btn quiet" data-practice>Learn the misses</button>` : ""}<button class="btn" data-start>Go again</button>`
    });
    paint();
    if (round.missed.length) reveal(round.missed[0]);
    calm(800);   // time can run out just as you tap an answer
    if (document.activeElement === document.body) $("prompt").focus({ preventScroll: true });
    say(`Finished. ${result.score} right.${missed.length ? ` You missed ${names}.` : ""}`);
  }

  // ---------- fill ----------

  function drawFill() {
    show({
      badge: inSet().length, label: setName(), title: "Name an element", meta: progress(),
      actions: `<div class="type"><input type="text" id="fill" aria-label="Name an element" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="It lights up when it’s right"><button class="btn quiet" data-giveup>Finish</button></div>`
    });
    $("fill").focus({ preventScroll: true });
  }

  function tryFill(input, entered) {
    const n = readName(input.value), note = text => { $("note").textContent = text; };
    if (!n) { if (entered && input.value.trim()) note("That’s not an element name. Check the spelling."); return; }
    const e = byNumber[n];
    if (!inSet().includes(e)) note(`${e.name} isn’t in this set.`);
    else if (round.lit.has(n)) note(`You already have ${e.name}.`);
    else {
      round.lit.add(n); round.lastLit = n; round.right++;
      note(`${e.name} is ${e.symbol}, number ${n}.`);
      say(`${e.name} found`);
      $("prompt").querySelector(".meta").innerHTML = progress();
      beep(true); drawStats(); paint(); reveal(n);
      if (round.right === round.of) return finish();
    }
    input.value = "";
  }

  // ---------- sound ----------

  let audio;
  function beep(ok) {
    if (!WB.look.soundOn()) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const at = audio.currentTime;
      (ok ? [660, 990] : [220, 165]).forEach((hz, i) => {
        const tone = audio.createOscillator(), volume = audio.createGain(), t = at + i * 0.08;
        tone.type = ok ? "sine" : "triangle";
        tone.frequency.value = hz;
        volume.gain.setValueAtTime(0.0001, t);
        volume.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
        volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        tone.connect(volume).connect(audio.destination);
        tone.start(t); tone.stop(t + 0.18);
      });
    } catch (e) { /* no sound available */ }
  }

  // ---------- events ----------

  $("left").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.list) {   // only changes which sets are listed, so the round carries on
      list = b.dataset.list; drawSets(); showSet();
      return $("lists").querySelector(`[data-list="${list}"]`).focus();
    }
    const id = b.dataset.set;
    if (id === settings.set && round && !round.over) return;
    leaveRound(() => {
      settings.set = id;
      settings.order = list === "rows" ? "inorder" : "shuffled";   // a starting point; the Order buttons change it
      if (!inSet().some(e => e.n === settings.at)) settings.at = inSet()[0].n;
      query = ""; onlyGroup = null;
      saveSettings(); reset();
      $("sets").querySelector(`[data-set="${id}"]`).focus({ preventScroll: true });
      if ($("actions").getBoundingClientRect().bottom > innerHeight) toQuestion();
      if (settings.mode === "explore") reveal(settings.at, true);
    });
  });

  $("controls").addEventListener("click", ev => {
    const b = ev.target.closest("[data-key]");
    if (ev.target.closest("#restart")) return start();
    if (!b) return;
    const { key, value } = b.dataset, asks = settings.asks;
    const next = asks.includes(value) ? asks.filter(a => a !== value) : [...asks, value];
    if (key === "asks" && !next.length) { $("lastask").textContent = "At least one has to stay on."; return; }
    if (key !== "asks" && String(settings[key]) === value && round && !round.over) return;   // already on, so the round carries on
    const change = () => {
      settings[key] = key === "asks" ? Object.keys(ASKS).filter(a => next.includes(a)) : key === "hints" ? value === "true" : value;
      saveSettings();
      if (key === "hints") { drawSetup(); paint(); }
      else { onlyGroup = null; reset(); }
      const again = $("controls").querySelector(`[data-key="${key}"][data-value="${value}"]`);
      if (again) again.focus();
      if (key === "mode" && value === "explore") reveal(settings.at, true);
    };
    if (key === "hints") change();   // only changes the colors, so the round carries on
    else leaveRound(change);
  });
  $("controls").addEventListener("input", ev => {
    if (ev.target.id !== "search") return;
    query = ev.target.value;
    const q = query.trim().toLowerCase();
    const hit = q && (ELEMENTS.find(e => e.symbol.toLowerCase() === q || String(e.n) === q) || ELEMENTS.find(e => e.name.toLowerCase().startsWith(q)) || ELEMENTS.find(e => matches(e, q)));
    if (hit) { settings.at = hit.n; saveSettings(); drawExplore(); reveal(hit.n, true); }
    $("nohit").textContent = q && !hit ? "No element matches that. Try a name, a symbol like Fe, or a number up to 118." : "";
    paint();
  });

  $("legend").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    onlyGroup = onlyGroup === b.dataset.group ? null : b.dataset.group;
    paint();
    $("legend").querySelector(`[data-group="${b.dataset.group}"]`).focus();
  });

  $("board").addEventListener("click", ev => {
    const t = ev.target.closest(".tile");
    if (!t || tooSoon(ev)) return;
    const n = +t.dataset.n;
    if (settings.mode === "explore") {
      settings.at = n; saveSettings(); drawExplore(); paint();
      say(`${byNumber[n].name}. ${byNumber[n].clue}`);
    } else if (round && round.over) lookUp(n);
    else if (round && round.q && round.q.ask === "place") settle(n === round.q.e.n, n);
  });
  $("board").addEventListener("keydown", ev => {
    const t = ev.target.closest(".tile");
    if (t && ev.key.startsWith("Arrow")) { ev.preventDefault(); moveFocus(byNumber[t.dataset.n], ev.key); }
  });

  $("actions").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b || tooSoon(ev)) return;
    const d = b.dataset;
    if (!d.step) calm(500);
    if ("start" in d) start();
    if ("ready" in d) pose(round.pending);
    if ("next" in d) ask();
    if ("skip" in d) settle(false);
    if ("extra" in d) { round.extra = true; ask(); }
    if ("giveup" in d) finish();
    if ("practice" in d) { settings.mode = "learn"; settings.set = "misses"; list = "more"; saveSettings(); reset(); start(); }
    if (d.step) step(+d.step);
    if (d.choice) settle(+d.choice === round.q.e.n, +d.choice);
  });
  $("prompt").addEventListener("click", ev => { if (ev.target.closest("[data-finish]") && !tooSoon(ev)) finish(true); });
  $("leave").addEventListener("click", ev => { if (ev.target.value && answerLeave) answerLeave(ev.target.value === "end"); });
  // Escape keeps playing. A late "close" from an earlier question mustn't answer a new one.
  $("leave").addEventListener("cancel", ev => { ev.preventDefault(); if (answerLeave) answerLeave(false); });
  $("leave").addEventListener("close", () => { if (answerLeave && !$("leave").open) answerLeave(false); });
  $("actions").addEventListener("submit", ev => {
    ev.preventDefault();
    const text = ev.target.querySelector("input").value;
    if (text.trim()) checkTyped(text);
  });
  $("actions").addEventListener("input", ev => { if (ev.target.id === "fill") tryFill(ev.target, false); });
  $("actions").addEventListener("keydown", ev => { if (ev.target.id === "fill" && ev.key === "Enter") tryFill(ev.target, true); });

  document.addEventListener("keydown", ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || $("leave").open || ev.target.matches("input, select")) return;
    const choice = $("actions").querySelectorAll("[data-choice]:not(:disabled)")[+ev.key - 1];
    if (choice) choice.click();
  });

  document.addEventListener("lookchange", () => {
    paint();
    if (settings.mode === "explore") drawExplore();
  });

  document.addEventListener("visibilitychange", () => {
    if (!round || round.over) return;
    // Coming back only restarts the clock if leaving is what stopped it.
    if (document.hidden) { if (!round.pausedAt) { round.away = true; pause(); } }
    else if (round.away) { round.away = false; resume(); }
  });

  // Settings is at the far end of the page on a phone, so go back up to the table, where the colors can be seen changing.
  document.addEventListener("click", ev => {
    if (!small.matches || !ev.target.closest("[data-open-settings]")) return;
    toQuestion();
    scrollBy({ top: $("scroller").getBoundingClientRect().top - $("play").getBoundingClientRect().bottom });
  });

  // Turning the phone changes the layout. (Its toolbars sliding away also counts as a resize, but only of the height.)
  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === width) return;
    width = innerWidth;
    if (round && !round.over) toQuestion();
    const n = round ? Object.keys(round.marks).find(n => round.marks[n] !== "bad") : settings.mode === "explore" && settings.at;
    if (n) reveal(n, !round);
  });

  reset();
  if (settings.mode === "explore") reveal(settings.at, true);
})();
