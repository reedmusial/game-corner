// The pop-up that greets people on a phone or tablet.
const test = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const open = (t, { touch, before, ...options } = {}) => openPage("index.html", {
  t, ...options,
  before(window) {
    const real = window.matchMedia;
    window.matchMedia = media => media.includes("pointer: coarse") ? { ...real(media), matches: !!touch } : real(media);
    before?.(window);
  }
});
const showing = page => page.$("#hello").hasAttribute("open");

test("phones see the greeting first, and the button lets them in", t => {
  const page = open(t, { touch: true });
  assert.ok(showing(page));
  assert.equal(page.$("#hello h2").textContent.replace(/\s+/g, " ").trim(), "hey mika, enjoy");
  assert.equal(page.$("#hello button").textContent, "go further");
  page.click("#hello button");
  assert.ok(!showing(page));
  assert.ok(page.$$("#game-list a").length > 0, "the games are there");
  assert.deepEqual(page.errors, []);
});

test("computers go straight to the home page", t => {
  assert.ok(!showing(open(t)));
});

test("it isn't shown again in the same visit", t => {
  const first = open(t, { touch: true });
  first.click("#hello button");
  const key = first.window.sessionStorage.key(0);
  assert.ok(key, "the visit is remembered");
  const again = open(t, { touch: true, before: window => window.sessionStorage.setItem(key, "1") });
  assert.ok(!showing(again));
});

test("it still works when the browser won't store anything", t => {
  const page = open(t, { touch: true, before: window => Object.defineProperty(window, "sessionStorage", { get() { throw new Error("blocked"); } }) });
  assert.ok(showing(page));
  page.click("#hello button");
  assert.ok(!showing(page));
  assert.deepEqual(page.errors, []);
});
