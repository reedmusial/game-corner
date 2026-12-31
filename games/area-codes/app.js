(() => {
  const $ = id => document.getElementById(id);
  const MIN = 6e4, DAY = 864e5;

  const MODES = {
    explore: { name: "Explore" },
    learn: { name: "Learn", intro: "Meet a few codes at a time. The ones you miss come back sooner, and the ones you know come back days later." },
    test: { name: "Test", intro: "One try at each question. The ones you miss are marked on the map at the end." },
    sprint: { name: "Sprint", intro: "Sixty seconds. Answer as many as you can." },
    survival: { name: "Survival", intro: "Three misses and it’s over. How far can you get?" },
    fill: { name: "Fill", intro: "The map starts empty. Type every code you can remember, in any order." }
  };
  const ASKS = { state: "State", city: "City", code: "Code", map: "Map" };
  const COLORINGS = { state: "State", since: "Age", shared: "Sharing", progress: "Progress" };
  const LEGENDS = {
    since: { first: "1947", early: "1948 to 1994", boom: "1995 to 1999", late: "2000 on" },
    shared: { one: "One code", two: "Two codes", more: "Three or more" },
    progress: { new: "Not started", learning: "Learning", known: "Known" }
  };
  const REGIONS = {
    newengland: ["New England", "CT MA ME NH RI VT"],
    midatlantic: ["Mid-Atlantic", "DC DE MD NJ NY PA"],
    southeast: ["Southeast", "FL GA NC SC VA WV"],
    south: ["South", "AL AR KY LA MS TN"],
    lakes: ["Great Lakes", "IL IN MI OH WI"],
    plains: ["Plains", "IA KS MN MO ND NE SD"],
    southwest: ["Southwest", "AZ NM OK TX"],
    mountains: ["Mountains", "CO ID MT NV UT WY"],
    pacific: ["Pacific", "AK CA HI OR WA"]
  };
  // The biggest US cities, largest first.
  const BIG = "212 213 312 713 602 215 210 619 214 904 512 817 408 614 704 317 415 206 303 405 615 202 915 702 617 313 503 502 901 410 414 505 520 559 916 404 305 816 612 216 504 813 412 513 314 407 808".split(" ");
  const TIPS = {
    212: "Low numbers were the quickest to dial on an old rotary phone, so the biggest city got this one.",
    213: "Low numbers were the quickest to dial on an old rotary phone, and Los Angeles got one of the fastest.",
    312: "Low numbers were the quickest to dial on an old rotary phone, and Chicago got one of the fastest.",
    321: "Think of the countdown before a rocket launch: 3, 2, 1.",
    386: "It spells FUN on a phone’s keypad.",
    859: "It spells UKY on a phone’s keypad, like the University of Kentucky.",
    865: "It spells VOL on a phone’s keypad, like the Tennessee Volunteers."
  };

  // One entry per code. A few newer codes cover two places at once.
  const ITEMS = [];
  for (const state in STATES) {
    const here = AREAS.filter(a => a.state === state);
    for (const code of new Set([...here.map(a => a.codes[0]), ...here.flatMap(a => a.codes)])) {
      ITEMS.push({ code, state, areas: here.filter(a => a.codes.includes(code)).sort((a, b) => (b.codes[0] === code) - (a.codes[0] === code)) });
    }
  }
  const byCode = Object.fromEntries(ITEMS.map(i => [i.code, i]));

  // ---------- sets ----------

  const inStates = list => i => list.includes(i.state);
  const SETS = {
    ...Object.fromEntries(Object.keys(STATES).map(id => [id, { name: STATES[id].name, has: i => i.state === id }])),
    ...Object.fromEntries(Object.entries(REGIONS).map(([id, [name, list]]) => [id, { name, detail: list.split(" ").length + " states", has: inStates(list.split(" ")) }])),
    all: { name: `All ${ITEMS.length}`, has: () => true, lead: BIG },
    big: { name: "Big cities", has: i => BIG.includes(i.code), lead: BIG },
    first: { name: "The originals", detail: "From 1947", has: i => SINCE[i.code] === 1947, lead: BIG },
    newest: { name: "Newest", detail: "Since 2020", has: i => SINCE[i.code] >= 2020 },
    only: { name: "One-code states", has: i => ITEMS.filter(o => o.state === i.state).length === 1 },
    misses: { name: "Last misses", has: i => misses.includes(i.code) }
  };
  SETS.midatlantic.detail = "with DC";
  const LISTS = {
    states: { name: "States", ids: Object.keys(STATES) },
    regions: { name: "Regions", ids: Object.keys(REGIONS) },
    more: { name: "More", ids: ["all", "big", "first", "newest", "only", "misses"] }
  };
  const kept = {};   // each set's codes, so they're only worked out once
  const itemsOf = id => {
    if (kept[id] && id !== "misses") return kept[id];
    const { has, lead } = SETS[id], list = ITEMS.filter(has);
    const rank = i => { const at = lead.indexOf(i.code); return at < 0 ? 999 : at; };
    return kept[id] = lead ? list.sort((a, b) => rank(a) - rank(b)) : list;
  };

  // ---------- what's saved ----------

  const settings = Object.assign(
    { mode: "explore", set: "all", asks: ["state", "code"], answer: "pick", count: "10", color: "state", names: true, at: "212" },
    WB.get("areacodes.settings", {})
  );
  const asObject = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  let misses = [].concat(WB.get("areacodes.misses", [])).map(String).filter(c => byCode[c]);
  const memory = asObject(WB.get("areacodes.memory", {}));   // "state:512" → { box, due, seen, right }
  const bests = asObject(WB.get("areacodes.bests", {}));

  // What's saved can be damaged or out of date, so anything unknown goes back to where it started.
  if (!MODES[settings.mode]) settings.mode = "explore";
  if (!SETS[settings.set] || (settings.set === "misses" && !misses.length)) settings.set = "all";
  if (!COLORINGS[settings.color]) settings.color = "state";
  if (!byCode[settings.at]) settings.at = "212";
  if (!["10", "25", "all"].includes(settings.count)) settings.count = "10";
  settings.asks = Object.keys(ASKS).filter(a => [].concat(settings.asks).includes(a));
  if (!settings.asks.length) settings.asks = ["state", "code"];

  // A link such as index.html#512 opens on that code.
  const linked = byCode[location.hash.slice(1)];
  if (linked) Object.assign(settings, { mode: "explore", at: linked.code, set: linked.state });

  let round = null;        // the round being played, or null
  let query = "";          // Explore's search
  let onlyGroup = null;    // Explore's highlighted legend entry
  let list = Object.keys(LISTS).find(id => LISTS[id].ids.includes(settings.set));   // the list showing on the left

  const saveSettings = () => WB.set("areacodes.settings", settings);
  let setItems = itemsOf(settings.set);
  const inSet = () => setItems;
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const escape = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clock = ms => `${Math.floor(ms / MIN)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
  const say = text => { $("say").textContent = text; };
  const listed = words => words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;

  const cityOf = (area, short) => area.state === "DC" ? "Washington, DC" : `${area.cities[0]}, ${short ? area.state : STATES[area.state].name}`;
  const lower = text => text.replace(/^(Downtown|The) /, word => word.toLowerCase());   // for the middle of a sentence
  const oneState = items => items.every(i => i.state === items[0].state);

  // ---------- which questions make sense for a set ----------

  // Inside one state there's no point asking which state, and a state with one code has nothing to find.
  function kindsFor(id) {
    const items = itemsOf(id);
    if (!oneState(items)) return ["state", "city", "code", "map"];
    return new Set(items.map(i => i.areas[0])).size > 1 ? ["city", "code", "map"] : ["state", "code"];
  }
  function asksFor(id) {
    const kinds = kindsFor(id);
    const wanted = settings.asks.map(a => kinds.includes(a) ? a : { state: "city", city: "state", map: "code" }[a]);
    const asks = kinds.filter(a => wanted.includes(a));
    return asks.length ? asks : kinds.slice(0, 2);
  }
  let asks = [], single = false;
  // Finding a code's state on the map and finding its own area are different skills, so they're remembered apart.
  const key = (code, ask, one = single) => `${ask === "map" && one ? "area" : ask}:${code}`;

  // ---------- memory: five boxes, each with a longer wait before the next check ----------

  const WAIT = [0, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
  const KNOWN = 2;   // right twice in a row
  const recall = (i, ask) => memory[key(i.code, ask)];

  function remember(i, ask, ok) {
    const m = recall(i, ask) || { box: 0, due: 0, seen: 0, right: 0 }, now = Date.now();
    m.seen++;
    if (ok) {
      m.right++;
      // Practicing early doesn't count as remembering for longer.
      if (m.box < 2 || m.due <= now) { m.box = Math.min(5, m.box + 1); m.due = now + WAIT[m.box]; }
    } else {
      m.box = 0;   // so it takes two in a row to be known again
      m.due = now;
    }
    memory[key(i.code, ask)] = m;
    WB.set("areacodes.memory", memory);
  }

  function level(i, kinds = asks, one = single) {
    const all = kinds.map(ask => memory[key(i.code, ask, one)]);
    return all.every(m => m && m.box >= KNOWN) ? "known" : all.some(Boolean) ? "learning" : "new";
  }

  // ---------- colors ----------

  function palette() {
    const { families: f, accent } = WB.look.current();
    return {
      state: [f.transition, f.alkaline, f.metalloid, f.lanthanide, f.post],
      since: { first: f.alkaline, early: f.metalloid, boom: f.transition, late: f.lanthanide },
      shared: { one: f.transition, two: f.metalloid, more: f.alkaline },
      progress: { new: "#77818f", learning: f.alkaline, known: accent }
    }[settings.mode === "explore" ? settings.color : "state"];
  }
  function groupOf(area) {
    if (settings.mode !== "explore" || settings.color === "state") return STATES[area.state].color;
    if (settings.color === "shared") return ["one", "two"][area.codes.length - 1] || "more";
    if (settings.color === "since") {
      const year = SINCE[area.codes[0]];
      return year === 1947 ? "first" : year < 1995 ? "early" : year < 2000 ? "boom" : "late";
    }
    const levels = area.codes.map(c => level(byCode[c]));
    return levels.every(l => l === "known") ? "known" : levels.some(l => l !== "new") ? "learning" : "new";
  }

  // ---------- map ----------

  let setAreas = new Set();   // the places in the chosen set

  function paint() {
    const colors = palette(), exploring = settings.mode === "explore";
    AreaMap.paint(area => {
      const color = colors[groupOf(area)], inside = setAreas.has(area);
      let look;
      if (exploring) {
        const q = query.trim().toLowerCase(), hit = found.length ? found.includes(area) : inside;
        look = !hit || (onlyGroup && groupOf(area) !== onlyGroup) ? "dim" : "";
        if (at.area === area) look = "selected";
      } else if (round) {
        look = !inside ? "dim" : round.over || area.codes.some(c => round.lit.has(c)) ? "lit" : "blank";
        look = round.areaMarks[area.id] || round.stateMarks[area.state] || look;
      } else look = inside ? "blank" : "dim";
      return { color, look };
    }, drawn);
    AreaMap.picking(exploring || (round && round.over) ? "area" : round && round.q && round.q.ask === "map" && !round.answered ? (single ? "area" : "state") : null);
    AreaMap.label();
    drawLegend();
  }

  // Whether Alaska or Hawaii belongs in the picture.
  const drawn = state => !(state === "AK" || state === "HI") || (settings.mode === "explore" && at.area.state === state) || found.some(a => a.state === state) || (!found.length && [...setAreas].some(a => a.state === state));

  function labels(scale) {
    const out = [], exploring = settings.mode === "explore", q = round && !round.over && round.q;
    const close = single || scale > 2.2, label = (area, codes, more) => out.push({ id: area.id, area: area.id, at: area.at, room: area.room, codes, ...more });
    const states = Object.keys(STATES), shownStates = new Set([...setAreas].map(a => a.state));

    if (exploring || (round && round.over)) {
      const places = exploring && found.length ? found : [...setAreas];
      const missed = round && round.over ? round.missed : [], loud = missed.length <= 12;
      for (const area of places) {
        const mine = exploring && at.area === area, wrong = missed.some(c => byCode[c].areas[0] === area), looked = round && round.look && byCode[round.look].areas[0] === area;
        if (mine || looked) continue;
        const tiny = area.room * scale < 10;
        label(area, area.codes, { place: tiny ? "" : area.cities[0], pin: close, always: wrong && loud && tiny, look: wrong ? "bad" : "" });
      }
      const on = exploring ? at : round.look && { area: byCode[round.look].areas[0], code: round.look };
      if (on) label(on.area, [on.code, ...on.area.codes.filter(c => c !== on.code)], { place: on.area.cities[0], always: on.area.room * scale < 10, look: "selected" });
      for (const s of states) if (!shownStates.has(s) && drawn(s)) out.push({ ...stateLabel(s), look: "faint" });
      return out;
    }

    // Playing. The answer gets a flag; before that, only what's been found is named.
    const answer = q && round.answered ? round.shown : null;
    if (answer) label(answer.area, [answer.code], { place: answer.area.cities[0], always: true, look: answer.ok ? "good" : "bad" });
    if (round && round.pending && !q) label(round.pending.area, [round.pending.i.code], { place: round.pending.area.cities[0], always: true, look: "selected" });
    if (q && !round.answered && q.ask === "code") label(q.area, ["?"], { pin: true, look: "selected" });
    const picking = q && !round.answered && q.ask === "map";
    if (single) {
      for (const area of setAreas) {
        if ((answer && answer.area === area) || (q && q.ask === "code" && q.area === area) || (round && round.pending && !q && round.pending.area === area)) continue;
        const lit = round ? area.codes.filter(c => round.lit.has(c)) : [];
        if (lit.length) label(area, lit, { pin: true });
        else if (picking && area.room * scale < 10) label(area, ["?"], { pin: true });
      }
    } else {
      const lit = round && settings.mode === "fill" ? [...setAreas].filter(a => a.codes.some(c => round.lit.has(c))) : [];
      for (const area of lit) label(area, area.codes.filter(c => round.lit.has(c)), {});
      const flagged = answer ? answer.area : round && round.pending && !q ? round.pending.area : null;
      const busy = new Set(lit.filter(a => a.room * scale >= 10).map(a => a.state));
      if (settings.names || picking) for (const s of shownStates) {
        if (busy.has(s) || (flagged && flagged.state === s)) continue;
        const l = stateLabel(s);
        if (!settings.names) { if (l.room * scale < 10) out.push({ ...l, short: "?", name: "?", pin: true }); }
        else out.push({ ...l, pin: picking });
      }
    }
    return out;
  }
  const stateLabel = s => ({ id: s, area: AREAS.find(a => a.state === s).id, at: STATES[s].at, room: STATES[s].room, name: STATES[s].name, short: s });

  // What to fit on the screen: the states in the set, or the whole country when they're spread out.
  function boxOf(states) {
    const boxes = states.map(s => STATES[s].box);
    const [l, t, r, b] = [Math.max(0, Math.min(...boxes.map(b => b[0]))), Math.min(...boxes.map(b => b[1])), Math.max(...boxes.map(b => b[2])), Math.max(...boxes.map(b => b[3]))];
    const more = Math.max(0, (states.join() === "DC" ? 13 : 44) - (r - l)) / 2;   // small states keep some of their neighbors in view
    return [l - more, t, r + more, b];
  }
  const setBox = () => boxOf([...new Set([...setAreas].map(a => a.state))]);
  const showAll = options => AreaMap.show(setBox(), options);

  // A place with some of what's around it: its state, or closer when it's tiny.
  function boxAround(area) {
    const state = boxOf([area.state]), [l, t, r, b] = area.box, big = Math.max(state[2] - state[0], state[3] - state[1]);
    const reach = Math.max(r - l, b - t, 3) * 1.7;
    if (reach * 2 >= big) return state;
    const x = (l + r) / 2, y = (t + b) / 2;
    return [x - reach, y - reach, x + reach, y + reach];
  }
  const readable = area => area.room * AreaMap.scaleFor(setBox()) >= 9;

  // ---------- Explore: the code being looked at ----------

  let at = { code: settings.at, area: byCode[settings.at].areas[0] };
  let found = [];     // places that match the search

  function select(code, area = byCode[code].areas[0]) {
    at = { code, area };
    settings.at = code;
    saveSettings(); drawExplore(); paint();
  }

  function story(code, area) {
    const [first, ...added] = area.codes, one = ITEMS.filter(i => i.state === area.state).length === 1;
    const parts = [];
    if (code === first) {
      parts.push(`${code} started in ${SINCE[code]}${one ? `, and it’s the only code ${area.state === "DC" ? "here" : `in ${STATES[area.state].name}`}` : ""}.`);
      if (added.length) parts.push(`${listed(added)} ${added.length > 1 ? "were" : "was"} added later, to make room for more numbers.`);
    } else parts.push(`${code} was added in ${SINCE[code]}, to make room for more numbers. It shares the area with ${listed(area.codes.filter(c => c !== code))}.`);
    if (byCode[code].areas.length > 1) {
      const others = byCode[code].areas.filter(a => a !== area);
      parts.push(`It also covers ${listed(others.map(a => lower(a.cities[0])))}.`);
    }
    if (TIPS[code]) parts.push(TIPS[code]);
    return parts.join(" ");
  }

  function drawExplore() {
    const { code, area } = at, state = STATES[area.state].name;
    show({
      number: code, title: cityOf(area),
      sub: area.cities.length > 1 ? `Also ${listed(area.cities.slice(1, 5))}` : "",
      note: story(code, area),
      meta: area.codes.length > 1 ? `<div class="chips" role="group" aria-label="Codes in this area">${area.codes.map(c => `<button data-code="${c}" aria-pressed="${c === code}">${c}</button>`).join("")}</div>` : "",
      actions: `<button class="btn quiet" data-step="-1">Previous</button><button class="btn quiet" data-step="1">Next</button><button class="btn" data-study="${area.state}">Learn ${area.state === "DC" ? "DC" : state}</button>`
    });
  }

  function step(by) {
    const items = inSet(), now = items.findIndex(i => i.code === at.code);
    const next = items[now < 0 ? 0 : (now + by + items.length) % items.length];
    query = ""; found = [];
    if ($("search")) $("search").value = "";
    select(next.code);
    if (!single) AreaMap.show(boxOf([next.state]));
    say(`${next.code}, ${cityOf(at.area)}`);
    $("actions").querySelector(`[data-step="${by}"]`).focus({ preventScroll: true });
  }

  function search(text) {
    query = text;
    const q = query.trim().toLowerCase();
    const hit = a => a.codes.some(c => c.startsWith(q)) || STATES[a.state].name.toLowerCase().startsWith(q) || (q.length === 2 && a.state.toLowerCase() === q) || a.cities.some(c => c.toLowerCase().startsWith(q));
    found = q ? AREAS.filter(hit) : [];
    $("nohit").textContent = q && !found.length ? "Nothing matches that. Try a code, a state or a bigger city nearby." : "";
    if (found.length) {
      const code = byCode[q] ? q : null, area = found.find(a => a.codes[0] === code) || found.find(a => a.cities.some(c => c.toLowerCase() === q)) || found[0];
      at = { code: code && area.codes.includes(code) ? code : area.codes[0], area };
      settings.at = at.code;
      saveSettings(); drawExplore();
      const states = [...new Set(found.map(a => a.state))];
      AreaMap.show(boxOf(states));
      // The city typed might not be the area's biggest, so say which one matched.
      const city = area.cities.find(c => c.toLowerCase().startsWith(q));
      if (city && city !== area.cities[0]) $("nohit").textContent = `${city} is in the ${at.code} area.`;
    } else if (!q) showAll();
    paint();
  }

  // ---------- left: sets, with how much of each you know ----------

  function drawSets() {
    $("tally").innerHTML = "The bar fills as you learn. Right twice in a row counts.";
    $("lists").innerHTML = Object.entries(LISTS).map(([id, l]) =>
      `<button data-list="${id}" aria-pressed="${id === list}">${l.name}</button>`).join("");
    const { scrollTop, scrollLeft } = $("sets");
    $("sets").innerHTML = LISTS[list].ids.filter(id => id !== "misses" || misses.length).map(id => {
      const { name, detail = "" } = SETS[id], items = itemsOf(id), kinds = asksFor(id), one = oneState(items);
      const levels = items.map(i => level(i, kinds, one)), total = levels.length;
      const known = levels.filter(l => l === "known").length, started = levels.filter(l => l !== "new").length;
      return `<button class="set${known === total ? " done" : ""}" data-set="${id}" aria-pressed="${id === settings.set}">
        <span>${name} <small>${detail}</small></span><span class="count">${known ? `${known} of ` : ""}${total}<span class="offscreen">${known ? " known" : " codes"}</span></span>
        ${started ? `<i style="--known:${100 * known / total}%;--started:${100 * started / total}%"></i>` : ""}</button>`;
    }).join("");
    Object.assign($("sets"), { scrollTop, scrollLeft });
  }

  // ---------- right: readout and options ----------

  const segment = (name, options, label) => `<div class="seg${name === "asks" ? " many" : name === "mode" ? " grid" : ""}" role="group" aria-label="${label}">${
    Object.entries(options).map(([id, text]) =>
      `<button data-key="${name}" data-value="${id}" aria-pressed="${name === "asks" ? asks.includes(id) : String(settings[name]) === id}">${text}</button>`).join("")}</div>`;
  const group = (label, content) => `<div class="group"><span class="label">${label}</span>${content}</div>`;
  const option = (name, options, label) => group(label, segment(name, options, label));

  function drawModes() {
    $("modes").innerHTML = option("mode", Object.fromEntries(Object.entries(MODES).map(([id, m]) => [id, m.name])), "Mode");
  }

  function drawSetup() {
    const { mode } = settings, quiz = mode !== "explore" && mode !== "fill";
    const parts = [];
    if (mode === "explore") {
      parts.push(group("Find", `<input type="search" id="search" aria-label="Find a code, city or state" placeholder="Code, city or state" autocomplete="off" value="${escape(query)}"><p class="hint" id="nohit" role="status"></p>`));
      parts.push(option("color", COLORINGS, "Color by"));
      parts.push(`<p class="hint">Scroll or pinch to zoom, and drag to move. The borders are close, not exact.</p>`);
    }
    if (quiz) {
      const kinds = kindsFor(settings.set);
      parts.push(group("Ask me for (pick any)", segment("asks", Object.fromEntries(kinds.map(a => [a, ASKS[a]])), "Ask me for, pick any") + `<p class="hint" id="lastask" role="status"></p>`));
      if (asks.some(a => a === "state" || a === "code")) parts.push(option("answer", { pick: "Picking", type: "Typing" }, "Answer by"));
    }
    if (mode === "test") parts.push(option("count", { 10: "10", 25: "25", all: "All" }, "Questions"));
    if (mode !== "explore" && !single) parts.push(`<div class="inline">${option("names", { true: "On", false: "Off" }, "State names")}</div>`);
    $("setup").innerHTML = parts.join("");
    $("restart").hidden = mode === "explore";
  }

  const LIVES = 3;
  function drawStats() {
    $("stats").hidden = settings.mode === "explore";
    const r = round || { right: 0, done: 0, streak: 0, missed: [] };
    const time = `<span id="time">${clock(round ? shownTime() : settings.mode === "sprint" ? 60000 : 0)}</span>`;
    const left = LIVES - (r.done - r.right);
    const cells = settings.mode === "fill"
      ? { Found: `<span id="found">${r.right}</span>`, Time: time, Left: (r.of || inSet().length) - r.right }
      : settings.mode === "survival"
        ? { Right: r.right, Lives: `<span class="lives" role="img" aria-label="${left} left">${"<i></i>".repeat(left)}${"<i class=\"gone\"></i>".repeat(LIVES - left)}</span>`, Streak: r.streak }
        : { Accuracy: r.done ? Math.round(100 * r.right / r.done) + "%" : "–", [r.pausedAt ? "Paused" : "Time"]: time, Streak: r.streak };
    $("stats").innerHTML = Object.entries(cells).map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join("");
  }

  function drawLegend() {
    const names = settings.mode === "explore" && LEGENDS[settings.color], colors = names && palette();
    $("legend").hidden = !names;
    if (names) $("legend").innerHTML = Object.entries(names).map(([id, name]) =>
      `<button data-group="${id}" aria-pressed="${onlyGroup === id}" style="--c:${colors[id]}"><i></i>${name}</button>`).join("");
  }

  // ---------- middle: the card with the question ----------

  // `reading` puts the note above the buttons, for anything that isn't a question.
  function show({ number, label = "", title, sub = "", meta = "", note = "", actions, reading = true }) {
    $("prompt").classList.toggle("reading", reading);
    $("said").classList.remove("wrong");
    $("said").innerHTML = `${number ? `<p class="number">${number}</p>` : ""}
      <div>${label ? `<p class="label">${label}</p>` : ""}<h2${number && title.length > 30 ? ` class="long"` : ""}>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}</div>`;
    $("meta").innerHTML = meta;
    $("note").innerHTML = note;
    $("actions").innerHTML = actions;
  }
  const readout = (label, value) => `<div class="readout"><p class="label">${label}</p><p class="num">${value}</p></div>`;

  const bestKey = () => [settings.mode, settings.set,
    ...(settings.mode === "fill" ? [] : [[...asks].sort().join("+"), settings.answer]),
    ...(settings.mode === "test" ? [settings.count] : [])].join("|");

  function bestScore() {
    const b = bests[bestKey()];
    if (settings.mode === "learn" || !b) return "";
    const plain = settings.mode === "sprint" || settings.mode === "survival";
    return readout("Best", plain ? b.score : `${b.score}/${b.of}`) + (plain ? "" : readout("In", clock(b.ms)));
  }

  // "Texas, 27 codes"; the set of all of them already has its number in its name.
  function setName() {
    const { name } = SETS[settings.set], n = inSet().length;
    return name.endsWith(String(n)) ? `${name} codes` : `${name}, ${n} code${n === 1 ? "" : "s"}`;
  }

  function drawIntro() {
    show({
      label: setName(), title: MODES[settings.mode].name, meta: bestScore(),
      note: MODES[settings.mode].intro,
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
    setItems = itemsOf(settings.set);
    setAreas = new Set(setItems.map(i => i.areas[0]));
    single = oneState(setItems);
    asks = asksFor(settings.set);
    const exploring = settings.mode === "explore";
    document.querySelector(".page").classList.toggle("quiz", !exploring);
    query = ""; found = [];
    drawModes(); drawSets(); drawSetup(); drawStats(); showSet();
    if (exploring) drawExplore(); else drawIntro();
    paint();
    showAll();
  }

  // Bring the chosen set into view in its list.
  function showSet() {
    const box = $("sets"), on = box.querySelector('[aria-pressed="true"]');
    if (!on) { box.scrollTop = box.scrollLeft = 0; return; }
    if (box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
    if (box.scrollHeight > box.clientHeight && (on.offsetTop < box.scrollTop || on.offsetTop + on.offsetHeight > box.scrollTop + box.clientHeight)) box.scrollTop = on.offsetTop - box.clientHeight / 2;
  }

  let answerLeave = null;   // set while "End this round?" is on screen

  // Checks before a click ends a round that's under way. Learn has no score to lose.
  function leaveRound(then) {
    const { mode } = settings, played = round && !round.over && mode !== "learn" && (mode === "fill" ? round.right : round.done);
    if (!played) return then();
    const box = $("leave"), wasPaused = round.pausedAt;
    pause(); clearTimeout(round.next);
    $("leave-text").textContent = `${mode === "fill" ? `You’ve found ${played} of ${round.of}.` : mode === "test" ? `You’ve answered ${played} of ${round.of}.` : `You have ${round.right} right so far.`} This round’s score won’t be saved. What you’ve learned will be.`;
    answerLeave = end => {
      answerLeave = null;
      if (box.open) box.close();
      if (end) return then();
      if (!wasPaused) resume();
      if (round.answered && round.quick) ask();   // it was about to move on by itself
    };
    box.showModal();
  }

  // The clock stops while you read about a miss.
  function pause() { if (!round.pausedAt) round.pausedAt = Date.now(); }
  function resume() {
    if (!round.pausedAt) return;
    round.idle += Date.now() - round.pausedAt;
    round.pausedAt = null;
    drawStats();
  }

  function start() {
    stop();
    const { mode } = settings;
    round = { idle: 0, pausedAt: null, look: null, lit: new Set(), areaMarks: {}, stateMarks: {}, right: 0, done: 0, streak: 0, missed: [], recent: [], retry: [], met: new Set(), q: null, over: false, startedAt: Date.now() };
    if (mode === "test" || mode === "survival") {
      const pool = shuffle(inSet());
      round.queue = (mode === "survival" || settings.count === "all" ? pool : pool.slice(0, +settings.count)).map(i => question(i, pickAsk(i)));
      round.of = round.queue.length;
    }
    round.ticker = setInterval(tick, 200);
    if (mode === "fill") { round.of = inSet().length; drawFill(); paint(); showAll(); }
    else ask();
    drawStats();
  }

  // Asks whichever kind of question you're weakest on for this code, so a good round always counts.
  const pickAsk = i => shuffle(asks).sort((a, b) => (recall(i, a)?.box ?? 0) - (recall(i, b)?.box ?? 0))[0];
  const question = (i, ask) => ({ i, ask, area: i.areas[0] });
  const elapsed = () => (round.pausedAt || Date.now()) - round.startedAt - round.idle;

  // Sprint counts down; everything else counts up. It stops when the round does.
  const shownTime = () => settings.mode === "sprint" ? Math.max(0, 60999 - (round.ms ?? elapsed())) : round.ms ?? elapsed();

  function tick() {
    if (settings.mode === "sprint" && elapsed() >= 60000) return finish();
    if ($("time")) $("time").textContent = clock(shownTime());
  }

  // How far along the round is, shown at the right of the question.
  function progress() {
    if (settings.mode === "learn") return readout("Known", `<b>${inSet().filter(i => level(i) === "known").length}</b>/${inSet().length}`);
    if (settings.mode === "sprint") return readout("Score", `<b>${round.right}</b>`);
    return readout(settings.mode === "survival" ? "Code" : "Question", `<b>${Math.min(round.done + (round.answered ? 0 : 1), round.of)}</b>/${round.of}`)
      + (settings.mode === "test" && round.done && round.done < round.of ? `<button class="btn quiet" data-finish>Finish</button>` : "");
  }

  // Learn: misses first, then anything due, then what's still being learned, then new codes.
  function nextToLearn() {
    const now = Date.now(), pairs = inSet().flatMap(i => asks.map(ask => question(i, ask)));
    const fresh = p => !round.recent.slice(-Math.min(2, inSet().length - 1) || Infinity).includes(p.i.code);
    const m = p => recall(p.i, p.ask);

    const again = round.retry.findIndex(p => p.after <= round.done && asks.includes(p.ask));
    if (again >= 0) return round.retry.splice(again, 1)[0];

    const open = pairs.filter(fresh);
    const due = open.filter(p => m(p) && m(p).box >= 2 && m(p).due <= now);
    if (due.length) return due[Math.floor(Math.random() * due.length)];

    const learning = open.filter(p => m(p) && m(p).box < 2).sort((a, b) => m(a).seen - m(b).seen);
    const unseen = open.filter(p => !m(p));
    if (learning.length && (learning.length >= 5 || !unseen.length || Math.random() < 0.5)) return learning[0];
    if (unseen.length) return unseen[0];
    if (round.extra) return open.sort((a, b) => m(a).box - m(b).box || Math.random() - 0.5)[0] || pairs[0];
    // Only the code just asked is left to practice.
    return pairs.find(p => !m(p) || m(p).box < 2 || m(p).due <= now) || null;
  }

  function ask() {
    clearTimeout(round.next);
    resume();
    let q;
    if (settings.mode === "learn") {
      q = nextToLearn();
      if (!q) return caughtUp();
      if (!asks.some(a => recall(q.i, a)) && !round.met.has(q.i.code)) { round.met.add(q.i.code); return introduce(q); }
    } else if (settings.mode === "sprint") {
      const items = inSet(), open = items.filter(i => !round.recent.slice(-Math.min(20, items.length - 1) || Infinity).includes(i.code));
      const i = shuffle(open.length ? open : items)[0];
      q = question(i, pickAsk(i));
    } else {
      q = round.queue[round.done];
      if (!q) return finish();
    }
    pose(q);
  }

  function introduce(q) {
    const { i, area } = q;
    round.q = null;
    round.pending = q;
    round.areaMarks = { [area.id]: "selected" }; round.stateMarks = {};
    show({
      number: i.code, label: "New code", title: cityOf(area), sub: area.cities.length > 1 ? `Also ${listed(area.cities.slice(1, 4))}` : "",
      meta: progress(), note: story(i.code, area),
      actions: `<button class="btn" data-ready>Ask me</button>`
    });
    paint();
    AreaMap.show(boxAround(area));
    $("actions").querySelector("[data-ready]").focus({ preventScroll: true });
    say(`New code: ${i.code}, ${cityOf(area)}`);
  }

  // A code in a phone number, the way you'd meet it. Numbers with 555-01 in them are never real.
  const phone = code => `<span class="phone">(<b>${code}</b>) 555-01${String(code * 7 % 100).padStart(2, "0")}</span>`;

  function pose(q) {
    const { i, ask: kind, area } = q;
    round.q = q; round.pending = null;
    round.answered = false;
    round.recent.push(i.code);
    round.lit.delete(i.code);   // so the map never gives the answer away
    round.areaMarks = kind === "code" ? { [area.id]: "asked" } : {}; round.stateMarks = {};

    const typing = settings.answer === "type" && (kind === "state" || kind === "code");
    const skip = `<button type="button" class="btn quiet skip" data-skip>Not sure</button>`;
    let actions;
    if (kind === "map") actions = skip;
    else if (typing) actions = `<form class="type" data-type><input type="text" aria-label="Your answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${kind === "code" ? `inputmode="numeric" maxlength="3" data-digits` : ""} placeholder="${kind === "code" ? "Type its area code" : "Type the state"}"><button class="btn">Check</button>${skip}</form>`;
    else actions = choicesFor(q).map((o, n) => `<button class="choice" data-choice="${o.id}"><kbd>${n + 1}</kbd><span>${o.text}</span></button>`).join("") + skip;

    const label = {
      state: "Which state is calling?", city: "Where is this call from?", code: "What’s the area code?",
      map: single ? "Pick where this call is from" : "Pick the state this call is from"
    }[kind];
    show({
      label, title: kind === "code" ? cityOf(area) : phone(i.code), meta: progress(), actions, reading: false,
      note: kind === "code" && area.codes.length > 1 ? (typing ? `It has ${area.codes.length} codes. Any of them counts.` : `It has ${area.codes.length} codes. One of them is here.`) : ""
    });
    paint();
    if (kind === "code" && !readable(area)) AreaMap.show(boxAround(area)); else showAll();
    // The button just pressed is gone, so keep keyboard users at the question instead of the top of the page.
    const input = $("actions").querySelector("input");
    if (input) input.focus({ preventScroll: true });
    else if (document.activeElement === document.body) $("prompt").focus({ preventScroll: true });
    say(kind === "code" ? `What is the area code for ${cityOf(area)}?` : `${label} ${i.code}`);
  }

  // Three wrong answers that are easy to mix up: close by, or with similar digits.
  function choicesFor({ i, ask: kind, area }) {
    const near = s => s === i.state ? 2.5 : STATES[i.state].near.includes(s) ? 1.6 : Object.values(REGIONS).some(([, l]) => l.includes(s) && l.includes(i.state)) ? 0.8 : 0;
    const wild = () => Math.random() * 2.4;
    const three = scored => scored.sort((a, b) => b[0] - a[0]).slice(0, 3).map(p => p[1]);
    if (kind === "state") {
      const wrong = three(Object.keys(STATES).filter(s => s !== i.state).map(s => [near(s) + (inSet().some(o => o.state === s) ? 0.6 : 0) + wild(), s]));
      return shuffle([i.state, ...wrong]).map(s => ({ id: s, text: STATES[s].name }));
    }
    if (kind === "city") {
      const wrong = three(AREAS.filter(a => !a.codes.includes(i.code)).map(a => [near(a.state) + wild(), a]));
      return shuffle([area, ...wrong]).map(a => ({ id: a.id, text: cityOf(a, true) }));
    }
    const alike = c => [0, 1, 2].filter(d => c[d] === i.code[d]).length * 0.5;
    const pool = ITEMS.filter(o => !area.codes.includes(o.code)).map(o => [near(o.state) + alike(o.code) + wild(), o.code]);
    return shuffle([i.code, ...three(pool)]).map(c => ({ id: c, text: c }));
  }

  // ---------- typed answers ----------

  const tidy = s => s.toLowerCase().replace(/[^a-z0-9]/g, "");

  // Is `a` one typo away from `b`? (one letter added, dropped, changed or swapped with its neighbor)
  function nearly(a, b) {
    if (b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1)
      || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  function readState(text) {
    const t = tidy(text).replace(/^washingtondc$/, "dc"), ids = Object.keys(STATES);
    return ids.find(s => s.toLowerCase() === t || tidy(STATES[s].name) === t) || ids.find(s => nearly(t, tidy(STATES[s].name))) || null;
  }

  function checkTyped(text) {
    const { i, ask: kind, area } = round.q;
    if (kind === "state") { const s = readState(text); return settle(s === i.state, s, text); }
    const code = text.replace(/\D/g, "");
    if (code.length !== 3) { $("note").textContent = "An area code is three digits."; return; }
    settle(area.codes.includes(code), byCode[code] ? code : null, text);
  }

  function settle(ok, given, text) {
    if (!round || !round.q || round.answered) return;
    const { i, ask: kind, area } = round.q, { mode } = settings;
    round.answered = true;
    round.done++;
    remember(i, kind, ok);
    round.lit.add(i.code);
    round.shown = { area, code: i.code, ok };
    round.areaMarks = { [area.id]: "good" }; round.stateMarks = {};
    if (ok) { round.right++; round.streak++; }
    else {
      round.streak = 0;
      if (!round.missed.includes(i.code)) round.missed.push(i.code);
      if (given && kind === "state" || given && kind === "map" && !single) round.stateMarks[given] = "no";
      else if (given && kind === "map") round.areaMarks[given] = "bad";
      if (mode === "learn") round.retry.push({ ...round.q, after: round.done + 2 });
    }
    round.quick = mode === "sprint" || ok;
    if (!round.quick) pause();
    beep(ok);
    drawStats(); drawSets(); paint();
    if (!ok && mode !== "sprint") AreaMap.show(boxAround(area));

    const actions = $("actions");
    actions.querySelectorAll("button, input").forEach(b => { b.disabled = true; });
    const right = kind === "state" ? i.state : kind === "city" ? area.id : i.code;
    actions.querySelectorAll("[data-choice]").forEach(b => {
      if (b.dataset.choice === right) b.classList.add("good");
      else if (b.dataset.choice === given) b.classList.add("bad");
    });

    // The question turns into the answer.
    const kept = actions.innerHTML, typed = text, where = cityOf(area);
    let note = "";
    if (!ok) {
      // What the wrong pick really is, then something to remember the right one by.
      const theirs = given && (kind === "code" ? byCode[given].areas[0] : kind === "state" || !single && kind === "map" ? null : AreaMap.area(given));
      note = [
        theirs && (kind === "code" ? `${given} is ${lower(cityOf(theirs))}.` : `${cityOf(theirs)} is ${theirs.codes[0]}.`),
        TIPS[i.code] || (area.cities.length > 1 ? `${i.code} also covers ${listed(area.cities.slice(1, 4))}.` : story(i.code, area))
      ].filter(Boolean).join(" ");
    } else if (kind === "code" && typed && !typed.includes(i.code)) note = `${i.code} covers it too.`;
    show({ number: i.code, label: ok ? "Right" : "Not quite", title: where, meta: progress(), note, actions: kept, reading: false });
    $("said").classList.toggle("wrong", !ok);
    if (typed) actions.querySelector("input").value = typed;
    say(`${ok ? "Right" : "Not quite"}. ${i.code} is ${where}.`);

    const over = mode === "survival" && round.done - round.right >= LIVES;
    if (round.quick) round.next = setTimeout(ask, ok ? (mode === "learn" ? 900 : 600) : 1300);
    else {
      actions.querySelectorAll("[data-skip], [data-type] button").forEach(b => { b.remove(); });
      actions.insertAdjacentHTML("beforeend", `<button class="btn next" ${over ? "data-over" : "data-next"}>${over ? "See how you did" : "Next"}</button>`);
      actions.querySelector(".next").focus({ preventScroll: true });
    }
  }

  function caughtUp() {
    round.q = null; round.pending = null;
    round.areaMarks = {}; round.stateMarks = {};
    const waits = inSet().flatMap(i => asks.map(a => recall(i, a).due)), hours = Math.max(1, Math.round((Math.min(...waits) - Date.now()) / 36e5));
    show({
      label: SETS[settings.set].name, title: "You’re caught up", meta: progress(),
      note: `The next review is in ${hours < 36 ? `${hours} hour${hours === 1 ? "" : "s"}` : `${Math.round(hours / 24)} days`}. Waiting is what makes it stick.`,
      actions: `<button class="btn" data-extra>Keep practicing</button>`
    });
    paint(); showAll();
  }

  // `early` is a test stopped partway: it's scored on what was answered and can't set a best.
  function finish(early = false) {
    clearInterval(round.ticker); clearTimeout(round.next);
    const { mode } = settings, plain = mode === "sprint" || mode === "survival", ms = mode === "sprint" ? 60000 : elapsed();
    const result = { score: round.right, of: plain || early ? round.done : round.of, ms };
    const old = bests[bestKey()];
    const record = !early && result.score > 0 && (!old || result.score > old.score || (!plain && result.score === old.score && ms < old.ms));
    if (record) { bests[bestKey()] = result; WB.set("areacodes.bests", bests); }

    round.over = true; round.q = null; round.ms = ms; round.pausedAt = null;
    if (mode === "fill") round.missed = inSet().filter(i => !round.lit.has(i.code)).map(i => i.code);
    round.stateMarks = {};
    round.areaMarks = Object.fromEntries(round.missed.map(c => [byCode[c].areas[0].id, "bad"]));
    if (round.missed.length) { misses = round.missed; WB.set("areacodes.misses", misses); }
    drawSets(); drawStats();

    const more = round.missed.length - 8, names = listed(more > 1 ? [...round.missed.slice(0, 8), `${more} more`] : round.missed);
    const cleared = mode === "survival" && round.done === round.of;
    show({
      number: plain || !result.of ? undefined : Math.round(100 * result.score / result.of) + "%",
      label: record && old ? "New best score" : early ? "Test ended early" : `${MODES[mode].name} finished`,
      title: plain ? `${result.score} right` : `${result.score}/${result.of}`,
      sub: cleared ? "That’s every code in the set" : mode === "survival" ? `The set has ${round.of}` : mode === "sprint" ? `Out of ${result.of} answered` : early ? `${result.of} of ${round.of} answered` : SETS[settings.set].name,
      meta: bestScore(),
      note: `${names ? `You missed ${names}.` : result.of ? "Nothing missed." : ""} Pick any place on the map to read about it.`,
      actions: `${round.missed.length ? `<button class="btn quiet" data-practice>Learn the misses</button>` : ""}<button class="btn" data-start>Go again</button>`
    });
    paint(); showAll();
    if (document.activeElement === document.body) $("prompt").focus({ preventScroll: true });
    say(`Finished. ${result.score} right.${names ? ` You missed ${names}.` : ""}`);
  }

  // After a round, picking a place shows what it is under the score.
  function lookUp(area) {
    const code = round.missed.find(c => area.codes.includes(c)) || area.codes[0];
    round.look = code;
    $("note").innerHTML = `<b>${area.codes.join(", ")}: ${cityOf(area)}.</b> ${story(code, area)}`;
    AreaMap.label();
    say(`${area.codes.join(", ")}, ${cityOf(area)}`);
  }

  // ---------- fill ----------

  function drawFill() {
    show({
      label: setName(), title: "Type an area code", reading: false,
      actions: `<div class="type"><input type="text" id="fill" data-digits aria-label="Type an area code" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="It lights up when it’s right"><button class="btn quiet" data-giveup>Finish</button></div>`
    });
    $("fill").focus({ preventScroll: true });
  }

  function tryFill(input) {
    const code = input.value.replace(/\D/g, "");
    if (code !== input.value) input.value = code;
    if (code.length < 3) return;
    const i = byCode[code], note = text => { $("note").textContent = text; };
    if (!i) note(`${code} isn’t a US area code.`);
    else if (!inSet().includes(i)) note(`${code} is ${lower(cityOf(i.areas[0]))}, which isn’t in this set.`);
    else if (round.lit.has(code)) note(`You already have ${code}.`);
    else {
      round.lit.add(code); round.right++;
      note(`${code} is ${lower(cityOf(i.areas[0]))}.`);
      say(`${code} found`);
      round.areaMarks = { [i.areas[0].id]: "fresh" };
      beep(true); drawStats(); paint();
      if (round.right === round.of) return finish();
    }
    input.value = "";
  }

  // ---------- sound ----------

  let audio;
  function tones(list, type, loud) {
    if (!WB.look.soundOn()) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      for (const [hz, after, long] of list) {
        const tone = audio.createOscillator(), volume = audio.createGain(), t = audio.currentTime + after;
        tone.type = type;
        tone.frequency.value = hz;
        volume.gain.setValueAtTime(0.0001, t);
        volume.gain.exponentialRampToValueAtTime(loud, t + 0.01);
        volume.gain.exponentialRampToValueAtTime(0.0001, t + long);
        tone.connect(volume).connect(audio.destination);
        tone.start(t); tone.stop(t + long + 0.02);
      }
    } catch (e) { /* no sound available */ }
  }
  const beep = ok => ok ? tones([[660, 0, 0.16], [990, 0.08, 0.16]], "sine", 0.09) : tones([[220, 0, 0.16], [165, 0.08, 0.16]], "triangle", 0.09);
  // The two notes a phone plays for each key.
  function dial(digit) {
    const at = digit === 0 ? [3, 1] : [Math.floor((digit - 1) / 3), (digit - 1) % 3];
    tones([[[697, 770, 852, 941][at[0]], 0, 0.12], [[1209, 1336, 1477][at[1]], 0, 0.12]], "sine", 0.035);
  }

  // ---------- events ----------

  AreaMap.start({
    labels,
    fit: () => showAll(),
    tip: area => settings.mode === "explore" || (round && round.over) ? `<b>${area.codes.join(" ")}</b> ${cityOf(area)}` : "",
    pick(area) {
      if (settings.mode === "explore") {
        select(area.codes.includes(at.code) ? at.code : area.codes[0], area);
        const state = boxOf([area.state]);
        if (AreaMap.scale() < AreaMap.scaleFor(state) * 0.7) AreaMap.show(state);
        say(`${at.code}, ${cityOf(area)}`);
      } else if (round && round.over) lookUp(area);
      else if (round && round.q && round.q.ask === "map" && !round.answered) {
        if (single) settle(area.codes.includes(round.q.i.code), area.id);
        else settle(area.state === round.q.i.state, area.state);
      }
    }
  });

  function chooseSet(id) {
    settings.set = id;
    setItems = itemsOf(id);
    if (!setItems.some(i => i.code === at.code)) { at = { code: setItems[0].code, area: setItems[0].areas[0] }; settings.at = at.code; }
    onlyGroup = null;
    saveSettings();
  }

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
      chooseSet(id); reset();
      $("sets").querySelector(`[data-set="${id}"]`).focus({ preventScroll: true });
    });
  });

  $("controls").addEventListener("click", ev => {
    const b = ev.target.closest("[data-key]");
    if (ev.target.closest("#restart")) return start();
    if (!b) return;
    const { key: name, value } = b.dataset;
    const next = asks.includes(value) ? asks.filter(a => a !== value) : [...asks, value];
    if (name === "asks" && !next.length) { $("lastask").textContent = "At least one has to stay on."; return; }
    if (name !== "asks" && String(settings[name]) === value && round && !round.over) return;
    const light = name === "names" || name === "color";   // only changes how the map looks, so the round carries on
    const change = () => {
      settings[name] = name === "asks" ? Object.keys(ASKS).filter(a => next.includes(a)) : name === "names" ? value === "true" : value;
      saveSettings();
      if (light) { onlyGroup = null; drawSetup(); paint(); }
      else { onlyGroup = null; reset(); }
      const again = $("controls").querySelector(`[data-key="${name}"][data-value="${value}"]`);
      if (again) again.focus();
    };
    if (light) change(); else leaveRound(change);
  });
  $("controls").addEventListener("input", ev => { if (ev.target.id === "search") search(ev.target.value); });

  $("legend").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    onlyGroup = onlyGroup === b.dataset.group ? null : b.dataset.group;
    paint();
    $("legend").querySelector(`[data-group="${b.dataset.group}"]`).focus();
  });

  $("prompt").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if ("finish" in d) finish(true);
    if ("start" in d) start();
    if ("ready" in d) pose(round.pending);
    if ("next" in d) ask();
    if ("over" in d) finish();
    if ("skip" in d) settle(false);
    if ("extra" in d) { round.extra = true; ask(); }
    if ("giveup" in d) finish();
    if ("practice" in d) { settings.mode = "learn"; list = "more"; chooseSet("misses"); reset(); start(); }
    if (d.code) { select(d.code, at.area); $("meta").querySelector(`[data-code="${d.code}"]`).focus(); }
    if (d.study) { settings.mode = "learn"; list = "states"; chooseSet(d.study); reset(); start(); }
    if (d.step) step(+d.step);
    if (d.choice) {
      const { i, ask: kind, area } = round.q;
      settle(d.choice === (kind === "state" ? i.state : kind === "city" ? area.id : i.code), d.choice);
    }
  });
  $("leave").addEventListener("click", ev => { if (ev.target.value && answerLeave) answerLeave(ev.target.value === "end"); });
  // Escape keeps playing. A late "close" from an earlier question mustn't answer a new one.
  $("leave").addEventListener("cancel", ev => { ev.preventDefault(); if (answerLeave) answerLeave(false); });
  $("leave").addEventListener("close", () => { if (answerLeave && !$("leave").open) answerLeave(false); });
  $("actions").addEventListener("submit", ev => {
    ev.preventDefault();
    const text = ev.target.querySelector("input").value;
    if (text.trim()) checkTyped(text);
  });
  $("actions").addEventListener("input", ev => {
    if ("digits" in ev.target.dataset && /^\d$/.test(ev.data || "")) dial(+ev.data);
    if (ev.target.id === "fill") tryFill(ev.target);
  });

  document.addEventListener("keydown", ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || $("leave").open || ev.target.matches("input, select")) return;
    const choice = $("actions").querySelectorAll("[data-choice]:not(:disabled)")[+ev.key - 1];
    if (choice) choice.click();
  });

  document.addEventListener("lookchange", () => paint());

  reset();
  if (document.fonts) document.fonts.ready.then(showSet);   // the list is a different width once the font is in
})();
