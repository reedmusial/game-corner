/* Name That Day: six short lessons, practice with hints, a one-minute sprint, and any date worked out. The math is in trick.js. */
(() => {
  const { DAYS, MONTHS, MONTH_CODES, CENTURY_CODES, FIRST, LAST, isLeap, daysIn, solve } = Trick;
  const $ = id => document.getElementById(id), stage = $("stage");
  const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = list => list[between(0, list.length - 1)];
  const asObject = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

  const MODES = { learn: "Learn", practice: "Practice", sprint: "Sprint", any: "Any date" };
  const RANGES = {
    now: { name: "This year", years: () => [new Date().getFullYear(), new Date().getFullYear()] },
    new: { name: "2000s", years: () => [2000, 2099] },
    both: { name: "1900s and 2000s", years: () => [1900, 2099] },
    all: { name: "1800 to 2199", years: () => [FIRST, LAST] }
  };
  const SPRINT = 60000;

  const settings = { mode: "learn", range: "both", ...asObject(WB.get("days.settings", {})) };
  if (!Object.hasOwn(MODES, settings.mode)) settings.mode = "learn";
  if (!Object.hasOwn(RANGES, settings.range)) settings.range = "both";
  const learned = asObject(WB.get("days.learned", {}));   // { lesson id: true }
  const bests = asObject(WB.get("days.bests", {}));       // { range: most right in a sprint }
  const save = () => WB.set("days.settings", settings);

  // ---------- words ----------

  const dateText = ({ y, m, d }) => `${MONTHS[m - 1]} ${d}, ${y}`;

  // "23 − 21 = 2"
  const takeSevens = n => n < 7 ? `${n}` : `${n} − ${n - n % 7} = ${n % 7}`;
  const landsOn = n => `${takeSevens(n)}, so it’s ${DAYS[n % 7]}.`;   // for 7 and up
  const yearSum = s => `${s.two} + ${s.fours} = ${s.two + s.fours}${s.two + s.fours < 7 ? "" : `, and ${takeSevens(s.two + s.fours)}`}`;

  // The numbers for a date in a row. `shown` is how many of the steps to fill in; the rest are question marks.
  const STEPS = ["month", "year", "century", "leap", "total"];
  function sum(date, shown = STEPS.length) {
    const s = solve(date.y, date.m, date.d), open = step => STEPS.indexOf(step) < shown;
    const part = (step, sign, value, name) => `<span class="part${step && !open(step) ? " closed" : ""}">${sign ? `<i>${sign}</i>` : ""}<b>${step && !open(step) ? "?" : value}</b><small>${name}</small></span>`;
    return `<div class="sum">
      ${part("month", "", s.month, MONTHS[date.m - 1].slice(0, 3))}${part("", "+", s.day, "Day")}${part("year", "+", s.year, `Year ’${String(s.two).padStart(2, "0")}`)}${part("century", "+", s.century, `${Math.floor(date.y / 100)}00s`)}${open("leap") && !s.leap ? "" : part("leap", "−", s.leap, "Leap")}
    </div>${open("total") ? `<p class="total">That makes ${s.total}${s.total < 7 ? `, which is ${DAYS[s.total]}.` : `, and ${landsOn(s.total)}`}</p>` : ""}`;
  }

  function hintText(date, step) {
    const s = solve(date.y, date.m, date.d);
    return {
      month: `${MONTHS[date.m - 1]}’s code is ${s.month}.`,
      year: `Year code: ${yearSum(s)}.`,
      century: `The ${Math.floor(date.y / 100)}00s add ${s.century}.`,
      leap: s.leap ? `${date.y} is a leap year and it’s ${MONTHS[date.m - 1]}, so take away 1.` : isLeap(date.y) ? `${date.y} is a leap year, but only January and February lose 1.` : `${date.y} isn’t a leap year, so there’s nothing to take away.`,
      total: ""
    }[step];
  }

  function randomDate([from, to]) {
    const y = between(from, to), m = between(1, 12);
    return { y, m, d: between(1, daysIn(y, m)) };
  }

  const dateQuestion = date => ({ kind: "day", label: "What day of the week?", title: dateText(date), date, answer: solve(date.y, date.m, date.d).weekday, why: sum(date) });

  // ---------- lessons ----------

  const week = `<ol class="week">${DAYS.map((d, i) => `<li><b>${i}</b>${d.slice(0, 3)}</li>`).join("")}</ol>`;
  const months = `<ol class="months">${MONTHS.map((m, i) => `<li>${m.slice(0, 3)} <b>${MONTH_CODES[i]}</b></li>`).join("")}</ol>`;
  const centuries = `<ol class="week four">${Object.entries(CENTURY_CODES).map(([c, code]) => `<li><b>${code}</b>${c}00s</li>`).join("")}</ol>`;

  // `need` is how many right answers finish it. `ask` makes a question.
  const LESSONS = [
    {
      id: "week", name: "Days", title: "Days are numbers", need: 5,
      text: `<p>Sunday is 0, Monday is 1, and so on up to Saturday, which is 6.</p>${week}
        <p>Weekdays repeat every 7 days, so you can take 7s away from any number and stay on the same day. Say you have 17. Take away 14 and 3 is left, so it’s Wednesday.</p>`,
      ask() { const n = between(7, 45); return { kind: "day", label: "Which day is this number?", title: n, answer: n % 7, why: `<p>${landsOn(n)}</p>` }; }
    },
    {
      id: "months", name: "Months", title: "Every month has a code", need: 12,
      text: `<p>This is the only part to memorize. Learn the codes in threes, like a phone number: <b class="codes">033 614 625 035</b></p>${months}
        <p>Say it out loud a few times before you start. You’ll be asked for all 12.</p>`,
      deck: () => shuffle(MONTHS.map((_, i) => i)),
      ask: i => ({ kind: "number", label: "What’s the code for this month?", title: MONTHS[i], card: i, answer: MONTH_CODES[i], why: `<p>${["January to March", "April to June", "July to September", "October to December"][Math.floor(i / 3)]} goes ${MONTH_CODES.slice(i - i % 3, i - i % 3 + 3).join(" ")}.</p>` })
    },
    {
      id: "year", name: "Year", title: "The year code", need: 5,
      text: `<p>Take the last two digits of the year. Add how many whole 4s fit into them. Then take away 7s.</p>
        <p class="worked">1985: 85 + 21 = 106, and ${takeSevens(106)}</p>
        <p>There’s a shortcut for big numbers. Take away 28, 56 or 84 first, and the code comes out the same. 85 − 84 is 1, no 4s fit into 1, so the code is 1.</p>`,
      ask() { const y = between(1900, 1999), s = solve(y, 3, 1); return { kind: "number", label: "What’s the year code?", title: `’${String(s.two).padStart(2, "0")}`, answer: s.year, why: `<p>${yearSum(s)}.</p>` }; }
    },
    {
      id: "century", name: "Century", title: "Add the century", need: 5,
      text: `<p>Each century adds a number of its own.</p>${centuries}
        <p>Most dates you’ll meet are easy. The 1900s add nothing. For the 2000s, adding 6 is the same as taking away 1.</p>
        <p class="worked">2026: the year code is 4. 4 + 6 = 10, and ${takeSevens(10)}</p>`,
      ask() {
        const y = between(2000, 2099), s = solve(y, 3, 1), both = s.year + s.century;
        return { kind: "number", label: "Year and century together?", title: y, answer: both % 7, why: `<p>The year code is ${s.year}. ${s.year} + ${s.century} = ${both}${both < 7 ? "" : `, and ${takeSevens(both)}`}.</p>` };
      }
    },
    {
      id: "leap", name: "Leap years", title: "Watch for leap years", need: 5,
      text: `<p>If the date is in January or February of a leap year, take away 1. The year code already counts the leap day, but it hasn’t happened yet.</p>
        <p>A leap year divides evenly by 4. Years ending in 00 don’t count, except 2000.</p>
        <p class="worked">February 10, 2024: take away 1<br>March 10, 2024: leave it alone</p>`,
      ask() {
        // Leap years most of the time, half of them in January or February, so both answers come up often.
        const y = Math.random() < 0.15 ? pick([1900, 2000]) : Math.random() < 0.75 ? 1904 + 4 * between(0, 47) : between(1901, 2098);
        const m = Math.random() < 0.65 ? between(1, 2) : between(3, 12), date = { y, m, d: between(1, 28) };
        return { kind: "yesno", label: "Take away 1 for this date?", title: dateText(date), answer: solve(y, m, date.d).leap, why: `<p>${hintText(date, "leap")}</p>` };
      }
    },
    {
      id: "all", name: "Together", title: "Put it all together", need: 5,
      text: `<p>Add the month code, the day, the year code and the century. Take away 7s, and what’s left is the weekday.</p>
        <p class="worked">July 4, 1976</p>${sum({ y: 1976, m: 7, d: 4 })}
        <p>Take your time. If you miss one, you’ll see how it adds up.</p>`,
      ask: () => dateQuestion(randomDate([1900, 2099]))
    }
  ];

  let lesson = Math.max(0, LESSONS.findIndex(l => learned[l.id] !== true));   // the first one not finished
  let round = null;   // { type: "lesson" | "practice" | "sprint", q, answered, right, done, ... }
  let looked = null;  // the date showing in Any date

  // ---------- drawing ----------

  function drawModes() {
    $("modes").innerHTML = Object.entries(MODES).map(([id, name]) => `<button data-mode="${id}" aria-pressed="${settings.mode === id}">${name}</button>`).join("");
  }

  const lessonList = () => `<nav class="steps" aria-label="Lessons">${LESSONS.map((l, i) =>
    `<button data-lesson="${i}"${i === lesson ? ' aria-current="step"' : ""}><b>${learned[l.id] === true ? "✓" : i + 1}</b>${l.name}${learned[l.id] === true ? '<span class="offscreen">, finished</span>' : ""}</button>`).join("")}</nav>`;
  const rangeList = () => `<div class="seg ranges" role="group" aria-label="Dates from">${Object.entries(RANGES).map(([id, r]) =>
    `<button data-range="${id}" aria-pressed="${settings.range === id}">${r.name}</button>`).join("")}</div>`;
  const above = () => settings.mode === "learn" ? lessonList() : rangeList();

  // Redraws everything under the modes. The button just pressed may be gone, so focus goes to the new heading.
  let opened = false;   // the page itself opens without moving the focus
  function show(html) {
    stage.innerHTML = html;
    if (opened && document.activeElement === document.body) stage.querySelector("h2")?.focus({ preventScroll: true });
  }
  const card = (title, body, buttons, label = "") => `<section class="frame card">${label ? `<p class="label">${label}</p>` : ""}<h2 tabindex="-1">${title}</h2>${body}<div class="row">${buttons}</div></section>`;

  function drawLesson() {
    const l = LESSONS[lesson];
    show(above() + card(l.title, l.text, `<button class="btn" data-drill>Try it</button>`, `Step ${lesson + 1} of ${LESSONS.length}`));
  }

  function drawSprint() {
    const best = bests[settings.range];
    show(above() + card("How many in 60 seconds?", `<p>Pick the weekday for as many dates as you can. ${best > 0 ? `Your best is <b>${best}</b>.` : "There are no hints in this one."}</p>`, `<button class="btn" data-sprint>Start</button>`));
  }

  function drawAny() {
    const now = new Date(), iso = d => [String(d.y).padStart(4, "0"), String(d.m).padStart(2, "0"), String(d.d).padStart(2, "0")].join("-");
    looked = looked || { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    show(`<section class="frame card"><h2 tabindex="-1">Try a birthday</h2>
      <label class="date">Date <input type="date" id="date" min="${FIRST}-01-01" max="${LAST}-12-31" value="${iso(looked)}"></label>
      <div id="found" role="status"></div></section>`);
    drawFound();
  }

  function drawFound() {
    if (!looked) { $("found").innerHTML = `<p>Pick a date from ${FIRST} to ${LAST}.</p>`; return; }
    const s = solve(looked.y, looked.m, looked.d), now = new Date();
    const away = Date.UTC(looked.y, looked.m - 1, looked.d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    $("found").innerHTML = `<p class="big">${dateText(looked)} ${away < 0 ? "was" : away > 0 ? "will be" : "is"} a <b>${DAYS[s.weekday]}</b>.</p>
      ${sum(looked)}<ul class="steps-used">${STEPS.map(step => hintText(looked, step)).filter(Boolean).map(t => `<li>${t}</li>`).join("")}</ul>`;
  }

  function drawMode() {
    stop();
    drawModes();
    ({ learn: drawLesson, practice: startPractice, sprint: drawSprint, any: drawAny })[settings.mode]();
  }

  // ---------- questions ----------

  function stop() {
    if (round) { clearInterval(round.ticker); clearTimeout(round.next); }
    round = null;
  }

  function startLesson() {
    stop();
    const l = LESSONS[lesson];
    round = { type: "lesson", right: 0, done: 0, deck: l.deck ? l.deck() : null };
    ask();
  }
  function startPractice() {
    stop();
    round = { type: "practice", right: 0, done: 0, streak: 0 };
    ask();
  }
  function startSprint() {
    stop();
    round = { type: "sprint", right: 0, done: 0, ends: Date.now() + SPRINT };
    round.ticker = setInterval(tick, 200);
    ask();
  }

  function newQuestion() {
    if (round.type !== "lesson") return dateQuestion(randomDate(RANGES[settings.range].years()));
    return LESSONS[lesson].ask(round.deck ? round.deck.shift() : undefined);
  }

  const secondsLeft = () => Math.max(0, Math.ceil((round.ends - Date.now()) / 1000));
  function status() {
    if (round.type === "sprint") return `<span id="clock">${secondsLeft()} seconds</span><span>${round.right} right</span>`;
    if (round.type === "practice") return `<span>${round.done ? `${round.right} of ${round.done} right` : ""}</span><span>Streak ${round.streak}</span>`;
    const { need, title } = LESSONS[lesson];
    return `<span>${title}</span><span>${round.right} of ${need}</span>`;
  }
  const progress = () => round.type !== "lesson" ? "" : `<div class="progress" aria-hidden="true"><i style="width:${100 * round.right / LESSONS[lesson].need}%"></i></div>`;

  function ask() {
    const last = round.q?.title;
    do round.q = newQuestion(); while (!round.deck && round.q.title === last);
    const q = round.q;
    round.answered = false;
    round.hints = 0;
    const answers = q.kind === "yesno" ? [[1, "Yes"], [0, "No"]] : DAYS.map((d, i) => [i, q.kind === "day" ? `<kbd>${i}</kbd>${d}` : i]);
    show(`${above()}<section class="frame card question">
      <div class="status label">${status()}</div>${progress()}
      <p class="asking">${q.label}</p>
      <h2 tabindex="-1">${q.title}</h2>
      <div id="working"></div>
      <div class="answers ${q.kind}" role="group" aria-label="Answers">${answers.map(([value, text]) => `<button data-answer="${value}">${text}</button>`).join("")}</div>
      <div id="feedback" role="status"></div>
      <div class="row" id="buttons">${round.type === "practice" ? `<button class="btn quiet" data-hint>Hint</button>` : round.type === "lesson" ? `<button class="btn quiet" data-back>Look back</button>` : ""}</div>
    </section>`);
  }

  function hint() {
    const { date } = round.q;
    round.hints++;
    const step = STEPS[round.hints - 1];
    $("working").innerHTML = sum(date, round.hints);
    $("feedback").innerHTML = step === "total" ? "" : `<p>${hintText(date, step)}</p>`;
    if (round.hints === STEPS.length) {
      stage.querySelector("[data-hint]").remove();
      stage.querySelector("[data-answer]").focus({ preventScroll: true });
    }
  }

  function settle(given) {
    if (!round?.q || round.answered) return;
    const { q } = round, ok = given === q.answer, sprint = round.type === "sprint";
    round.answered = true;
    round.done++;
    if (ok) round.right++;
    if (round.type === "practice") round.streak = !ok ? 0 : round.streak + (round.hints ? 0 : 1);
    // A missed month comes back after two others.
    if (!ok && round.deck) round.deck.splice(2, 0, q.card);
    beep(ok);

    stage.querySelectorAll("[data-answer]").forEach(b => {
      b.disabled = true;
      if (+b.dataset.answer === q.answer) b.classList.add("good");
      else if (+b.dataset.answer === given) b.classList.add("bad");
    });
    stage.querySelector(".status").innerHTML = status();
    const bar = stage.querySelector(".progress");
    if (bar) bar.outerHTML = progress();
    const verdict = q.kind === "day" ? `It’s ${DAYS[q.answer]}.` : q.kind === "number" ? `It’s ${q.answer}.` : "";
    // The full sum is worth seeing in practice even when it's right.
    const why = !ok || round.type === "practice" ? q.why : "";
    $("working").innerHTML = "";
    $("feedback").innerHTML = `<p class="verdict">${ok ? "Right." : `Not quite. ${verdict}`}</p>${sprint ? "" : why}`;

    const finished = round.type === "lesson" && round.right === LESSONS[lesson].need;
    if (finished) return finishLesson();
    if (sprint || (ok && round.type === "lesson")) {
      $("buttons").innerHTML = "";
      round.next = setTimeout(ask, ok ? 500 : 1400);
      return;
    }
    $("buttons").innerHTML = `<button class="btn" data-next>Next</button>${round.type === "lesson" ? `<button class="btn quiet" data-back>Look back</button>` : ""}`;
    stage.querySelector("[data-next]").focus({ preventScroll: true });
  }

  function finishLesson() {
    const { done, right } = round, l = LESSONS[lesson], last = lesson === LESSONS.length - 1;
    learned[l.id] = true;
    WB.set("days.learned", learned);
    stop();
    show(above() + card(last ? "You know the trick" : `${l.name}: done`,
      `<p>${done === right ? "You didn’t miss any." : `You got there in ${done} tries.`} ${last ? "Practice makes it quick. Start with this year’s dates, then go further back." : `Next up: ${LESSONS[lesson + 1].title.toLowerCase()}.`}</p>`,
      `${last ? `<button class="btn" data-mode="practice">Practice</button>` : `<button class="btn" data-lesson="${lesson + 1}">Next step</button>`}<button class="btn quiet" data-drill>Do it again</button>`));
  }

  function tick() {
    if (Date.now() >= round.ends) return finishSprint();
    $("clock").textContent = `${secondsLeft()} seconds`;
  }

  function finishSprint() {
    const { right, done } = round, old = bests[settings.range] > 0 ? bests[settings.range] : 0, record = right > old;
    if (record) { bests[settings.range] = right; WB.set("days.bests", bests); }
    stop();
    show(above() + card(`${right} right`, `<p>${done ? `Out of ${done} answered.` : "No answers this time."} ${record && old ? `That beats your old best of ${old}.` : old ? `Your best is ${old}.` : ""}</p>`, `<button class="btn" data-sprint>Go again</button>`, "Time’s up"));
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

  // ---------- buttons and keys ----------

  document.querySelector(".page").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.mode) { settings.mode = d.mode; save(); drawMode(); $("modes").querySelector(`[data-mode="${d.mode}"]`).focus({ preventScroll: true }); }
    else if (d.range) {
      settings.range = d.range; save(); drawMode();
      stage.querySelector(`[data-range="${d.range}"]`).focus({ preventScroll: true });
    }
    else if (d.lesson) { stop(); lesson = +d.lesson; drawLesson(); }
    else if ("drill" in d) startLesson();
    else if ("back" in d) { stop(); drawLesson(); }
    else if ("sprint" in d) startSprint();
    else if ("hint" in d) hint();
    else if ("next" in d) ask();
    else if (d.answer) settle(+d.answer);
  });

  stage.addEventListener("input", e => {
    if (e.target.id !== "date") return;
    const [y, m, d] = e.target.value.split("-").map(Number);
    looked = y >= FIRST && y <= LAST ? { y, m, d } : null;
    drawFound();
  });

  // 0 to 6 answer with the number or the day; Y and N answer yes or no.
  document.addEventListener("keydown", e => {
    if (!round?.q || round.answered || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, select, textarea, .set-panel")) return;
    const key = e.key.toLowerCase();
    if (round.q.kind === "yesno" ? key === "y" || key === "n" : /^[0-6]$/.test(key)) settle(round.q.kind === "yesno" ? +(key === "y") : +key);
  });

  drawMode();
  opened = true;
})();
