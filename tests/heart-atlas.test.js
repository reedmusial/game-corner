// Heart Atlas: the parts of the heart, the vessels and the 3D model, then what it does differently from Bone Atlas,
// whose tests cover the code they share. The 3D view is swapped for a stand-in, because these tests have no graphics.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const zlib = require("node:zlib");
const { openPage, ROOT } = require("./helpers/page.js");

const VIEW = `window.AtlasView = { open(host, on) {
  const view = window.view = { on, painted: null, frames: [], calls: [] };
  setTimeout(() => on.ready(), 0);
  return {
    paint: next => { view.painted = next; }, frame: (ids, how) => { view.frames.push({ ids, how }); },
    back: () => view.calls.push("back"), turn: () => view.calls.push("turn"), zoom: n => view.calls.push(n > 1 ? "in" : "out")
  };
} };`;
function open(t, { settings = {}, saved = {}, ...options } = {}) {
  const page = openPage("games/heart-atlas/index.html", { t, scripts: { "js/atlas/view.js": VIEW }, saved: { "wb.heart.settings": settings, ...saved }, ...options });
  page.tick(1);
  return page;
}
const text = el => el ? el.textContent.replace(/\s+/g, " ").trim() : "";
const title = page => text(page.$("#prompt h2"));
const label = page => text(page.$("#prompt .label"));
const press = (page, id, extra = {}) => page.window.view.on.pick({ id }, { shiftKey: false, ...extra });
const painted = page => page.window.view.painted;
const lit = (page, how) => Object.keys(painted(page).marks).filter(id => painted(page).marks[id] === how).sort();
const notes = page => Object.fromEntries(page.$$("#notes dt").map(dt => [text(dt), text(dt.nextElementSibling)]));
const layer = (page, name) => page.click(`[data-layer="${["All", "Arteries", "Valves"].indexOf(name)}"]`);

const read = file => fs.readFileSync(path.join(ROOT, file.includes("/") ? file : "games/heart-atlas/" + file), "utf8");
const { HEART, ATLAS } = vm.runInNewContext(`${read("vessels.js")};${read("setup.js")}; window`, { window: {} });
const { things, groups, units, around, easy } = HEART;
const PIECES = ATLAS.pieces.filter(p => !p.faint), MAIN = ATLAS.items.kinds, ALL = ATLAS.items.all;
const named = (name, list = MAIN) => list.find(i => i.name === name);

// ---------- the parts and the model ----------

test("there are 81 main parts and 250 in all, each with its own name, a place and something to read", () => {
  assert.equal(MAIN.length, 81);
  assert.equal(ALL.length, 250);
  const parts = HEART.sets.flatMap(s => (s.parts || []).map(p => p.id));
  for (const list of [MAIN, ALL]) {
    assert.equal(new Set(list.map(i => i.key)).size, list.length);
    assert.equal(new Set(list.map(i => i.name)).size, list.length);
    for (const i of list) {
      assert.ok(parts.includes(i.part), `${i.key}: no such place as ${i.part}`);
      assert.ok(i.ids.length, `${i.key}: has no pieces`);
      assert.ok(i.hint && i.notes.length, `${i.key}: nothing to read`);
      assert.ok(!i.about || /[.!?]”?$/.test(i.about), `${i.key}: about`);
      assert.ok(!i.from || ["front", "back", "side", "inside", "corner", "top", "chin", "sole"].includes(i.from), `${i.key}: from`);
    }
  }
  for (const i of MAIN) if (HEART.sets[0].parts.some(p => p.id === i.part)) assert.ok(i.about, `${i.key}: the parts of the heart also have a description`);
});

test("the heart has its four chambers, four valves, coronary vessels and great vessels", () => {
  const inPart = part => MAIN.filter(i => i.part === part).map(i => i.name).sort();
  assert.deepEqual([...inPart("chambers")], ["Left atrium", "Left ventricle", "Right atrium", "Right ventricle"]);
  assert.deepEqual([...inPart("valves")], ["Aortic valve", "Mitral valve", "Pulmonary valve", "Tricuspid valve"]);
  assert.deepEqual([...inPart("coronary")], ["Cardiac veins", "Coronary sinus", "Left coronary artery", "Right coronary artery"]);
  assert.deepEqual([...inPart("great")], ["Aortic arch", "Ascending aorta", "Inferior vena cava", "Pulmonary arteries", "Pulmonary trunk", "Pulmonary veins", "Superior vena cava"]);
});

