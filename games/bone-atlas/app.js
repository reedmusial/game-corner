(() => {
  const $ = id => document.getElementById(id);
  const MIN = 6e4, DAY = 864e5;
  const { kinds: KINDS } = BONES;

  const MODES = {
    explore: { name: "Explore" },
    learn: { name: "Learn", intro: "Go through the bones one by one. The ones you miss come back a few questions later." },
    test: { name: "Test", intro: "One try at each bone, against the clock. The skeleton shows how you did at the end." }
  };
  const ASKS = { find: "Find it", name: "Name it" };
  const SIDES = { both: "Both", left: "Left", right: "Right" };
  const EXTRAS = {
    tooth: "That’s a tooth. Teeth aren’t counted as bones.",
    disc: "That’s a disc, a cushion between two vertebrae. It isn’t a bone.",
    cartilage: "That’s cartilage, which joins the ribs to the sternum. It isn’t a bone."
  };
  const HELP = `<span class="mouse">Drag to turn, scroll to zoom, right-drag to move.</span><span class="touch">Drag to turn, pinch to zoom.</span> The skeleton’s left is on your right.`;

  // ---------- the bones ----------

  const sideOf = id => ({ l: "left", r: "right" }[(id.match(/_([lr])$/) || [])[1]] || "");
  const ALL = BONES.list.map(([id, kind, name]) => ({ id, kind, name, part: KINDS[kind].part, side: sideOf(id) }));
  const byId = Object.fromEntries(ALL.map(b => [b.id, b]));

  // What can be asked: the 60 names, or every bone on its own. `ids` are the bones that count as the answer.
  const ITEMS = {
    kinds: Object.entries(KINDS).map(([key, k]) => ({ ...k, key, kind: key, ids: ALL.filter(b => b.kind === key).map(b => b.id) })),
    all: ALL.map(b => ({ ...KINDS[b.kind], key: b.id, kind: b.kind, name: b.name, also: [], ids: [b.id], side: b.side }))
  };

  // What to study: the whole body, each region, each part of a region, and the bones missed last time.
  const SETS = {}, PARTS = {};
  for (const s of BONES.sets) {
    SETS[s.id] = { ...s, parts: s.parts ? s.parts.map(p => p.id) : BONES.sets.flatMap(r => (r.parts || []).map(p => p.id)) };
    for (const p of s.parts || []) { SETS[p.id] = { ...p, parts: [p.id], inside: s.id }; PARTS[p.id] = { ...p, region: s }; }
  }
  SETS.misses = { name: "Last misses", tip: "The bones you missed in your last test.", get parts() { return [...new Set(items("misses").map(i => i.part))]; } };

  // Where the camera can zoom to.
  const AREAS = {
    head: { name: "Head", parts: SETS.head.parts },
    ears: { name: "Ears", parts: ["ear"] },
    spine: { name: "Spine", parts: ["spine"] },
    ribs: { name: "Rib cage", parts: ["ribcage"] },
    pelvis: { name: "Pelvis", parts: ["pelvis"] },
    arms: { name: "Arms", parts: SETS.arm.parts },
    hands: { name: "Hands", parts: SETS.hand.parts },
    legs: { name: "Legs", parts: SETS.leg.parts },
    feet: { name: "Feet", parts: SETS.foot.parts }
  };

  // ---------- what's saved ----------

  const asObject = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const START = { mode: "explore", set: "all", ask: "find", answer: "pick", bones: "kinds", side: "both", count: "all", hints: true, at: "femur_l" };
  const settings = Object.assign({}, START, asObject(WB.get("bones.settings", {})));
  let misses = [].concat(WB.get("bones.misses", [])).filter(key => byId[key] || KINDS[key]);
  const memory = asObject(WB.get("bones.memory", {}));   // "find:femur" → { box, due, seen, right }
  const bests = asObject(WB.get("bones.bests", {}));

  // Anything damaged or out of date goes back to where it started.
  const allowed = { mode: MODES, set: SETS, ask: ASKS, answer: { pick: 1, type: 1 }, bones: ITEMS, side: SIDES, count: { 10: 1, 25: 1, all: 1 }, at: byId };
  for (const key in allowed) if (!Object.hasOwn(allowed[key], settings[key])) settings[key] = START[key];
  settings.hints = settings.hints !== false;
  if (settings.set === "misses" && !items().length) settings.set = "all";

  // A link such as index.html#patella opens on that bone.
  const linked = ALL.find(b => `#${b.kind}` === location.hash || `#${b.id}` === location.hash);
  if (linked) Object.assign(settings, { mode: "explore", at: linked.id, set: "all" });

  let round = null;               // the round being played, or null
  let query = "";                 // Explore's search
  let area = "";                  // the zoomed-in area, or "" for the whole set
  let xray = false, peel = false;
  let see = [];                   // the bones nothing should stand in front of
  let clicked = false;            // whether Explore's bone was picked out on its own, or reached with the buttons
  let ready = false, failed = "";
  const hidden = new Set();       // bones peeled away

  const saveSettings = () => WB.set("bones.settings", settings);
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const escape = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const capital = s => s[0].toUpperCase() + s.slice(1);
  const clock = ms => `${Math.floor(ms / MIN)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
  const say = text => { $("say").textContent = text; };
  const small = () => matchMedia("(max-width: 1100px)").matches;

  // Everything in a set. With one side chosen, "All 206" leaves out the other side's bones.
  function items(set = settings.set) {
    const has = set === "misses"
      ? i => misses.includes(i.key) || misses.includes(i.kind) || i.ids.some(id => misses.includes(id))
      : i => SETS[set].parts.includes(i.part);
    return ITEMS[settings.bones].filter(i => has(i) && (settings.side === "both" || !i.side || i.side === settings.side));
  }
  const itemOf = id => ITEMS[settings.bones].find(i => i.ids.includes(id));
  const onSide = id => settings.side === "both" || !byId[id].side || byId[id].side === settings.side;

  // ---------- memory: five boxes, each with a longer wait before the next check ----------

  const WAIT = [0, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
  const KNOWN = 2;   // right twice in a row
  const recall = key => memory[settings.ask + ":" + key];

  function remember(key, ok) {
    const m = recall(key) || { box: 0, due: 0, seen: 0, right: 0 }, now = Date.now();
    m.seen++;
    if (ok) {
      m.right++;
      // Practicing early doesn't count as remembering for longer.
      if (m.box < 2 || m.due <= now) { m.box = Math.min(5, m.box + 1); m.due = now + WAIT[m.box]; }
    } else {
      m.box = 0;
      m.due = now;
    }
    memory[settings.ask + ":" + key] = m;
    WB.set("bones.memory", memory);
  }
  const level = item => { const m = recall(item.key); return !m ? "new" : m.box >= KNOWN ? "known" : "learning"; };

  // ---------- the skeleton ----------

  const view = BoneView.open($("view"), {
    ready() {
      ready = true;
      $("loading").hidden = true;
      if (!round) reset();
    },
    failed(message) { failed = message; $("loading").textContent = message; if (!round) reset(); },
    pick: picked,
    hover(id, x, y) {
      const tag = $("tag"), named = id && (settings.mode === "explore" || (round && round.over));
      tag.hidden = !named;
      if (!named) return;
      const box = $("stage").getBoundingClientRect();
      tag.textContent = byId[id].name;
      tag.style.left = `${x - box.left}px`;
      tag.style.top = `${y - box.top}px`;
    }
  });

  const partsInView = () => area ? AREAS[area].parts.filter(p => SETS[settings.set].parts.includes(p)) : SETS[settings.set].parts;

  function paint() {
    const parts = partsInView(), marks = {};
    if (round) Object.assign(marks, round.marks);
    else if (settings.mode === "explore") for (const id of itemOf(settings.at).ids) if (onSide(id)) marks[id] = "at";
    const missed = settings.set === "misses" ? new Set(items().flatMap(i => i.ids)) : null;
    view.paint({
      live: new Set(ALL.filter(b => parts.includes(b.part) && onSide(b.id) && (!missed || missed.has(b.id))).map(b => b.id)),
      parts: new Set(parts), side: settings.side, marks, see: see.filter(id => !hidden.has(id)), xray, hidden: new Set(hidden)
    });
    drawTools();
  }

  // Hands, feet and ears are far apart, so only one side is shown up close.
  const FAR_APART = ["hand", "foot"];
  const oneSide = (ids, side) => {
    const wanted = side || (settings.side === "right" ? "right" : "left"), some = ids.filter(id => !byId[id].side || byId[id].side === wanted);
    return some.length ? some : ids;
  };

  // Shows the whole of the chosen set or area.
  function frameArea(side) {
    const parts = partsInView(), regions = [...new Set(parts.map(p => PARTS[p].region.id))], only = regions.length === 1 ? regions[0] : "";
    const ears = parts.length === 1 && parts[0] === "ear";
    let ids = ALL.filter(b => parts.includes(b.part) && onSide(b.id)).map(b => b.id);
    if (settings.set === "misses") { const mine = items().flatMap(i => i.ids); ids = ids.filter(id => mine.includes(id)); }
    if (FAR_APART.includes(only) || ears) ids = oneSide(ids, side);
    if (round) round.shownSide = byId[ids[0]].side;
    view.frame(ids, { from: ears ? "side" : only === "foot" ? "top" : only === "head" || parts.join() === "spine" ? "corner" : "front", smallest: ears ? 0.014 : 0.06 });
  }

  // Moves in on one bone, or on all the bones that share its name when they're close together.
  function showBone(item, id, peek = false) {
    const { from = "front", part } = item, ears = part === "ear";
    let ids = item.ids.filter(onSide);
    if (id && item.ids.includes(id) && (ids.length > 2 || from !== "front")) ids = oneSide(ids, byId[id].side);
    else if (from !== "front" || FAR_APART.includes(PARTS[part].region.id)) ids = oneSide(ids);
    see = ids;
    // Zoom back out if it isn't part of what's showing, and put it back if it was peeled away.
    if (area && !AREAS[area].parts.includes(part)) area = "";
    ids.forEach(i => hidden.delete(i));
    view.frame(ids, { from, room: 1.5, smallest: ears ? 0.012 : item.deep || PARTS[part].region.id === "head" ? 0.1 : 0.07, peek });
  }

  function drawTools() {
    const set = SETS[settings.set].parts, fits = Object.entries(AREAS).filter(([, a]) => a.parts.every(p => set.includes(p)) && a.parts.length < set.length);
    $("areas").innerHTML = !fits.length ? "" : [["", { name: settings.set === "misses" ? "All of them" : SETS[settings.set].name }], ...fits]
      .map(([id, a]) => `<button data-area="${id}" aria-pressed="${id === area}">${a.name}</button>`).join("");
    $("tools").innerHTML = `
      <div class="seg" role="group" aria-label="Side">${Object.entries(SIDES).map(([id, name]) => `<button data-side="${id}" aria-pressed="${settings.side === id}">${name}</button>`).join("")}</div>
      <button data-tool="xray" aria-pressed="${xray}" title="See and click the bones inside">X-ray</button>
      <button data-tool="peel" aria-pressed="${peel}" title="Click a bone to take it away">Peel</button>
      ${hidden.size ? `<button data-tool="unhide">Put ${hidden.size} back</button>` : ""}
      <button data-tool="reset">Reset view</button>
      <div class="zooms"><button data-tool="in" aria-label="Zoom in">+</button><button data-tool="out" aria-label="Zoom out">−</button></div>`;
  }

  // ---------- left: what to study, with how much of each you know ----------

  function drawSets() {
    const { set } = settings, open = SETS[set].inside || set;
    const row = (id, extra = "") => {
      const levels = items(id).map(level), total = levels.length || 1;
      const known = levels.filter(l => l === "known").length, started = levels.filter(l => l !== "new").length;
      return `<button class="set${extra}${known === levels.length ? " done" : ""}" data-set="${id}" aria-pressed="${id === set}">
        <span>${SETS[id].name}</span><span class="count">${known}/${levels.length}<span class="offscreen"> known</span></span>
        <i style="--known:${100 * known / total}%;--started:${100 * started / total}%"></i></button>`;
    };
    $("tally").innerHTML = `Known by <b>${settings.ask === "find" ? "finding" : "naming"}</b><br>Right twice in a row counts`;
    $("sets").innerHTML = BONES.sets.map(s => row(s.id) + (s.id === open ? (s.parts || []).map(p => row(p.id, " part")).join("") : "")).join("")
      + (misses.length ? row("misses") : "");
    $("tip").textContent = settings.mode === "test" ? "" : SETS[set].tip;
  }

  // ---------- right: readout and options ----------

  const segment = (key, options, label) => `<div class="seg" role="group" aria-label="${label}">${Object.entries(options).map(([id, name]) =>
    `<button data-key="${key}" data-value="${id}" aria-pressed="${String(settings[key]) === id}">${name}</button>`).join("")}</div>`;
  const group = (label, content) => `<div class="group"><span class="label">${label}</span>${content}</div>`;
  const option = (key, options, label) => group(label, segment(key, options, label));

  function drawSetup() {
    const { mode } = settings, parts = [];
    $("modes").innerHTML = option("mode", Object.fromEntries(Object.entries(MODES).map(([id, m]) => [id, m.name])), "Mode");
    if (mode === "explore") parts.push(group("Find a bone", `<input type="search" id="search" aria-label="Find a bone" placeholder="Femur, kneecap or T7" autocomplete="off" value="${escape(query)}"><p class="hint" id="nohit" role="status"></p>`));
    else parts.push(option("ask", ASKS, "Question"));
    if (mode !== "explore" && settings.ask === "name") parts.push(option("answer", { pick: "Picking", type: "Typing" }, "Answer by"));
    parts.push(option("bones", { kinds: "60 names", all: "All 206" }, "Bones"));
    if (mode === "test" && items().length > 10) parts.push(option("count", { 10: "10", ...(items().length > 25 ? { 25: "25" } : {}), all: "All" }, "Questions"));
    if (mode !== "explore") parts.push(`<div class="inline">${option("hints", { true: "On", false: "Off" }, "Everyday names")}</div>`);
    $("setup").innerHTML = parts.join("");
    $("restart").hidden = mode === "explore";
  }

  function drawStats() {
    $("stats").hidden = settings.mode === "explore";
    const r = round || { right: 0, done: 0, streak: 0 };
    const cells = { Accuracy: r.done ? Math.round(100 * r.right / r.done) + "%" : "–", [r.pausedAt ? "Paused" : "Time"]: `<span id="time">${clock(round ? shownTime() : 0)}</span>`, Streak: r.streak };
    $("stats").innerHTML = Object.entries(cells).map(([name, value]) => `<div><dt class="label">${name}</dt><dd>${value}</dd></div>`).join("");
  }

  // ---------- middle: the prompt above the skeleton, and the buttons ----------

  function show({ label, title, sub = "", text = "", meta = "", note = HELP, actions }) {
    $("prompt").innerHTML = `
      <div class="said"><p class="label">${label}</p><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}${text ? `<p class="text">${text}</p>` : ""}</div>
      <div class="meta">${meta}</div>`;
    $("note").innerHTML = note;
    $("actions").innerHTML = actions;
  }
  const readout = (label, value) => `<div><p class="label">${label}</p><p class="num">${value}</p></div>`;
  const place = item => `${PARTS[item.part].region.name} · ${PARTS[item.part].name}`;
  const facts = item => item.about + (item.means ? ` The name means “${item.means}.”` : "");
  const which = (item, id) => item.ids.length > 2 && clicked ? `This one is the ${byId[id].name.replace(/^(Left|Right)/, s => s.toLowerCase())}. ` : "";

  function drawExplore() {
    const item = itemOf(settings.at), list = items(), at = list.indexOf(item);
    show({
      label: place(item), title: item.name, sub: item.aka ? capital(item.aka) : "", text: which(item, settings.at) + facts(item),
      meta: at < 0 ? "" : readout("Bone", `<b>${at + 1}</b>/${list.length}`),
      actions: `<button class="btn quiet" data-step="-1">Previous</button><button class="btn" data-step="1">Next</button>`
    });
  }

  function step(by) {
    const list = items(), at = list.indexOf(itemOf(settings.at));
    const next = list[at < 0 ? (by > 0 ? 0 : list.length - 1) : (at + by + list.length) % list.length];
    showBone(next);
    settings.at = see[0];
    clicked = false;
    saveSettings(); drawExplore(); paint();
    say(`${next.name}. ${next.about}`);
    const button = $("actions").querySelector(`[data-step="${by}"]`);
    if (button) button.focus({ preventScroll: true });
  }

  function lookUp(id) {
    const item = itemOf(id);
    round.look = id;
    $("prompt").querySelector(".text").innerHTML = `<b>${item.name}</b>${item.aka ? ` (${item.aka})` : ""}. ${facts(item)}`;
    say(`${item.name}. ${item.about}`);
  }

  function picked({ id, extra }, ev) {
    if (peel || ev.shiftKey) { hidden.add(id); see = see.filter(i => i !== id); return paint(); }
    if (extra) { $("note").textContent = EXTRAS[extra]; return say(EXTRAS[extra]); }
    if (settings.mode === "explore") {
      settings.at = id;
      clicked = true;
      see = [id];
      saveSettings(); drawExplore(); paint();
      return say(`${byId[id].name}. ${itemOf(id).about}`);
    }
    if (!round) return;
    if (round.over) return lookUp(id);
    if (round.q && settings.ask === "find" && !round.answered) settle(round.q.ids.includes(id), id);
  }

  const bestKey = () => [settings.set, settings.bones, settings.bones === "all" ? settings.side : "both", settings.ask, settings.ask === "name" ? settings.answer : "", testSize()].join("|");
  const testSize = () => settings.count !== "all" && items().length > +settings.count ? settings.count : "all";
  function bestScore() {
    const b = settings.mode === "test" && bests[bestKey()];
    return b ? readout("Best", `${b.score}/${b.of}`) + readout("In", clock(b.ms)) : "";
  }

  function drawIntro() {
    const count = settings.mode === "test" && testSize() !== "all" ? +testSize() : items().length;
    const several = settings.ask === "find" && settings.bones === "kinds" ? " When a name fits more than one bone, any of them counts." : "";
    show({
      label: `${SETS[settings.set].name} · ${count} bone${settings.bones === "kinds" ? " name" : ""}${count === 1 ? "" : "s"}`,
      title: settings.ask === "find" ? `${MODES[settings.mode].name}: find each bone` : `${MODES[settings.mode].name}: name each bone`,
      text: MODES[settings.mode].intro + several, meta: bestScore(),
      actions: `<button class="btn" data-start${ready ? "" : " disabled"}>${ready ? "Start" : failed ? "The skeleton didn’t load" : "Loading…"}</button>`
    });
  }

  // ---------- rounds ----------

  function stop() {
    if (round) { clearInterval(round.ticker); clearTimeout(round.next); }
    round = null;
  }

  // The buttons sit right under a question that needs them, and under the skeleton the rest of the time.
  function arrange() {
    const choosing = settings.mode !== "explore" && settings.ask === "name";
    $("prompt").after(...(choosing ? [$("actions"), $("stage")] : [$("stage"), $("actions")]));
  }

  // Back to the start screen; used whenever a mode, set or option changes.
  function reset(move = true) {
    stop();
    see = [];
    arrange(); drawSets(); drawSetup(); drawStats(); showSet();
    if (settings.mode === "explore") {
      if (!items().includes(itemOf(settings.at))) settings.at = items()[0].ids[0];
      drawExplore();
    } else drawIntro();
    if (move) frameArea();
    paint();
  }

  // On a phone the sets are a strip that scrolls sideways, so bring the chosen one into view.
  function showSet() {
    const box = $("sets"), on = box.querySelector('[aria-pressed="true"]');
    if (box.scrollWidth > box.clientWidth) box.scrollLeft = on ? on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2 : 0;
  }

  let answerLeave = null;   // set while "End this round?" is on screen

  // Checks before a click ends a test that's under way. Learn has no score to lose.
  function leaveRound(then) {
    if (!round || round.over || settings.mode !== "test" || !round.done) return then();
    const box = $("leave"), wasPaused = round.pausedAt;
    pause(); clearTimeout(round.next);
    $("leave-text").textContent = `You’ve answered ${round.done} of ${round.of}. This round’s score won’t be saved. What you’ve learned will be.`;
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
    if (!ready) return;
    stop();
    round = { idle: 0, pausedAt: null, marks: {}, right: 0, done: 0, streak: 0, results: {}, recent: [], retry: [], q: null, over: false, startedAt: Date.now(), shownSide: "" };
    if (settings.mode === "test") {
      const all = shuffle(items());
      round.queue = testSize() === "all" ? all : all.slice(0, +settings.count);
      round.of = round.queue.length;
    }
    round.ticker = setInterval(() => { $("time").textContent = clock(shownTime()); }, 200);
    hidden.clear();
    frameArea();
    ask();
    drawStats();
    if (small()) $("prompt").scrollIntoView({ block: "start" });
  }

  const elapsed = () => (round.pausedAt || Date.now()) - round.startedAt - round.idle;
  const shownTime = () => round.ms ?? elapsed();

  // How far along the round is, shown at the right of the prompt.
  function progress() {
    if (settings.mode === "learn") {
      const set = items();
      return readout("Known", `<b>${set.filter(i => level(i) === "known").length}</b>/${set.length}`);
    }
    return readout("Question", `<b>${Math.min(round.done + (round.answered ? 0 : 1), round.of)}</b>/${round.of}`)
      + (round.done && round.done < round.of ? `<button class="btn quiet" data-finish>Finish</button>` : "");
  }

  // Learn: misses first, then anything due, then what's still being learned, then new bones.
  function nextToLearn() {
    const now = Date.now(), set = items(), m = i => recall(i.key);
    const again = round.retry.findIndex(r => r.after <= round.done);
    if (again >= 0) return round.retry.splice(again, 1)[0].item;

    const last = round.recent.slice(-Math.min(3, set.length - 1) || Infinity);
    const open = set.filter(i => !last.includes(i.key) && !round.retry.some(r => r.item === i));
    const due = open.filter(i => level(i) === "known" && m(i).due <= now);
    if (due.length) return shuffle(due)[0];
    const learning = open.filter(i => level(i) === "learning").sort((a, b) => m(a).seen - m(b).seen), unseen = open.filter(i => !m(i));
    if (learning.length && (learning.length >= 6 || !unseen.length || Math.random() < 0.4)) return learning[0];
    if (unseen.length) return unseen[0];
    if (round.retry.length) return round.retry.shift().item;
    if (round.extra) return open.sort((a, b) => m(a).box - m(b).box || Math.random() - 0.5)[0] || set[0];
    return set.find(i => level(i) !== "known" || m(i).due <= now) || null;   // only the one just asked is left
  }

  function ask() {
    clearTimeout(round.next);
    resume();
    const item = settings.mode === "learn" ? nextToLearn() : round.queue[round.done];
    if (!item) return settings.mode === "learn" ? caughtUp() : finish();
    round.q = item;
    round.answered = false;
    round.recent.push(item.key);
    round.marks = {};
    see = [];

    const skip = `<button type="button" class="btn quiet" data-skip>Not sure</button>`;
    let actions = skip, note = HELP;
    if (settings.ask === "find") {
      // Hands, feet and ears are shown one side at a time, so show the side being asked about.
      if (item.side && round.shownSide && item.side !== round.shownSide) frameArea(item.side);
      else view.back();
      item.ids.forEach(id => hidden.delete(id));
      if (item.deep) note = `This one is hidden inside others. Turn on <b>X-ray</b>, or use <b>Peel</b> to take bones away.`;
    } else {
      showBone(item);
      see.forEach(id => { round.marks[id] = "at"; });
      actions = settings.answer === "type"
        ? `<form class="type" data-type><input type="text" aria-label="Your answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type its name"><button class="btn">Check</button>${skip}</form>`
        : choicesFor(item).map((o, i) => `<button class="choice" data-choice="${o.key}"><kbd>${i + 1}</kbd>${o.name}</button>`).join("");
    }
    const finding = settings.ask === "find";
    show({
      label: finding ? "Find this bone" : place(item), title: finding ? item.name : "What is this bone called?",
      sub: finding && settings.hints && item.aka ? capital(item.aka) : "", meta: progress(), note, actions
    });
    paint();
    // The button just pressed is gone, so keep keyboard users at the question instead of the top of the page.
    const input = $("actions").querySelector("input");
    if (input) input.focus({ preventScroll: true });
    else if (document.activeElement === document.body) $("prompt").focus({ preventScroll: true });
    say(finding ? `Find the ${item.name}` : `What is this bone called? ${place(item)}`);
  }

  // Three wrong answers that are easy to mix up: the same part of the body, or the same kind of bone.
  function choicesFor(item) {
    const region = i => PARTS[i.part].region;
    const closeness = o => (o.part === item.part ? 3 : 0) + (region(o) === region(item) ? 1.5 : 0) + (o.kind === item.kind ? 1 : 0) + Math.random() * 3;
    const wrong = ITEMS[settings.bones].filter(o => o !== item).map(o => [closeness(o), o]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(p => p[1]);
    return shuffle([item, ...wrong]);
  }

  // ---------- typed names ----------

  // Words that mean the same thing, so "5th rib", "fifth rib" and "rib 5" all match.
  const SAME = {
    __proto__: null, first: "1", second: "2", third: "3", fourth: "4", fifth: "5", sixth: "6", seventh: "7", eighth: "8", ninth: "9", tenth: "10", eleventh: "11", twelfth: "12",
    thumb: "1", big: "1", great: "1", index: "2", pointer: "2", ring: "4", little: "5", pinky: "5", pinkie: "5",
    vertebrae: "vertebra", phalanges: "phalanx", phalange: "phalanx", ribs: "rib", bones: "bone", fingers: "finger", toes: "toe"
  };
  const words = text => text.toLowerCase().replace(/middle (finger|toe)/g, "3 $1").replace(/(\d)(st|nd|rd|th)\b/g, "$1").split(/[^a-z0-9]+/).filter(Boolean).map(w => SAME[w] || w);
  const EXTRA = new Set(["bone", "vertebra", "finger", "toe", "the", "a", "of"]);

  // How well typed words fit a bone: "exact", "close" (a typo in a word) or "".
  function fits(typed, item) {
    const optional = new Set([...EXTRA, ...words(item.name), ...words(KINDS[item.kind].name)]);
    let best = "";
    for (const name of [item.name, ...(item.also || [])]) {
      // "(C1)" and "(foot)" can be left out, but not which finger or toe it is.
      const needed = words(settings.bones === "all" && /phalanx/.test(name) ? name : name.replace(/\(.*?\)/g, "")).filter(w => !EXTRA.has(w) && w !== "left" && w !== "right");
      const near = (a, b) => a === b || nearly(a, b);
      if (!typed.length || !needed.every(w => typed.some(t => near(t, w))) || !typed.every(t => optional.has(t) || needed.some(w => near(t, w)))) continue;
      if (needed.every(w => typed.includes(w))) return "exact";
      best = "close";
    }
    return best;
  }

  // Is `a` one typo away from `b`? (one letter added, dropped, changed or swapped with its neighbor)
  function nearly(a, b) {
    if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1)
      || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }

  function checkTyped(text) {
    const { q } = round, typed = words(text), fit = fits(typed, q);
    if (fit === "exact") return settle(true, null, text);
    const other = ITEMS[settings.bones].find(i => i !== q && fits(typed, i) === "exact");
    if (other) return settle(false, other.key, text);
    if (fit) return settle(true, null, text, true);
    if (q.aka && words(q.aka).join() === typed.join()) {
      $("note").innerHTML = `<b>${escape(capital(text.trim()))}</b> is its everyday name. What’s the anatomical one?`;
      return say("That’s its everyday name. What’s the anatomical one?");
    }
    settle(false, null, text);
  }

  // ---------- answers ----------

  function settle(ok, given, text, typo) {
    if (!round || !round.q || round.answered) return;
    const { q } = round, finding = settings.ask === "find";
    round.answered = true;
    round.done++;
    remember(q.key, ok);
    round.results[q.key] = ok;
    if (ok) { round.right++; round.streak++; }
    else {
      round.streak = 0;
      if (settings.mode === "learn") round.retry.push({ item: q, after: round.done + 3 });
    }
    round.quick = ok && !typo;
    if (!round.quick) pause();
    beep(ok);

    if (ok) round.marks = Object.fromEntries((finding ? [given] : see).map(id => [id, "good"]));
    else {
      if (finding) showBone(q, null, true);   // the camera goes back for the next question
      round.marks = Object.fromEntries(see.map(id => [id, "good"]));
      if (finding && given) round.marks[given] = "bad";
    }

    const actions = $("actions");
    actions.querySelectorAll("button, input").forEach(b => { b.disabled = true; });
    actions.querySelectorAll("[data-choice]").forEach(b => {
      if (b.dataset.choice === q.key) b.classList.add("good");
      else if (b.dataset.choice === given) b.classList.add("bad");
    });
    const kept = actions.innerHTML;

    // The prompt turns into the answer.
    const instead = !ok && given && (finding ? `You picked the ${byId[given].name.replace(/^./, c => c.toLowerCase())}. ` : "");
    show({
      label: ok ? "Right" : "Not quite", title: q.name, sub: q.aka ? capital(q.aka) : "", meta: progress(),
      text: typo ? `It’s spelled <b>${q.name}</b>.` : ok ? "" : (instead || "") + facts(q), actions: kept
    });
    if (text) actions.querySelector("input").value = text;
    drawStats(); drawSets(); paint();
    say(`${ok ? "Right" : "Not quite"}. ${finding && !ok ? instead || "" : ""}${q.name}. ${ok ? "" : q.about}`);

    if (round.quick) round.next = setTimeout(ask, 750);
    else {
      actions.querySelectorAll("[data-skip], [data-type] button").forEach(b => { b.remove(); });
      actions.insertAdjacentHTML("beforeend", `<button class="btn next" data-next>Next</button>`);
      actions.querySelector("[data-next]").focus({ preventScroll: true });
    }
  }

  function caughtUp() {
    round.q = null;
    round.marks = {};
    see = [];
    view.back();
    const hours = Math.max(1, Math.round((Math.min(...items().map(i => recall(i.key).due)) - Date.now()) / 36e5));
    show({
      label: SETS[settings.set].name, title: "You’re caught up", meta: progress(),
      text: `The next review is in ${hours < 36 ? `${hours} hour${hours === 1 ? "" : "s"}` : `${Math.round(hours / 24)} days`}. Waiting is what makes it stick.`,
      actions: `<button class="btn" data-extra>Keep practicing</button>`
    });
    paint();
  }

  // `early` is a test stopped partway: it's scored on what was answered and can't set a best.
  function finish(early = false) {
    clearInterval(round.ticker); clearTimeout(round.next);
    const ms = elapsed(), result = { score: round.right, of: early ? round.done : round.of, ms }, old = bests[bestKey()];
    const record = !early && result.score > 0 && (!old || result.score > old.score || (result.score === old.score && ms < old.ms));
    if (record) { bests[bestKey()] = result; WB.set("bones.bests", bests); }

    Object.assign(round, { over: true, q: null, ms, pausedAt: null, marks: {} });
    const missed = [];
    for (const item of ITEMS[settings.bones]) {
      if (!(item.key in round.results)) continue;
      const ok = round.results[item.key];
      if (!ok) missed.push(item);
      item.ids.filter(onSide).forEach(id => { round.marks[id] = ok ? "good" : "bad"; });
    }
    if (missed.length) { misses = missed.map(i => i.key); WB.set("bones.misses", misses); }
    see = []; xray = false; area = "";
    drawSets(); drawStats();

    const listed = missed.length > 6 ? [...missed.slice(0, 5).map(i => i.name), `${missed.length - 5} more`] : missed.map(i => i.name);
    const names = listed.length < 2 ? listed.join("") : `${listed.slice(0, -1).join(", ")} and ${listed[listed.length - 1]}`;
    show({
      label: record && old ? "New best score" : early ? "Test ended early" : "Test finished", title: `${result.score}/${result.of}`,
      sub: early ? `${result.of} of ${round.of} answered` : `${Math.round(100 * result.score / result.of)}% in ${clock(ms)}`,
      text: `${missed.length ? `You missed ${names}.` : "Nothing missed."} Click any bone to read about it.`, meta: bestScore(),
      actions: `${missed.length ? `<button class="btn quiet" data-practice>Learn the misses</button>` : ""}<button class="btn" data-start>Go again</button>`
    });
    frameArea();
    paint();
    if (document.activeElement === document.body) $("prompt").focus({ preventScroll: true });
    say(`Finished. ${result.score} of ${result.of} right.${missed.length ? ` You missed ${names}.` : ""}`);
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

  $("sets").addEventListener("click", ev => {
    const b = ev.target.closest("[data-set]");
    if (!b || (b.dataset.set === settings.set && round && !round.over)) return;
    leaveRound(() => {
      settings.set = b.dataset.set;
      query = ""; area = ""; hidden.clear();
      saveSettings(); reset();
      $("sets").querySelector(`[data-set="${settings.set}"]`).focus({ preventScroll: true });
    });
  });

  $("controls").addEventListener("click", ev => {
    if (ev.target.closest("#restart")) return leaveRound(start);
    const b = ev.target.closest("[data-key]");
    if (!b) return;
    const { key, value } = b.dataset;
    if (String(settings[key]) === value) return;
    const change = () => {
      settings[key] = key === "hints" ? value === "true" : value;
      if (key === "bones" && settings.set === "misses" && !items().length) settings.set = "all";
      saveSettings();
      if (key === "hints") drawSetup();   // takes effect from the next question, so the round carries on
      else { query = ""; reset(key === "mode" || key === "ask"); }
      const again = $("controls").querySelector(`[data-key="${key}"][data-value="${value}"]`);
      if (again) again.focus({ preventScroll: true });
    };
    if (key === "hints") change(); else leaveRound(change);
  });

  // Each word typed has to start one of the bone's words, so "rib 5", "kneecap" and "T7" all work.
  function search(text) {
    const typed = words(text);
    if (!typed.length) return null;
    const scored = ALL.map(b => {
      const k = KINDS[b.kind], names = words([b.name, k.name, k.aka, ...(k.also || [])].join(" "));
      if (!typed.every(t => names.some(n => n.startsWith(t) && (n === t || isNaN(t))))) return null;
      return [typed.filter(t => names.includes(t)).length * 2 + (names[0].startsWith(typed[0]) ? 1 : 0) + (SETS[settings.set].parts.includes(b.part) ? 1 : 0) + (onSide(b.id) ? 1 : 0), b];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]);
    return scored.length ? scored[0][1] : null;
  }
  $("controls").addEventListener("input", ev => {
    if (ev.target.id !== "search") return;
    query = ev.target.value;
    const hit = search(query);
    $("nohit").textContent = query.trim() && !hit ? "No bone matches that. Try a name like femur or kneecap, or a vertebra like T7." : "";
    if (!hit) return;
    if (!onSide(hit.id)) settings.side = "both";
    if (settings.set === "misses" || !SETS[settings.set].parts.includes(hit.part)) { settings.set = "all"; drawSets(); }
    const item = itemOf(hit.id);
    settings.at = hit.id;
    clicked = true;
    showBone(item, item.ids.length > 2 ? hit.id : null);
    if (item.ids.length > 2) see = [hit.id];
    saveSettings(); drawExplore(); paint();
  });

  $("areas").addEventListener("click", ev => {
    const b = ev.target.closest("[data-area]");
    if (!b) return;
    area = b.dataset.area;
    frameArea(round && round.q && round.q.side);
    paint();
    $("areas").querySelector(`[data-area="${area}"]`).focus({ preventScroll: true });
  });

  $("tools").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    const { side, tool } = b.dataset;
    if (side) {
      if (side === settings.side) return;
      const change = () => {
        settings.side = side;
        saveSettings();
        // With all 206 bones, the side decides what gets asked. With the 60 names it only changes what's drawn.
        if (settings.bones === "all" || !round) reset();
        else { if (settings.ask === "name" && round.q) { showBone(round.q); if (!round.answered) round.marks = Object.fromEntries(see.map(id => [id, "at"])); } else frameArea(); paint(); }
        $("tools").querySelector(`[data-side="${side}"]`).focus({ preventScroll: true });
      };
      return settings.bones === "all" ? leaveRound(change) : change();
    }
    if (tool === "xray") xray = !xray;
    if (tool === "peel") peel = !peel;
    if (tool === "unhide") hidden.clear();
    if (tool === "in" || tool === "out") return view.zoom(tool === "in" ? 1.35 : 1 / 1.35);
    if (tool === "reset") {
      area = ""; xray = false; peel = false; hidden.clear();
      frameArea(round && round.q && round.q.side);
    }
    if (tool === "peel") $("note").innerHTML = peel ? "Click a bone to take it away. Turn off <b>Peel</b> when you’re done." : HELP;
    paint();
    const again = $("tools").querySelector(`[data-tool="${tool}"]`);
    if (again) again.focus({ preventScroll: true });
  });

  $("actions").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if ("start" in d) start();
    if ("next" in d) ask();
    if ("skip" in d) settle(false);
    if ("extra" in d) { round.extra = true; ask(); }
    if ("practice" in d) { settings.mode = "learn"; settings.set = "misses"; saveSettings(); reset(); start(); }
    if (d.step) step(+d.step);
    if (d.choice) settle(d.choice === round.q.key, d.choice);
  });
  $("actions").addEventListener("submit", ev => {
    ev.preventDefault();
    const text = ev.target.querySelector("input").value;
    if (text.trim()) checkTyped(text);
  });
  $("prompt").addEventListener("click", ev => { if (ev.target.closest("[data-finish]")) finish(true); });

  $("leave").addEventListener("click", ev => { if (ev.target.value && answerLeave) answerLeave(ev.target.value === "end"); });
  // Escape keeps playing. A late "close" from an earlier question mustn't answer a new one.
  $("leave").addEventListener("cancel", ev => { ev.preventDefault(); if (answerLeave) answerLeave(false); });
  $("leave").addEventListener("close", () => { if (answerLeave && !$("leave").open) answerLeave(false); });

  document.addEventListener("keydown", ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || $("leave").open || ev.target.matches("input, select")) return;
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (ev.target.matches("canvas") && (arrow || "+=-".includes(ev.key))) {
      ev.preventDefault();
      return arrow ? view.turn(arrow[0] * 0.35, arrow[1] * 0.25) : view.zoom(ev.key === "-" ? 1 / 1.35 : 1.35);
    }
    if (settings.mode === "explore" && arrow && arrow[0] && !ev.target.closest(".set-panel, .sets")) { ev.preventDefault(); return step(arrow[0]); }
    const choice = $("actions").querySelectorAll("[data-choice]:not(:disabled)")[+ev.key - 1];
    if (choice) choice.click();
  });

  reset();
})();
