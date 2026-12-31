// The site's own play screen: opening a game, scoring, restarting and leaving.
const test = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const BEST = "game-corner:best";
const GAMES = [
  { id: "snake", title: "Snake", help: "Use the arrow keys." },
  { id: "maze", title: "Maze" },
  { id: "chess", title: "Chess", page: "games/chess/index.html" },
  { id: "words", title: "Words", url: "https://words.example.com/" }
];

const openSite = options =>
  openPage("index.html", { ...options, scripts: { "js/games.js": `window.SECTIONS = [{ id: "learning", title: "Learning" }]; window.GAMES = ${JSON.stringify(GAMES)};` } });

// Runs something that changes the address, and waits until the site has reacted to it.
async function follow(page, move) {
  const moved = new Promise(done => page.window.addEventListener("hashchange", done, { once: true }));
  move();
  await moved;
  await page.settle();
}
const go = (page, hash) => follow(page, () => { page.window.location.hash = hash; });

// Registers a game that puts a board on the stage. Returns its rounds, newest last:
// { stage, game, cleaned: times cleaned up }. `during` runs inside the start function.
function addGame(page, id, during = () => {}) {
  const rounds = [];
  page.window.GameCorner.register(id, (stage, game) => {
    const round = { stage, game, cleaned: 0, foundEmpty: stage.childNodes.length === 0 };
    rounds.push(round);
    stage.append(`${id} board`);
    during(round);
    return () => { round.cleaned++; };
  });
  return rounds;
}

// Opens the site with Snake already being played.
async function playSnake(options, during) {
  const page = openSite(options);
  const rounds = addGame(page, "snake", during);
  await go(page, "#play-snake");
  assert.equal(rounds.length, 1);
  return { page, rounds, game: rounds[0].game };
}

const shown = (page, id) => !page.$(id).hidden;
const gameScripts = page => page.$$("script[src]").map(s => s.getAttribute("src"));
const lastScript = page => page.$$("script[src]").at(-1);

/* ---------- Opening ---------- */

test("a link straight to a game loads its file, then starts it", async t => {
  const page = openSite({ t, hash: "#play-snake" });
  assert.equal(shown(page, "#view-play"), true);
  assert.equal(shown(page, "#view-home"), false);
  assert.equal(page.$("#play-title").textContent, "Snake");
  assert.equal(page.$("#play-help").textContent, "Use the arrow keys.");
  assert.deepEqual(gameScripts(page), ["games/snake/game.js"]);
  assert.equal(shown(page, "#restart"), false, "nothing to restart yet");

  const rounds = addGame(page, "snake");
  page.fire(lastScript(page), "load");
  await page.settle();
  assert.equal(rounds.length, 1);
  assert.equal(page.$("#stage").textContent, "snake board");
  assert.equal(shown(page, "#restart"), true);
  assert.equal(shown(page, "#notice"), false);
});

test("a card opens its game and Back to games returns to the list", async t => {
  const page = openSite({ t });
  const rounds = addGame(page, "maze");
  const home = page.document.title;

  await follow(page, () => page.click('#game-list a[href="#play-maze"]'));
  assert.equal(shown(page, "#view-play"), true);
  assert.equal(rounds.length, 1);
  assert.notEqual(page.document.title, home);
  assert.ok(page.document.title.includes("Maze"));

  await follow(page, () => page.click("#view-play a[href]"));
  assert.equal(shown(page, "#view-home"), true);
  assert.equal(shown(page, "#view-play"), false);
  assert.equal(page.document.title, home);
  assert.equal(page.scrolls.at(-1).target.id, "games");
});

test("an unknown game, or one that lives elsewhere, says it isn't here", async t => {
  for (const id of ["nope", "", "chess", "words"]) {
    const page = openSite({ t, hash: `#play-${id}` });
    await page.settle();
    assert.equal(shown(page, "#view-play"), true, id);
    assert.equal(shown(page, "#notice"), true, id);
    assert.equal(shown(page, "#again"), false, id);
    assert.equal(shown(page, "#restart"), false, id);
    assert.deepEqual(gameScripts(page), [], `${id}: nothing to load`);
  }
});

test("a game whose file fails to load says so, and can be opened again", async t => {
  const page = openSite({ t, hash: "#play-snake" });
  page.fire(lastScript(page), "error");
  await page.settle();
  assert.equal(shown(page, "#notice"), true);
  assert.equal(shown(page, "#again"), false);
  assert.equal(shown(page, "#restart"), false);

  await go(page, "#games");
  await go(page, "#play-snake");
  assert.equal(shown(page, "#notice"), false);
  const rounds = addGame(page, "snake");
  page.fire(lastScript(page), "load");
  await page.settle();
  assert.equal(rounds.length, 1);
});

