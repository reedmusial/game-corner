// The homepage: game cards, best scores and the joystick.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { openPage, ROOT } = require("./helpers/page.js");

const BEST = "game-corner:best";
const SNAKE = { id: "snake", title: "Snake", blurb: "Eat and grow." };
const MAZE = { id: "maze", title: "Maze", blurb: "Find the way out." };
const OWN_PAGE = { id: "chess", title: "Chess", blurb: "A classic.", page: "games/chess/index.html" };
const ELSEWHERE = { id: "words", title: "Words", blurb: "Guess it.", url: "https://www.words.example.com/daily" };

const SECTIONS = [{ id: "learning", title: "Learning" }, { id: "favorites", title: "Favorites", note: "By others." }];

const openHome = (games, options) =>
  openPage("index.html", { ...options, scripts: { "js/games.js": `window.SECTIONS = ${JSON.stringify(SECTIONS)}; window.GAMES = ${JSON.stringify(games)};` } });
const cards = page => page.$$("#game-list a");
const text = el => el.textContent.replace(/\s+/g, " ").trim();
// What each section shows: its title, its note, and the titles of its games.
const sectionsShown = page => page.$$("#game-list section").map(s =>
  [text(s.querySelector("h2")), s.querySelector(".note") ? text(s.querySelector(".note")) : "", [...s.querySelectorAll("h3")].map(text)]);

/* ---------- Games ---------- */

test("every game in the real list has its own id and points to files that exist", t => {
  const page = openPage("index.html", { t });
  const games = [...page.window.GAMES];
  assert.equal(cards(page).length, games.length);
  assert.equal(new Set(games.map(g => g.id)).size, games.length, "two games share an id");
  for (const g of games) {
    assert.match(g.id, /^[a-z0-9-]+$/);
    assert.ok(g.title, `${g.id} needs a title`);
    const files = [g.cover, g.url ? null : g.page || `games/${g.id}/game.js`].filter(Boolean);
    for (const file of files) assert.ok(fs.existsSync(path.join(ROOT, file)), `${g.id}: ${file} is missing`);
  }
});

test("each game gets a card with its title and blurb, in list order", t => {
  const page = openHome([MAZE, SNAKE, OWN_PAGE], { t });
  const shown = cards(page).map(text);
  assert.equal(shown.length, 3);
  [MAZE, SNAKE, OWN_PAGE].forEach((g, i) => {
    assert.ok(shown[i].includes(g.title) && shown[i].includes(g.blurb), shown[i]);
  });
  assert.equal(page.$("#view-play").hidden, true);
});

test("a card opens the play screen, the game's own page, or another site in a new tab", t => {
  const page = openHome([SNAKE, OWN_PAGE, ELSEWHERE], { t });
  const [snake, chess, words] = cards(page);

  assert.equal(snake.getAttribute("href"), "#play-snake");
  assert.equal(chess.getAttribute("href"), "games/chess/index.html");
  for (const card of [snake, chess]) assert.equal(card.target, "");

  assert.equal(words.href, "https://www.words.example.com/daily");
  assert.equal(words.target, "_blank");
  assert.match(words.rel, /\bnoopener\b/);
  assert.ok(text(words).includes("Opens words.example.com in"), "says which site it opens, without the www");
});

test("text from the games list is shown as written, never run as HTML", t => {
  const nasty = `<img src=x onerror="window.hacked = 1"> & 'co'`;
  const quoted = `x" onclick="window.hacked = 1`;
  const page = openHome([
    { id: "a", title: nasty, blurb: nasty, color: quoted, cover: quoted },
    { id: "b", title: "B", page: quoted }
  ], { t, saved: { [BEST]: { a: 5 } } });

  assert.equal(page.$("#game-list h3").textContent, nasty);
  assert.ok(cards(page)[0].textContent.split(nasty).length === 3, "title and blurb both appear as text");
  assert.ok(page.$("#score-list").textContent.includes(nasty));
  assert.equal(page.$$("#game-list img").length, 1, "only the cover is a picture");
  assert.equal(page.$("#game-list img").getAttribute("src"), quoted);
  assert.equal(cards(page)[1].getAttribute("href"), quoted);
  assert.equal(page.$$("#view-home [onclick], #view-home [onerror]").length, 0);
});

test("shows today's date", t => {
  const page = openHome([SNAKE], { t, now: "2026-03-04T12:00:00" });   // no Z: noon wherever the test runs
  assert.equal(text(page.$("#today")), "Wednesday, March 4, 2026");
});

