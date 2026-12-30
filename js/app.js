/* Site shell: shows the homepage or a game, loads game files, keeps best scores. */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const games = window.GAMES;
  const siteName = document.title;

  /* ---------- Best scores (saved in this browser) ---------- */

  const KEY = "game-corner:best";
  let best = {};
  try { best = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* storage unavailable */ }

  function saveBest() {
    try { localStorage.setItem(KEY, JSON.stringify(best)); } catch { /* storage unavailable */ }
  }

  /* ---------- Homepage ---------- */

  function renderHome() {
    $("no-games").hidden = games.length > 0;
    $("game-list").hidden = games.length === 0;
    $("game-list").innerHTML = games.map(g => `
      <a class="card" href="#play-${esc(g.id)}">
        <span class="cover" style="--c:${esc(g.color || "#2456e6")}">
          ${g.cover ? `<img src="${esc(g.cover)}" alt="">` : esc(g.title[0])}
        </span>
        <span class="info">
          <h3>${esc(g.title)}</h3>
          <span>${esc(g.blurb || "")}</span>
          ${g.id in best ? `<small>Your best: ${best[g.id].toLocaleString()}</small>` : ""}
        </span>
      </a>`).join("");

    const scored = games.filter(g => g.id in best);
    $("score-list").hidden = $("clear-scores").hidden = scored.length === 0;
    $("no-scores").hidden = scored.length > 0;
    $("score-list").innerHTML = scored.map(g =>
      `<li><span>${esc(g.title)}</span><b>${best[g.id].toLocaleString()}</b></li>`).join("");
    $("clear-scores").textContent = "Clear scores";
  }

  // First click asks, second click clears.
  $("clear-scores").addEventListener("click", e => {
    if (e.target.textContent === "Clear scores") {
      e.target.textContent = "Clear them all?";
      return;
    }
    best = {};
    saveBest();
    renderHome();
  });
  $("clear-scores").addEventListener("blur", e => { e.target.textContent = "Clear scores"; });

  /* ---------- Playing a game ---------- */

  const starters = {};   // game id -> start function
  let current = null;    // id of the open game
  let round = 0;         // goes up each round, so an old round can't change a new one
  let cleanUp = null;

  window.GameCorner = { register(id, start) { starters[id] = start; } };

  function loadGame(id) {
    if (starters[id]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `games/${id}/game.js`;
      script.onload = () => starters[id] ? resolve() : reject(new Error(`games/${id}/game.js did not register "${id}"`));
      script.onerror = () => reject(new Error(`Could not load games/${id}/game.js`));
      document.body.append(script);
      script.addEventListener("error", () => script.remove());
    });
  }

  function notice(title, text, canReplay) {
    $("notice-title").textContent = title;
    $("notice-text").textContent = text;
    $("again").hidden = !canReplay;
    $("notice").hidden = false;
    if (canReplay) $("again").focus({ preventScroll: true });
  }

  function showBest() {
    $("play-best").hidden = !(current in best);
    $("score-best").textContent = (best[current] ?? 0).toLocaleString();
  }

  function endRound() {
    round++;
    const stop = cleanUp;
    cleanUp = null;
    try { stop?.(); } catch (err) { console.error(err); }
    $("stage").replaceChildren();
  }

  function startRound() {
    endRound();
    const id = current, mine = round;
    let score = 0, done = false;
    $("notice").hidden = true;
    $("play-score").hidden = true;
    showBest();

    const game = {
      get best() { return best[id] ?? null; },
      score(n) {
        if (mine !== round || done) return;
        score = n;
        $("score-now").textContent = n.toLocaleString();
        $("play-score").hidden = false;
      },
      over(n = score) {
        if (mine !== round || done) return;
        game.score(n);
        done = true;
        const record = n > (best[id] ?? 0);
        if (record) { best[id] = n; saveBest(); showBest(); }
        notice(record ? "New best score" : "Game over", `You scored ${n.toLocaleString()}.`, true);
      }
    };

    try {
      const stop = starters[id]($("stage"), game);
      if (typeof stop === "function") cleanUp = stop;
    } catch (err) {
      console.error(err);
      notice("Something went wrong", "This game hit an error while starting.", true);
    }
  }

  async function openGame(id) {
    const info = games.find(g => g.id === id);
    current = id;
    $("notice").hidden = true;
    $("play-score").hidden = true;
    $("restart").hidden = $("fullscreen").hidden = true;
    showBest();
    $("play-title").textContent = info ? info.title : "Game not found";
    $("play-help").textContent = info?.help || "";
    document.title = info ? `${info.title} | ${siteName}` : siteName;
    scrollTo({ top: 0, behavior: "instant" });
    $("play-title").focus({ preventScroll: true });
    if (!info) return notice("That game isn't here", "Head back to the games list to pick another one.", false);

    const mine = round;
    try {
      await loadGame(id);
    } catch (err) {
      console.error(err);
      if (mine === round) notice("This game didn't load", "Go back to the games list and try opening it again.", false);
      return;
    }
    if (mine !== round) return;   // the player left while it was loading
    $("restart").hidden = false;
    $("fullscreen").hidden = !document.fullscreenEnabled;
    startRound();
  }

  $("restart").addEventListener("click", e => { e.target.blur(); startRound(); });
  $("again").addEventListener("click", startRound);
  $("fullscreen").addEventListener("click", e => {
    e.target.blur();
    $("cabinet").requestFullscreen().catch(() => {});
  });

  // Stop arrow keys and space from scrolling the page while a game is open.
  addEventListener("keydown", e => {
    const scrolls = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key);
    if (current && scrolls && !e.target.closest?.("a, button, input, textarea, select")) e.preventDefault();
  });

  /* ---------- Moving between pages ---------- */

  // #play-<id> opens a game; anything else is a place on the homepage.
  function route() {
    const hash = location.hash.slice(1);
    const id = hash.startsWith("play-") ? hash.slice(5) : null;
    endRound();
    $("view-home").hidden = id !== null;
    $("view-play").hidden = id === null;
    if (id !== null) return openGame(id);
    current = null;
    document.title = siteName;
    renderHome();
    if (hash) $(hash)?.scrollIntoView();
  }
  addEventListener("hashchange", route);
  route();

  /* ---------- The joystick on the homepage leans toward the pointer ---------- */

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("home").addEventListener("pointermove", e => {
      const lean = (e.clientX / innerWidth - 0.35) * 40;
      $("stick").style.transform = `rotate(${Math.max(-18, Math.min(18, lean))}deg)`;
    });
    $("home").addEventListener("pointerleave", () => { $("stick").style.transform = ""; });
  }
}