test("a game file that never registers its game says it didn't load", async t => {
  const page = openSite({ t, hash: "#play-snake" });
  addGame(page, "snaek");
  page.fire(lastScript(page), "load");
  await page.settle();
  assert.equal(shown(page, "#notice"), true);
  assert.equal(shown(page, "#restart"), false);
  assert.match(String(page.logged[0]), /snake/, "the console says which game");
});

test("a game that finishes loading after the player leaves doesn't start", async t => {
  const page = openSite({ t, hash: "#play-snake" });
  const script = lastScript(page);
  const maze = addGame(page, "maze");
  await go(page, "#play-maze");

  const snake = addGame(page, "snake");
  page.fire(script, "load");
  await page.settle();
  assert.equal(snake.length, 0);
  assert.equal(maze.length, 1);
  assert.equal(page.$("#stage").textContent, "maze board");

  await go(page, "#play-snake");
  assert.equal(snake.length, 1);
  assert.equal(gameScripts(page).length, 1, "the file isn't loaded twice");
});

test("a load that fails after the player leaves shows nothing", async t => {
  const page = openSite({ t, hash: "#play-snake" });
  const script = lastScript(page);
  addGame(page, "maze");
  await go(page, "#play-maze");
  page.fire(script, "error");
  await page.settle();
  assert.equal(shown(page, "#notice"), false);
  assert.equal(page.$("#stage").textContent, "maze board");
});

/* ---------- Scores ---------- */

test("the score shows as it changes and a first best score is saved", async t => {
  const { page, game } = await playSnake({ t });
  assert.equal(game.best, null);
  assert.equal(shown(page, "#play-score"), false);
  assert.equal(shown(page, "#play-best"), false);

  game.score(7);
  assert.equal(shown(page, "#play-score"), true);
  assert.equal(page.$("#score-now").textContent, "7");
  assert.equal(page.saved(BEST), undefined, "nothing is saved until the round ends");

  game.over(12);
  assert.equal(page.$("#score-now").textContent, "12");
  assert.equal(shown(page, "#notice"), true);
  assert.match(page.$("#notice-text").textContent, /\b12\b/);
  assert.equal(shown(page, "#play-best"), true);
  assert.equal(page.$("#score-best").textContent, "12");
  assert.equal(game.best, 12);
  assert.deepEqual(page.saved(BEST), { snake: 12 });

  await go(page, "#games");
  assert.match(page.$("#score-list").textContent, /Snake\s*12/);
});

test("a best score is replaced only when it's beaten", async t => {
  const { page, rounds } = await playSnake({ t, saved: { [BEST]: { snake: 20, maze: 3 } } });
  assert.equal(page.$("#score-best").textContent, "20");
  assert.equal(rounds[0].game.best, 20);
  const titles = [];
  for (const [score, best] of [[19, 20], [20, 20], [21, 21]]) {
    rounds.at(-1).game.over(score);
    assert.deepEqual(page.saved(BEST), { snake: best, maze: 3 }, `after scoring ${score}`);
    assert.equal(page.$("#score-best").textContent, String(best));
    titles.push(page.$("#notice-title").textContent);
    page.click("#again");
  }
  assert.equal(titles[0], titles[1]);
  assert.notEqual(titles[2], titles[1], "a new best is announced");
});

test("over() with no number uses the current score", async t => {
  const { page, rounds } = await playSnake({ t });
  rounds[0].game.over();
  assert.match(page.$("#notice-text").textContent, /\b0\b/);
  assert.equal(page.saved(BEST), undefined, "zero isn't a best score");

  page.click("#again");
  rounds[1].game.score(9);
  rounds[1].game.over();
  assert.match(page.$("#notice-text").textContent, /\b9\b/);
  assert.deepEqual(page.saved(BEST), { snake: 9 });
});

test("nothing counts after a round has ended", async t => {
  const { page, game } = await playSnake({ t });
  game.over(5);
  game.score(50);
  game.over(500);
  assert.equal(page.$("#score-now").textContent, "5");
  assert.match(page.$("#notice-text").textContent, /\b5\b/);
  assert.deepEqual(page.saved(BEST), { snake: 5 });
});

test("a round the player restarted or left can't change anything", async t => {
  const { page, rounds } = await playSnake({ t });
  const maze = addGame(page, "maze");
  page.click("#restart");
  rounds[0].game.score(50);
  rounds[0].game.over(50);
  assert.equal(shown(page, "#play-score"), false);
  assert.equal(shown(page, "#notice"), false);

  await go(page, "#play-maze");
  rounds[1].game.over(60);
  assert.equal(shown(page, "#notice"), false);
  assert.equal(page.saved(BEST), undefined);

  maze[0].game.over(2);
  assert.deepEqual(page.saved(BEST), { maze: 2 }, "the open game still counts");
});