test("the real sections hold the right games", t => {
  assert.deepEqual(sectionsShown(openPage("index.html", { t })), [
    ["Learning games", "", ["Periodic Table", "Area Codes", "Clue Corner", "Bone Atlas", "Heart Atlas"]],
    ["Games I love", "Made by other people.", ["Krillion", "Wordle", "The Mini", "Connections"]],
    ["Tips and tricks", "Handy things to know in everyday life.", ["Name That Day", "Morse Code", "Braille", "Mental Math"]]
  ]);
});

test("each game goes in its own section, or the first one if its section isn't there", t => {
  const page = openHome([{ ...SNAKE, section: "favorites" }, { ...MAZE, section: "learning" }, { ...OWN_PAGE, section: "typo" }, ELSEWHERE], { t });
  assert.deepEqual(sectionsShown(page), [["Learning", "", ["Maze", "Chess", "Words"]], ["Favorites", "By others.", ["Snake"]]]);
});

test("a section with nothing in it says so", t => {
  const page = openHome([], { t });
  assert.equal(cards(page).length, 0);
  assert.deepEqual(sectionsShown(page), [["Learning", "Coming soon.", []], ["Favorites", "By others. Coming soon.", []]]);
  assert.equal(page.$("#scores").hidden, true);
  assert.deepEqual(page.errors, []);
});

/* ---------- Best scores ---------- */

test("best scores appear only for listed games that have one", t => {
  const page = openHome([SNAKE, MAZE], { t, saved: { [BEST]: { maze: 42, "removed-game": 99 } } });
  assert.equal(page.$("#scores").hidden, false);
  const rows = page.$$("#score-list li").map(text);
  assert.equal(rows.length, 1);
  assert.match(rows[0], /Maze.*42/);
  const [snake, maze] = cards(page).map(text);
  assert.match(maze, /best.*42/i);
  assert.doesNotMatch(snake, /best/i);
});

test("the scores section stays hidden until a listed game has a score", t => {
  for (const saved of [{}, { [BEST]: { "removed-game": 99 } }]) {
    const page = openHome([SNAKE, MAZE], { t, saved });
    assert.equal(page.$("#scores").hidden, true, JSON.stringify(saved));
  }
});

test("clearing scores takes a second click", t => {
  const page = openHome([SNAKE], { t, saved: { [BEST]: { snake: 42 } } });
  const before = text(page.$("#clear-scores"));

  page.click("#clear-scores");
  assert.notEqual(text(page.$("#clear-scores")), before, "the button asks first");
  assert.deepEqual(page.saved(BEST), { snake: 42 });
  assert.equal(page.$("#scores").hidden, false);

  page.click("#clear-scores");
  assert.deepEqual(page.saved(BEST), {});
  assert.equal(page.$("#scores").hidden, true);
  assert.doesNotMatch(text(cards(page)[0]), /42/);
});

test("leaving the clear button cancels the first click", t => {
  const page = openHome([SNAKE], { t, saved: { [BEST]: { snake: 42 } } });
  const button = page.$("#clear-scores"), before = text(button);
  button.focus();
  button.click();
  button.blur();
  assert.equal(text(button), before);
  button.click();
  assert.deepEqual(page.saved(BEST), { snake: 42 }, "the next click only asks again");
});

test("the homepage still works when saved scores are unreadable or storage is blocked", t => {
  for (const options of [{ savedRaw: { [BEST]: "{oops" } }, { saved: { [BEST]: null } }, { storageBlocked: true }]) {
    const page = openHome([SNAKE, MAZE], { t, ...options });
    assert.equal(cards(page).length, 2, JSON.stringify(options));
    assert.equal(page.$("#scores").hidden, true);
    assert.deepEqual(page.errors, []);
  }
});

test("saved scores of the wrong kind don't break the homepage", t => {
  for (const wrong of [5, "oops", { snake: null }]) {
    const page = openHome([SNAKE, MAZE], { t, saved: { [BEST]: wrong } });
    assert.equal(cards(page).length, 2, JSON.stringify(wrong));
    assert.deepEqual(page.errors, []);
  }
});

/* ---------- Joystick ---------- */

