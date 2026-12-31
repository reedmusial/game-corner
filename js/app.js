/* Site shell: shows the homepage or a game, loads game files, keeps best scores. */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const games = window.GAMES, sections = window.SECTIONS;
  const siteName = document.title;

  /* ---------- Best scores (saved in this browser) ---------- */

  const KEY = "game-corner:best";
  let best = {};
  try {
    // Only real scores, in case what's saved is damaged.
    const saved = Object.entries(JSON.parse(localStorage.getItem(KEY)) || {});
    best = Object.fromEntries(saved.filter(([, score]) => Number.isFinite(score)));
  } catch { /* storage unavailable */ }

  function saveBest() {
    try { localStorage.setItem(KEY, JSON.stringify(best)); } catch { /* storage unavailable */ }
  }

  /* ---------- Homepage ---------- */

  const card = g => `
      <a class="card" ${g.url ? `href="${esc(g.url)}" target="_blank" rel="noopener"` : `href="${esc(g.page || `#play-${g.id}`)}"`}>
        <span class="cover" style="--c:${esc(g.color || "#2456e6")}">
          ${g.cover ? `<img src="${esc(g.cover)}" alt="">` : esc(g.title[0])}
        </span>
        ${g.icon ? `<img class="icon" src="${esc(g.icon)}" alt="">` : ""}
        <span class="info">
          <h3>${esc(g.title)}</h3>
          <span>${esc(g.blurb || "")}</span>
          ${g.url ? `<small>Opens ${esc(new URL(g.url).hostname.replace(/^www\./, ""))} in a new tab</small>` : ""}
          ${g.id in best ? `<small>Your best: ${best[g.id].toLocaleString()}</small>` : ""}
        </span>
      </a>`;

  function renderHome() {
    $("game-list").innerHTML = sections.map(s => {
      // A game whose section is missing or misspelled goes in the first one, so it can't disappear.
      const list = games.filter(g => (sections.find(x => x.id === g.section) || sections[0]) === s);
      const note = [s.note, list.length ? "" : "Coming soon."].filter(Boolean).join(" ");
      return `
    <section>
      <h2>${esc(s.title)}</h2>
      ${note ? `<p class="note">${esc(note)}</p>` : ""}
      ${list.length ? `<div class="cards">${list.map(card).join("")}</div>` : ""}
    </section>`;
    }).join("");

    const scored = games.filter(g => g.id in best);
    $("scores").hidden = scored.length === 0;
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
    const info = games.find(g => g.id === id && !g.url && !g.page);   // these have no play screen here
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

  /* ---------- The joystick on the homepage: drag it, let go and it springs back ---------- */

  {
    const LENGTH = 208;                           // base to middle of the knob, in SVG units
    const REACH = { side: 90, away: 36, near: 60 };  // how far the knob can travel
    const DAMPING = 9;                            // lower wobbles more when let go
    const stick = $("stick");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0, y = 0, vx = 0, vy = 0;             // knob's offset from upright, and its speed
    let grab = null;                              // pointer position minus knob offset, while held
    let frame = 0, last = 0;

    function draw() {
      const angle = Math.atan2(x, LENGTH - y);
      $("shaft").style.transform = `rotate(${angle}rad) scaleY(${Math.hypot(x, LENGTH - y) / LENGTH})`;
      $("knob").style.transform = `translate(${x}px, ${y}px) scale(${1 + y / 500})`;   // nearer looks bigger
    }

    function step(now) {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      vx -= (x * 320 + vx * DAMPING) * dt;
      vy -= (y * 320 + vy * DAMPING) * dt;
      x += vx * dt;
      y += vy * dt;
      const moving = Math.hypot(x, y) > 0.1 || Math.hypot(vx, vy) > 1;
      if (!moving) x = y = vx = vy = 0;
      draw();
      frame = moving ? requestAnimationFrame(step) : 0;
    }

    const scale = () => stick.getScreenCTM().a;   // screen pixels per SVG unit

    stick.addEventListener("pointerdown", e => {
      if (e.button !== 0 || grab) return;
      stick.setPointerCapture(e.pointerId);
      stick.classList.add("held");
      cancelAnimationFrame(frame);
      frame = vx = vy = 0;
      grab = { id: e.pointerId, x: e.clientX / scale() - x, y: e.clientY / scale() - y };
    });

    // Fires on release and also if the browser cancels the drag. Another finger lifting doesn't count.
    stick.addEventListener("lostpointercapture", e => {
      if (e.pointerId !== grab?.id) return;
      grab = null;
      stick.classList.remove("held");
      if (calm.matches) { x = y = 0; draw(); return; }
      last = performance.now();
      frame = requestAnimationFrame(step);
    });

    stick.addEventListener("pointermove", e => {
      if (e.pointerId !== grab?.id) return;
      x = e.clientX / scale() - grab.x;
      y = e.clientY / scale() - grab.y;
      const over = Math.hypot(x / REACH.side, y / (y < 0 ? REACH.away : REACH.near));
      if (over > 1) { x /= over; y /= over; }
      draw();
    });
  }
}