test("with storage blocked, best scores last until the page closes", async t => {
  const { page, game } = await playSnake({ t, storageBlocked: true });
  game.over(8);
  assert.equal(page.$("#score-best").textContent, "8");
  await go(page, "#games");
  assert.match(page.$("#score-list").textContent, /8/);
  assert.deepEqual(page.errors, []);
});

/* ---------- Rounds ---------- */

test("Play again and Restart both begin a fresh round", async t => {
  const { page, rounds } = await playSnake({ t });
  for (const button of ["#again", "#restart"]) {
    const before = rounds.length;
    rounds.at(-1).game.over(4);
    assert.equal(shown(page, "#again"), true);
    assert.equal(page.document.activeElement.id, "again", "Play again is ready for the keyboard");
    page.click(button);
    assert.equal(rounds.length, before + 1);
    assert.equal(rounds.at(-1).foundEmpty, true, "the last round's board is gone");
    assert.equal(page.$("#stage").textContent, "snake board");
    assert.equal(shown(page, "#notice"), false);
    assert.equal(shown(page, "#play-score"), false);
  }
});

test("a game is cleaned up once, when its round is replaced or the player leaves", async t => {
  const { page, rounds } = await playSnake({ t });
  rounds[0].game.over(1);
  assert.equal(rounds[0].cleaned, 0, "the finished board stays up behind the notice");
  page.click("#restart");
  assert.deepEqual(rounds.map(r => r.cleaned), [1, 0]);
  await go(page, "#games");
  assert.deepEqual(rounds.map(r => r.cleaned), [1, 1]);
  assert.equal(page.$("#stage").childNodes.length, 0);
  await go(page, "#play-snake");
  assert.deepEqual(rounds.map(r => r.cleaned), [1, 1, 0]);
});

test("a game that fails to start says so and can be tried again", async t => {
  let broken = true;
  const { page, rounds } = await playSnake({ t }, () => { if (broken) throw new Error("no board"); });
  assert.equal(shown(page, "#notice"), true);
  assert.equal(shown(page, "#again"), true);
  assert.match(String(page.logged[0]), /no board/);

  broken = false;
  page.click("#again");
  assert.equal(shown(page, "#notice"), false);
  assert.equal(rounds[1].foundEmpty, true);
  assert.equal(page.$("#stage").textContent, "snake board");
});

test("a game that fails while cleaning up doesn't trap the player", async t => {
  const page = openSite({ t });
  page.window.GameCorner.register("snake", stage => {
    stage.append("snake board");
    return () => { throw new Error("clean-up broke"); };
  });
  const maze = addGame(page, "maze");
  await go(page, "#play-snake");
  await go(page, "#play-maze");
  assert.match(String(page.logged[0]), /clean-up broke/);
  assert.equal(maze[0].foundEmpty, true);
  assert.equal(page.$("#play-title").textContent, "Maze");
  assert.deepEqual(page.errors, []);
});

/* ---------- Keys and full screen ---------- */

test("arrow keys and space don't scroll the page during a game", async t => {
  const page = openSite({ t });
  const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "];
  const blocked = target => keys.filter(key => !page.key(target, key));
  assert.deepEqual(blocked("body"), [], "the homepage scrolls as usual");

  addGame(page, "snake", ({ stage }) => stage.append(page.document.createElement("input")));
  await go(page, "#play-snake");
  assert.deepEqual(blocked("#stage"), keys);
  assert.equal(page.key("#stage", "Tab"), true);
  assert.deepEqual(blocked("#stage input"), [], "typing in a field works");
  assert.deepEqual(blocked("#restart"), [], "space still presses a button");

  await go(page, "#games");
  assert.deepEqual(blocked("body"), []);
});

test("full screen is offered only where the browser allows it", async t => {
  const without = await playSnake({ t });
  assert.equal(shown(without.page, "#fullscreen"), false);

  const { page } = await playSnake({ t, before: window => { window.document.fullscreenEnabled = true; } });
  assert.equal(shown(page, "#fullscreen"), true);
  let asked = 0;
  page.$("#cabinet").requestFullscreen = () => { asked++; return Promise.reject(new Error("refused")); };
  page.click("#fullscreen");
  await page.settle();   // a refusal must not surface as an uncaught error
  assert.equal(asked, 1);
  assert.deepEqual(page.errors, []);
});
