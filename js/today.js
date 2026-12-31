/* The top of the homepage: the greeting, the date, and three things that change each day. */
(() => {
  const $ = id => document.getElementById(id);
  let day;   // days since 1970, by the visitor's own calendar

  function draw() {
    const now = new Date(), hour = now.getHours();
    day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5;
    $("greeting").textContent = hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 18 ? "Good afternoon" : "Good evening";
    $("today").textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    drawFact();
    drawClue();
    drawElement();
  }

  // The answer is kept for the day, so coming back doesn't ask again.
  function drawFact() {
    const [statement, truth, why] = FACTS[day % FACTS.length], mine = WB.get("fact", null);
    const answered = mine?.day === day;
    $("fact").textContent = statement;
    $("fact-choices").hidden = answered;
    $("fact-answer").textContent = !answered ? "" : `${mine.said === truth ? "Right" : "Not quite"}, it’s ${truth}. ${why}`;
  }

  $("fact-choices").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    WB.set("fact", { day, said: b.value === "true" });
    drawFact();
    $("fact-answer").focus();
  });

  // The same clue Clue Corner shows today, and how far the visitor has got with it.
  function drawClue() {
    const n = Math.max(0, day - Date.parse(FIRST_DAY + "T00:00Z") / 864e5), clue = CLUES[n % CLUES.length];
    const mine = WB.get("clue.days", null)?.[n], started = mine?.a === clue.answer;
    $("daily-clue").textContent = `${Wordplay.text(clue)} (${clue.answer.length})`;
    $("clue-state").textContent = !started ? "A new one comes out every day." : mine.done ? "Solved. The next one comes out tomorrow." : "You’ve started this one.";
  }

  function drawElement() {
    const e = ELEMENTS[day * 41 % 94];   // jumps around the 94 found in nature, and gets to all of them
    $("element").textContent = e.name;
    $("element").href = `games/periodic-table/index.html#${e.n}`;
    $("element-about").textContent = e.clue;
  }

  draw();
  // Catches up after midnight, or after coming back from a game.
  addEventListener("pageshow", e => { if (e.persisted) draw(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) draw(); });
})();
