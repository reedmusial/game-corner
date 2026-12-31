const test = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

// settings.html is the plainest page that loads js/store.js. Nothing is saved until something changes.
const open = (t, options) => openPage("settings.html", { t, ...options });
const plain = value => JSON.parse(JSON.stringify(value));   // drops the page's own Object and Array types

function everythingStored(page) {
  const storage = page.window.localStorage;
  return Object.fromEntries(Object.keys(storage).sort().map(key => [key, storage.getItem(key)]));
}

test("saved values read back as they were, including zero, false, empty and null", t => {
  const page = open(t);
  for (const value of [{ mode: "clues", sets: ["noble", "halogen"] }, 0, false, "", null]) {
    page.window.WB.set("some.value", value);
    assert.deepEqual(plain(page.window.WB.get("some.value", "fallback")), value);
    assert.deepEqual(page.saved("wb.some.value"), value, "stored under the site's own prefix");
  }
});

test("the fallback is used when nothing has been saved", t => {
  const { WB } = open(t, { saved: { other: "not ours" } }).window;
  assert.equal(WB.get("missing", "fallback"), "fallback");
  assert.equal(WB.get("missing"), undefined);
  assert.equal(WB.get("other", "fallback"), "fallback", "a key without the prefix belongs to something else");
});

test("damaged data gives the fallback, and saving again repairs it", t => {
  const { WB } = open(t, { savedRaw: { "wb.scores": '{"best": 1' } }).window;
  assert.equal(WB.get("scores", "fallback"), "fallback");
  WB.set("scores", { best: 2 });
  assert.equal(WB.get("scores", "fallback").best, 2);
});

test("with storage blocked, values last until the page closes", t => {
  const page = open(t, { storageBlocked: true });
  const { WB } = page.window;
  assert.equal(WB.get("scores", "fallback"), "fallback");
  WB.set("scores", [1, 2]);
  assert.deepEqual(plain(WB.get("scores", "fallback")), [1, 2]);
  assert.deepEqual(page.errors, []);
});

test("when storage is full, the newest value still reads back", t => {
  const { WB } = open(t, {
    saved: { "wb.scores": "old" },
    before(window) { window.Storage.prototype.setItem = () => { throw new Error("storage is full"); }; }
  }).window;
  WB.set("scores", "new");
  assert.equal(WB.get("scores"), "new");
  assert.equal(JSON.parse(WB.exportAll()).data["wb.scores"], "new", "a backup gets the newest value too");
});

test("a backup holds everything this site saved and nothing else", t => {
  const { WB } = open(t, {
    now: "2026-03-04T05:06:07Z",
    saved: { "wb.look": { theme: "pink" }, "wb.periodic.misses": [26, 79], "game": "another site's", "awb.x": 1 }
  }).window;
  const backup = JSON.parse(WB.exportAll());
  assert.deepEqual(backup.data, { "wb.look": { theme: "pink" }, "wb.periodic.misses": [26, 79] });
  assert.equal(new Date(backup.savedAt).getTime(), Date.UTC(2026, 2, 4, 5, 6, 7));
});

test("one damaged entry doesn't stop the rest from being backed up", t => {
  const { WB } = open(t, { saved: { "wb.good": [1, 2] }, savedRaw: { "wb.bad": "{oops" } }).window;
  assert.deepEqual(JSON.parse(WB.exportAll()).data["wb.good"], [1, 2]);
});

test("restoring replaces this site's old data and never touches other keys", t => {
  const page = open(t, { saved: { "wb.old": 1, "wb.both": "before", "elsewhere": "keep" } });
  const data = { "wb.both": "after", "wb.new": 2, "elsewhere": "overwritten", "stranger": 1 };
  page.window.WB.importAll(JSON.stringify({ app: "workbench", data }));
  assert.deepEqual(everythingStored(page), { "elsewhere": '"keep"', "wb.both": '"after"', "wb.new": "2" });
});

test("a file that isn't a backup is refused and changes nothing", t => {
  const page = open(t, { saved: { "wb.scores": 5, "elsewhere": "keep" } });
  const before = everythingStored(page);
  const files = {
    "an empty file": "",
    "ordinary text": "hello",
    "a backup cut short": '{"app":"workbench","data":{"wb.scores":',
    "JSON null": "null",
    "a list": "[1,2]",
    "another app's file": '{"app":"something else","data":{"wb.scores":9}}',
    "a file with no data": '{"app":"workbench"}',
    "a file whose data is text": '{"app":"workbench","data":"wb.scores"}'
  };
  for (const [name, text] of Object.entries(files)) {
    assert.throws(() => page.window.WB.importAll(text), undefined, name);
    assert.deepEqual(everythingStored(page), before, name);
  }
});