test("every piece belongs to one part, and is colored by the blood it carries", () => {
  assert.equal(new Set(PIECES.map(p => p.id)).size, PIECES.length);
  assert.equal(ALL.flatMap(i => [...i.ids]).length, PIECES.length);
  const color = name => new Set(named(name).ids.map(id => PIECES.find(p => p.id === id).color));
  const is = (name, ...colors) => assert.deepEqual([...color(name)], colors, name);
  is("Aortic arch", "artery"); is("Femoral artery", "artery"); is("Superior vena cava", "vein"); is("Femoral vein", "vein");
  is("Pulmonary trunk", "pa"); is("Pulmonary arteries", "pa"); is("Pulmonary veins", "pv"); is("Hepatic portal system", "portal");
  for (const light of [true, false]) {
    const look = ATLAS.colors(light, false), judged = ATLAS.colors(light, true);
    assert.equal(look.pa, look.vein);     // the lung arteries carry blood that's low in oxygen
    assert.equal(look.pv, look.artery);   // and the lung veins carry blood that's rich in it
    assert.notEqual(look.artery, look.vein);
    for (const p of ATLAS.pieces) for (const colors of [look, judged]) assert.match(colors[p.color], /^#[0-9a-f]{6}$/, p.color);
    assert.equal(judged.artery, judged.vein);
  }
});

test("the 3D model has a shape for every piece, a wider one to click for the thin ones, and the bones around them", () => {
  const packed = read("model.js").match(/HEART_MODEL = "([A-Za-z0-9+/=]+)"/)[1];
  const model = zlib.inflateRawSync(Buffer.from(packed, "base64"));
  assert.equal(model.toString("latin1", 0, 4), "glTF");
  assert.equal(model.readUInt32LE(8), model.length);
  const names = JSON.parse(model.toString("utf8", 20, 20 + model.readUInt32LE(12))).nodes.filter(n => "mesh" in n).map(n => n.name);
  assert.equal(new Set(names).size, names.length);
  const wanted = [...PIECES.map(p => p.id), ...easy.map(id => `pk_${id}`), ...Object.keys(around)];
  assert.deepEqual(wanted.filter(id => !names.includes(id)), []);
  assert.deepEqual(names.filter(id => !wanted.includes(id)), []);
  assert.ok(easy.every(id => PIECES.find(p => p.id === id).target === `pk_${id}`));
});

test("the page works without a web server", () => {
  for (const file of ["setup.js", "vessels.js"]) assert.doesNotMatch(read(file), /\bfetch\(|^\s*(import|export)\b/m, file);
  assert.doesNotMatch(read("index.html"), /type="module"/);
  for (const [, file] of read("index.html").matchAll(/(?:src|href)="([^":]+)"/g)) assert.ok(fs.existsSync(path.join(ROOT, "games/heart-atlas", file)), file);
});

test("the people whose work this uses are credited, on the page and in the folder", t => {
  const page = open(t);
  assert.deepEqual(page.$$(".credit a").map(a => a.href), ["https://samplesize1.com/tools/heart-atlas/", "https://github.com/Z-Anatomy/The-blend", "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html", "https://creativecommons.org/licenses/by-sa/4.0/"]);
  assert.match(text(page.$(".credit")), /not medical advice/);
  assert.match(read("CREDITS.md"), /CC BY-SA 4\.0/);
  assert.match(read("LICENSE-heart-atlas.txt"), /SampleSize_1/);
  assert.match(read("model.js").slice(0, 600), /Database Center for Life Science/);
});

// ---------- explore ----------

test("Explore opens on the left ventricle, with what it does and where its blood goes", t => {
  const page = open(t);
  assert.equal(title(page), "Left ventricle");
  assert.equal(text(page.$("#prompt .sub")), "Pumps blood to the whole body");
  assert.deepEqual(lit(page, "at"), ["lv"]);
  assert.equal(page.$("#notes").hidden, false);
  assert.match(notes(page)["Blood in"], /left atrium, through the mitral valve/);
  assert.match(notes(page)["Blood out"], /aortic valve into the aorta/);
  assert.match(text(page.$('[data-set="heart"] .count')), /^0\/19/);
  assert.match(text(page.$('[data-set="all"] .count')), /^0\/81/);
  assert.deepEqual(page.errors, []);
});

test("clicking any piece shows its name, in the main list and in the full one", t => {
  for (const names of ["kinds", "all"]) {
    const page = open(t, { settings: { set: "all", names } });
    for (const p of PIECES) {
      press(page, p.id);
      const item = (names === "kinds" && MAIN.find(i => i.ids.includes(p.id))) || ALL.find(i => i.ids.includes(p.id));
      assert.equal(title(page), item.name, p.id);
      assert.ok(lit(page, "at").includes(p.id), p.id);
    }
    assert.deepEqual(page.errors, []);
  }
});

test("a vessel that isn't one of the 81 can still be looked at", t => {
  const page = open(t, { settings: { set: "all" } });
  const id = ALL.find(i => i.name === "Lingual vein").ids[0];
  press(page, id);
  assert.equal(title(page), "Lingual vein");
  assert.equal(text(page.$("#prompt .meta")), "");   // it has no place in the list
  page.click('[data-step="1"]');
  assert.ok(named(title(page)));
  press(page, "lv");
  assert.equal(title(page), "Left ventricle");
});

test("search understands short names, everyday words and hints", t => {
  const page = open(t);
  const find = q => { page.type("#search", q); return title(page); };
  assert.equal(find("SVC"), "Superior vena cava");
  assert.equal(find("mitral"), "Mitral valve");
  assert.equal(find("bicuspid"), "Mitral valve");
  assert.equal(find("left atrium"), "Left atrium");
  assert.equal(find("LAD"), "Left coronary artery");
  assert.match(text(page.$("#prompt .text")), /^This one is the .*anterior/i);
  assert.match(find("jugular"), /jugular vein$/);
  assert.equal(page.saved("wb.heart.settings").set, "all");   // it's in the neck, not the heart
  find("zzz");
  assert.match(text(page.$("#nohit")), /Nothing matches/);
});

test("a link to a part opens on it", t => {
  assert.equal(title(open(t, { hash: "#mitral", settings: { mode: "test" } })), "Mitral valve");
  assert.equal(title(open(t, { hash: "#nothing" })), "Left ventricle");
});

// ---------- the view ----------

test("Arteries leaves out the veins, and Valves leaves out the heart's walls too", t => {
  const page = open(t, { settings: { set: "heart", at: "lv" } }), live = () => painted(page).live, all = live().size;
  const ids = name => [...named(name).ids];
  layer(page, "Arteries");
  assert.ok(ids("Superior vena cava").every(id => !live().has(id) && painted(page).hidden.has(id)));
  assert.ok(ids("Aortic arch").every(id => live().has(id)));
  assert.ok(live().has("lv"));
  layer(page, "Valves");
  assert.ok(ids("Mitral valve").every(id => live().has(id)));
  assert.ok(ids("Aortic arch").every(id => !live().has(id)));
  assert.ok(!live().has("lv") && !painted(page).hidden.has("lv"));   // the walls stay as a see-through outline
  assert.deepEqual(lit(page, "at"), []);                             // and don't block what's inside
  assert.match(text(page.$("#note")), /inside the heart/);
  layer(page, "All");
  assert.equal(live().size, all);
  assert.deepEqual(lit(page, "at"), ["lv"]);
});

test("going to a part a layer leaves out brings everything back", t => {
  const page = open(t);
  layer(page, "Valves");
  page.type("#search", "superior vena cava");
  assert.equal(page.$('[data-layer="0"]').getAttribute("aria-pressed"), "true");
  assert.ok(named("Superior vena cava").ids.every(id => painted(page).live.has(id)));
  layer(page, "Valves");
  page.click('[data-tool="reset"]');
  assert.equal(page.$('[data-layer="0"]').getAttribute("aria-pressed"), "true");
});

test("the faint bones can be hidden, and can't be answers", t => {
  const page = open(t);
  assert.equal(painted(page).frame, true);
  page.click('[data-tool="frame"]');
  assert.equal(painted(page).frame, false);
  assert.equal(page.$('[data-tool="frame"]').getAttribute("aria-pressed"), "false");
  const answers = new Set([...MAIN, ...ALL].flatMap(i => [...i.ids]));
  assert.ok(Object.keys(around).every(id => !answers.has(id)));
});

test("each set holds its own parts, and one side can be shown alone", t => {
  const page = open(t);
  const count = set => { page.click(`[data-set="${set}"]`); return +text(page.$(`[data-set="${set}"] .count`)).match(/\/(\d+)/)[1]; };
  const sizes = ["heart", "head", "torso", "arm", "leg"].map(count);
  assert.equal(sizes[0], 19);
  assert.equal(sizes.reduce((a, b) => a + b), 81);
  assert.equal(count("all"), 81);
  page.click('[data-side="left"]');
  assert.equal(painted(page).side, "left");
  assert.ok([...painted(page).live].every(id => !/_r$/.test(id)));
});

// ---------- questions ----------

test("Find it: a hint under the name, no notes to give it away, then notes on a miss", t => {
  const page = open(t, { settings: { mode: "learn", set: "chambers" } });
  page.click("[data-start]");
  const want = named(title(page)), wrong = MAIN.find(i => i.part === "chambers" && i !== want);
  assert.equal(label(page), "Find this part");
  assert.equal(text(page.$("#prompt .sub")), want.hint);
  assert.equal(page.$("#notes").hidden, true);
  assert.deepEqual({ ...painted(page).marks }, {});
  press(page, wrong.ids[0]);
  assert.equal(label(page), "Not quite");
  assert.match(text(page.$("#prompt .text")), new RegExp(`^You picked the ${wrong.name}\\.`, "i"));
  assert.deepEqual(lit(page, "good"), [...want.ids]);
  assert.deepEqual(lit(page, "bad"), [wrong.ids[0]]);
  assert.equal(page.$("#notes").hidden, false);
  page.click("[data-next]");
  assert.equal(page.$("#notes").hidden, true);
  press(page, named(title(page)).ids[0]);
  assert.equal(label(page), "Right");
});

test("Find it: picking a vessel that isn't one of the 81 says what it was", t => {
  const page = open(t, { settings: { mode: "learn", set: "neck" } });
  page.click("[data-start]");
  press(page, ALL.find(i => i.name === "Lingual vein").ids[0]);
  assert.equal(label(page), "Not quite");
  assert.match(text(page.$("#prompt .text")), /^You picked the (left |right )?lingual vein\./i);
});

test("Find it: valves come with a pointer to the Valves view, and can be found with it on", t => {
  const page = open(t, { settings: { mode: "learn", set: "valves" } });
  page.click("[data-start]");
  assert.match(text(page.$("#note")), /inside the heart.*Valves/);
  layer(page, "Valves");
  press(page, named(title(page)).ids[0]);
  assert.equal(label(page), "Right");
  page.tick(800);
  assert.equal(page.$('[data-layer="2"]').getAttribute("aria-pressed"), "true");   // still on for the next valve
});

test("Find it in a layer: a question about something left out brings it back", t => {
  const page = open(t, { settings: { mode: "test", set: "heart" } });
  page.click("[data-start]");
  for (let i = 0; i < 19; i++) {
    const want = named(title(page));
    assert.ok(want.ids.every(id => painted(page).live.has(id)), want.name);
    layer(page, "Valves");   // still on when the next question comes
    press(page, want.ids[0]);
    page.tick(800);
  }
  assert.equal(title(page), "19/19");
});

for (const names of ["kinds", "all"]) {
  test(`Name it: every question has four different names and one right answer (${names})`, t => {
    const page = open(t, { settings: { mode: "test", ask: "name", set: "all", names } }), list = names === "kinds" ? MAIN : ALL;
    page.click("[data-start]");
    const seen = new Set();
    for (let i = 0; i < list.length; i++) {
      const at = lit(page, "at"), item = list.find(o => at.every(id => o.ids.includes(id))), choices = page.$$("[data-choice]");
      assert.ok(at.length && item);
      seen.add(item.key);
      assert.equal(painted(page).alone, true);
      assert.equal(page.$("#notes").hidden, true);
      assert.equal(new Set(choices.map(text)).size, 4);
      assert.equal(choices.filter(c => c.dataset.choice === item.key).length, 1);
      assert.equal(text(page.$("#prompt .sub")), "");   // its hint would give it away
      page.click(`[data-choice="${item.key}"]`);
      assert.equal(label(page), "Right");
      page.tick(800);
    }
    assert.equal(seen.size, list.length);
    assert.equal(title(page), `${list.length}/${list.length}`);
    assert.equal(painted(page).alone, false);
    assert.deepEqual(page.errors, []);
  });
}

// Opens a typed question about one part, answers it, and says how it went.
function typed(t, name, answer, names = "kinds") {
  const { key } = named(name, names === "kinds" ? MAIN : ALL);
  const page = open(t, { settings: { mode: "learn", ask: "name", answer: "type", set: "misses", names }, saved: { "wb.heart.misses": [key] } });
  page.click("[data-start]");
  page.type("#actions input", answer);
  page.fire("#actions form", "submit");
  return { result: label(page), note: text(page.$("#prompt .text")) };
}

test("typed names can be short, plural or another proper name", t => {
  for (const [name, answer, names] of [
    ["Left ventricle", "left ventricle"], ["Left ventricle", "LV"], ["Superior vena cava", "svc"], ["Superior vena cava", "Superior Vena Cava"], ["Mitral valve", "mitral valve"], ["Mitral valve", "bicuspid valve"],
    ["Pulmonary arteries", "pulmonary artery"], ["Common carotid artery", "CCA"], ["Celiac trunk", "coeliac trunk"], ["Fibular artery", "peroneal artery"], ["Great saphenous vein", "long saphenous vein"],
    ["Brachiocephalic trunk", "innominate artery"], [ALL.find(i => (i.also || []).includes("LAD")).name, "LAD", "all"]
  ]) assert.equal(typed(t, name, answer, names).result, "Right", `${answer} for ${name}`);
});

test("a typed name for a different part is never close enough", t => {
  for (const [name, answer] of [["Left atrium", "right atrium"], ["Left atrium", "atrium"], ["Right ventricle", "left ventricle"], ["Femoral vein", "femoral artery"], ["Femoral vein", "femoral"],
    ["Pulmonary veins", "pulmonary arteries"], ["Internal carotid artery", "external carotid artery"], ["Superior vena cava", "inferior vena cava"], ["Superior vena cava", "vena cava"], ["Anterior tibial artery", "posterior tibial artery"], ["Ulnar artery", "constructor"]]) {
    assert.equal(typed(t, name, answer).result, "Not quite", `${answer} for ${name}`);
  }
  const typo = typed(t, "Tricuspid valve", "tricupsid valve");
  assert.equal(typo.result, "Right");
  assert.equal(typo.note, "It’s spelled Tricuspid valve.");
});

test("Test ends with the model colored by how it went, and clicking a part shows its notes", t => {
  const page = open(t, { settings: { mode: "test", set: "chambers" } });
  page.click("[data-start]");
  for (let i = 0; i < 4; i++) {
    const want = named(title(page));
    if (want.key === "ra") { press(page, "lv"); page.click("[data-next]"); } else { press(page, want.ids[0]); page.tick(800); }
  }
  assert.equal(title(page), "3/4");
  assert.deepEqual(lit(page, "bad"), [...named("Right atrium").ids]);
  assert.match(text(page.$("#prompt .text")), /You missed Right atrium\./);
  press(page, "lv");
  assert.match(notes(page)["Blood out"], /aorta/);
  assert.equal(title(page), "3/4");
  assert.deepEqual([...page.saved("wb.heart.misses")], ["ra"]);
});

// ---------- saving ----------

test("progress is kept apart from Bone Atlas", t => {
  const page = open(t, { settings: { mode: "learn", set: "chambers" }, saved: { "wb.bones.settings": { set: "hand", at: "scaphoid_l" }, "wb.bones.misses": ["femur"] } });
  page.click("[data-start]");
  const { key } = named(title(page));
  press(page, named(title(page)).ids[0]);
  assert.equal(page.saved("wb.heart.memory")[`find:${key}`].box, 1);
  assert.equal(page.saved("wb.bones.memory"), undefined);
  assert.equal(page.saved("wb.bones.settings").set, "hand");
  assert.equal(page.$('[data-set="misses"]'), null);
});

test("damaged saves go back to the start instead of breaking the page", t => {
  for (const settings of [{ set: "gone", at: "gone", names: "constructor", mode: 5, side: null }, [], "x", null]) {
    const page = open(t, { saved: { "wb.heart.settings": settings, "wb.heart.memory": "x", "wb.heart.bests": 3, "wb.heart.misses": ["gone", 7] } });
    assert.equal(title(page), "Left ventricle");
    assert.equal(page.$('[data-set="heart"]').getAttribute("aria-pressed"), "true");
    assert.deepEqual(page.errors, []);
  }
});
