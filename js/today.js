/* The top of the homepage: the greeting, the date and the word of the day. */
(() => {
  const $ = id => document.getElementById(id);

  function draw() {
    const now = new Date(), hour = now.getHours();
    const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5;   // days since 1970, by the visitor's own calendar
    $("greeting").textContent = hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 18 ? "Good afternoon" : "Good evening";
    $("today").textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

    const [word, kind, meaning, example] = WORDS[day % WORDS.length];
    $("word").textContent = word;
    $("word-kind").textContent = kind;
    $("word-meaning").textContent = meaning;
    $("word-example").textContent = `“${example}”`;
  }

  draw();
  // Catches up after midnight.
  addEventListener("pageshow", e => { if (e.persisted) draw(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) draw(); });
})();
