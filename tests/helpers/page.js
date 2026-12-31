/*
  Opens one of the site's real pages for a test, with its own scripts running in order.

    const page = openPage("games/periodic-table/index.html", { saved: { "wb.look": { sound: false } } });
    page.click('[data-step="1"]');
    page.$("#prompt h2").textContent;
    page.tick(550);            // time only moves when a test moves it
    page.saved("wb.look");     // what the page has stored
    page.close();              // or pass the test's `t` as { t } to close it automatically

  Options
    saved     what is in localStorage before the page opens: { key: value }. Values are stored as JSON;
              use `savedRaw` for text that should go in exactly as written.
    hash      "#play-some-game"
    now       the starting time, as a date string or milliseconds
    seed      changes the "random" numbers. The same seed always gives the same page.
    before    before(window) runs before any of the page's scripts, to replace something in the browser
    scripts   { "js/games.js": "window.GAMES = []" } swaps a script's contents for a test's own
    storageBlocked   true makes every use of localStorage throw, like a browser with storage turned off
    reducedMotion    true answers yes to prefers-reduced-motion
    confirm   what confirm() answers (default true)
*/
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM, VirtualConsole } = require("jsdom");

const ROOT = path.join(__dirname, "..", "..");
const START = "2026-01-15T12:00:00Z";

// Time that only moves when tick() is called. Covers timers, animation frames, Date and performance.now().
function fakeClock(window, startAt) {
  let now = startAt, nextId = 1;
  const jobs = new Map();
  const add = (fn, wait, every) => {
    const id = nextId++;
    jobs.set(id, { fn, at: now + Math.max(0, +wait || 0), every, id });
    return id;
  };
  const cancel = id => { jobs.delete(id); };
  window.setTimeout = (fn, wait, ...args) => add(() => fn(...args), wait, null);
  window.setInterval = (fn, wait, ...args) => add(() => fn(...args), wait, Math.max(1, +wait || 1));
  window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = cancel;
  window.requestAnimationFrame = fn => add(() => fn(now - startAt), 16, null);
  window.performance.now = () => now - startAt;
  window.__now = () => now;
  window.eval(`{
    const Real = Date;
    window.Date = class Date extends Real {
      constructor(...args) { if (args.length) super(...args); else super(window.__now()); }
      static now() { return window.__now(); }
    };
  }`);
  return {
    now: () => now,
    waiting: () => jobs.size,
    tick(ms) {
      const end = now + ms;
      for (;;) {
        const job = [...jobs.values()].filter(j => j.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0];
        if (!job) break;
        now = Math.max(now, job.at);
        if (job.every) job.at = now + job.every; else jobs.delete(job.id);
        job.fn();
      }
      now = end;
    }
  };
}

// Repeatable "random" numbers (mulberry32).
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function openPage(file, options = {}) {
  const { saved = {}, savedRaw = {}, hash = "", now = START, seed = 1, before, scripts = {}, storageBlocked = false,
    reducedMotion = false, confirm = true, t } = options;
  const dir = path.dirname(path.join(ROOT, file));
  const errors = [];     // uncaught errors, and anything jsdom can't do (such as reloading the page)
  const logged = [];     // console.error calls made by the page
  const sounds = [];     // the pitch of every note played
  const scrolls = [];    // every scrollTo and scrollIntoView
  let clock;

  // Scripts go inline so they run in page order, exactly as a browser would run them.
  const html = fs.readFileSync(path.join(ROOT, file), "utf8")
    .replace(/<script src="([^"]+)"><\/script>/g, (whole, src) => {
      const full = path.join(dir, src), name = path.relative(ROOT, full).split(path.sep).join("/");
      const code = name in scripts ? scripts[name] : fs.readFileSync(full, "utf8");
      return `<script>${code}\n//# sourceURL=${name}\n</script>`;
    });

  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", e => errors.push(e));
  virtualConsole.on("error", (...args) => logged.push(args));

  const dom = new JSDOM(html, {
    url: `http://localhost/${file}${hash}`,
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      clock = fakeClock(window, new Date(now).getTime());
      window.eval("Math").random = seeded(seed);
      for (const [key, value] of Object.entries(saved)) window.localStorage.setItem(key, JSON.stringify(value));
      for (const [key, value] of Object.entries(savedRaw)) window.localStorage.setItem(key, value);
      if (storageBlocked) Object.defineProperty(window, "localStorage", { get() { throw new Error("storage is blocked"); } });

      window.matchMedia = media => ({ media, matches: reducedMotion && media.includes("reduced-motion"), addEventListener() {}, removeEventListener() {} });
      window.scrollTo = (...args) => { scrolls.push({ target: window, args }); };
      window.Element.prototype.scrollTo = function (...args) { scrolls.push({ target: this, args }); };
      window.Element.prototype.scrollIntoView = function (...args) { scrolls.push({ target: this, args }); };
      window.confirm = () => confirm;
      window.URL.createObjectURL = () => "blob:test";
      window.URL.revokeObjectURL = () => {};
      window.AudioContext = class {
        currentTime = 0;
        createOscillator() {
          const tone = { type: "", frequency: { value: 0 }, connect: to => to, stop() {}, start() { sounds.push(tone.frequency.value); } };
          return tone;
        }
        createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: to => to }; }
      };
      // jsdom has <dialog> elements but can't open or close them.
      const dialog = window.HTMLDialogElement.prototype;
      dialog.showModal = function () { this.open = true; };
      dialog.close = function () { this.open = false; this.dispatchEvent(new window.Event("close")); };
      if (before) before(window);
    }
  });

  const { window } = dom, { document } = window;
  let heardHash = window.location.hash;   // the last address the page was told about
  window.addEventListener("hashchange", () => { heardHash = window.location.hash; });
  const $ = selector => document.querySelector(selector);
  const find = target => {
    const el = typeof target === "string" ? $(target) : target;
    if (!el) throw new Error(`Nothing on the page matches ${target}`);
    return el;
  };

  const page = {
    window, document, errors, logged, sounds, scrolls, $,
    $$: selector => [...document.querySelectorAll(selector)],
    tick: ms => clock.tick(ms),
    now: () => clock.now(),
    waiting: () => clock.waiting(),   // how many timers and frames are still to run
    saved(key) {
      const raw = window.localStorage.getItem(key);
      return raw === null ? undefined : JSON.parse(raw);
    },
    click(target) { find(target).click(); },
    // Sets a field's value the way typing would, with the event that goes with it.
    type(target, value) {
      const el = find(target);
      el.value = value;
      el.dispatchEvent(new window.Event("input", { bubbles: true }));
    },
    // Presses a key. Returns false if the page stopped the key's usual effect.
    key(target, key, extra = {}) {
      return find(target).dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...extra }));
    },
    fire(target, type, extra = {}) {
      const event = Object.assign(new window.Event(type, { bubbles: true, cancelable: true }), extra);
      return (target === window ? window : find(target)).dispatchEvent(event);
    },
    // Waits for the page to finish loading, for hashchange if the address changed, and for promises.
    async settle() {
      const pause = ms => new Promise(resolve => { setTimeout(resolve, ms); });
      const ready = () => document.readyState === "complete" && window.location.hash === heardHash;
      for (let tries = 0; !ready(); tries++) {
        if (tries === 1000) throw new Error("The page never settled");
        await pause(2);
      }
      await pause(5);
    },
    close: () => window.close()
  };
  if (t) t.after(page.close);
  return page;
}

module.exports = { openPage, ROOT };