// Opens the homepage with a joystick that can be dragged. Two screen pixels are one unit of the drawing.
function openJoystick(options) {
  const page = openHome([SNAKE], options);
  const stick = page.$("#stick"), idle = page.waiting();
  const captured = [];
  stick.setPointerCapture = id => { captured.push(id); };
  stick.getScreenCTM = () => ({ a: 2 });
  const send = (type, x, y, extra) => page.fire("#knob", type, { button: 0, pointerId: 1, clientX: x, clientY: y, ...extra });
  return {
    page, captured,
    down: (x, y, extra) => send("pointerdown", x, y, extra),
    move: (x, y, extra) => send("pointermove", x, y, extra),
    letGo: (extra) => { send("pointerup", 0, 0, extra); send("lostpointercapture", 0, 0, extra); },
    // How far the knob is from upright, in units of the drawing.
    knob() {
      const found = /translate\(([^)]*)\)/.exec(page.$("#knob").style.transform);
      const [x = 0, y = 0] = found ? found[1].split(",").map(parseFloat) : [];   // jsdom leaves out a zero y
      return { x, y };
    },
    moving: () => page.waiting() > idle
  };
}

test("the joystick follows the pointer while held", t => {
  const stick = openJoystick({ t });
  stick.move(140, 100);
  assert.deepEqual(stick.knob(), { x: 0, y: 0 }, "passing over it does nothing");
  stick.down(100, 100);
  assert.deepEqual(stick.knob(), { x: 0, y: 0 }, "grabbing it off-centre doesn't make it jump");
  assert.deepEqual(stick.captured, [1], "keeps hold when the pointer leaves the stick");
  stick.move(140, 120);
  assert.deepEqual(stick.knob(), { x: 20, y: 10 });
  stick.move(80, 90);
  assert.deepEqual(stick.knob(), { x: -10, y: -5 });
});

test("only the main button drags the joystick", t => {
  const stick = openJoystick({ t });
  for (const button of [1, 2]) {
    stick.down(100, 100, { button });
    stick.move(140, 120);
    assert.deepEqual(stick.knob(), { x: 0, y: 0 });
  }
});

test("the joystick stops at its reach however far the pointer goes", t => {
  const stick = openJoystick({ t });
  stick.down(0, 0);
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
    stick.move(x * 2000, y * 2000);
    const far = stick.knob();
    stick.move(x * 9000, y * 9000);
    const further = stick.knob();
    assert.ok(Math.hypot(far.x - further.x, far.y - further.y) < 0.001, `no limit towards ${x}, ${y}`);
    // The knob's middle is 208 above the base, so its travel has to be well short of that.
    assert.ok(Math.hypot(far.x, far.y) < 150, `too far towards ${x}, ${y}`);
    assert.deepEqual([Math.sign(far.x), Math.sign(far.y)], [x, y]);
  }
});

test("letting go springs the joystick back to rest, then stops drawing", t => {
  const stick = openJoystick({ t });
  stick.down(0, 0);
  stick.move(100, 0);
  stick.letGo();
  stick.page.tick(32);
  const { x } = stick.knob();
  assert.ok(x > 0 && x < 50, `should be on its way back, is at ${x}`);
  stick.move(180, 0);
  assert.equal(stick.knob().x, x, "it no longer follows the pointer");
  stick.page.tick(5000);
  assert.deepEqual(stick.knob(), { x: 0, y: 0 });
  assert.equal(stick.moving(), false);
});

test("the joystick can be caught while it springs back", t => {
  const stick = openJoystick({ t });
  stick.down(0, 0);
  stick.move(100, 0);
  stick.letGo();
  stick.page.tick(32);
  const caught = stick.knob();
  stick.down(300, 300);
  stick.page.tick(500);
  assert.deepEqual(stick.knob(), caught, "holds still where it was caught");
  stick.move(304, 300);
  assert.ok(Math.abs(stick.knob().x - (caught.x + 2)) < 0.001);
});

test("with reduced motion the joystick returns at once", t => {
  const stick = openJoystick({ t, reducedMotion: true });
  stick.down(0, 0);
  stick.move(100, 40);
  stick.letGo();
  assert.deepEqual(stick.knob(), { x: 0, y: 0 });
  assert.equal(stick.moving(), false);
});

test("a second pointer can't move the joystick", t => {
  const stick = openJoystick({ t });
  stick.down(0, 0);
  stick.move(20, 0);
  stick.down(200, 200, { pointerId: 2 });
  stick.move(260, 260, { pointerId: 2 });
  assert.deepEqual(stick.knob(), { x: 10, y: 0 });
  stick.move(40, 0);
  assert.deepEqual(stick.knob(), { x: 20, y: 0 }, "the first pointer still has it");
});

// Browsers capture every touch by themselves, so lifting any finger sends lostpointercapture.
test("lifting a second finger doesn't drop the joystick", t => {
  const stick = openJoystick({ t });
  stick.down(0, 0);
  stick.move(20, 0);
  stick.down(200, 200, { pointerId: 2 });
  stick.letGo({ pointerId: 2 });
  stick.move(40, 0);
  assert.deepEqual(stick.knob(), { x: 20, y: 0 });
});
