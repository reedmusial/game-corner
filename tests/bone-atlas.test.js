// Bone Atlas: the bones and the 3D model, then Explore, Learn and Test. The 3D view is swapped for a stand-in that
// records what it's told, because these tests have no graphics.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const zlib = require("node:zlib");
const { openPage, ROOT } = require("./helpers/page.js");

const VIEW = `window.AtlasView = { open(host, on) {
  const view = window.view = { on, painted: null, frames: [], calls: [] };
  if (!window.noSkeleton) setTimeout(() => on.ready(), 0);
  return {
    paint: next => { view.painted = next; }, frame: (ids, how) => { view.frames.push({ ids, how }); },
    back: () => view.calls.push("back"), turn: (x, y) => view.calls.push("turn"), zoom: n => view.calls.push(n > 1 ? "in" : "out")
  };
} };`;
function open(t, { settings = {}, saved = {}, ...options } = {}) {
  const page = openPage("games/bone-atlas/index.html", { t, scripts: { "js/atlas/view.js": VIEW }, saved: { "wb.bones.settings": settings, ...saved }, ...options });
  page.tick(1);
  return page;
}
const text = el => el ? el.textContent.replace(/\s+/g, " ").trim() : "";
const title = page => text(page.$("#prompt h2"));
const label = page => text(page.$("#prompt .label"));
const press = (page, id, extra = {}) => page.window.view.on.pick({ id }, { shiftKey: false, ...extra });
const live = page => page.window.view.painted.live;
const marks = page => ({ ...page.window.view.painted.marks });
const lit = (page, how) => Object.keys(marks(page)).filter(id => marks(page)[id] === how).sort();

const read = file => fs.readFileSync(path.join(ROOT, file.includes("/") ? file : "games/bone-atlas/" + file), "utf8");
const BONES = vm.runInNewContext(read("bones.js") + "; window.BONES", { window: {} });
const KINDS = BONES.kinds, LIST = BONES.list.map(([id, kind, name]) => ({ id, kind, name }));
const kindNamed = name => Object.keys(KINDS).find(k => KINDS[k].name === name);
const right = page => LIST.find(b => b.kind === kindNamed(title(page))).id;                    // a bone that answers Find it
const wrong = page => LIST.find(b => b.kind !== kindNamed(title(page))).id;
const answerFind = (page, ok) => press(page, ok ? right(page) : wrong(page));
const asked = page => LIST.find(b => b.id === lit(page, "at")[0]);                             // the bone lit up in Name it

// ---------- the bones and the model ----------

test("there are 206 bones, sharing 60 names, each with a place in the body and something to read", () => {
  assert.equal(LIST.length, 206);
  assert.equal(new Set(LIST.map(b => b.id)).size, 206);
  assert.equal(new Set(LIST.map(b => b.name)).size, 206);
  assert.equal(Object.keys(KINDS).length, 60);
  assert.equal(new Set(Object.values(KINDS).map(k => k.name)).size, 60);
  const parts = BONES.sets.flatMap(s => (s.parts || []).map(p => p.id));
  for (const [id, k] of Object.entries(KINDS)) {
    assert.ok(parts.includes(k.part), `${id}: no such part as ${k.part}`);
    assert.ok(k.about.length > 15 && k.about.endsWith("."), `${id}: about`);
    assert.ok(!k.from || ["back", "side", "corner", "top"].includes(k.from), `${id}: from`);
    assert.ok(LIST.some(b => b.kind === id), `${id}: has no bones`);
  }
  assert.ok(LIST.every(b => KINDS[b.kind]));
});

test("each region has the number of bones anatomy books give", () => {
  const count = id => { const parts = BONES.sets.find(s => s.id === id).parts.map(p => p.id); return LIST.filter(b => parts.includes(KINDS[b.kind].part)).length; };
  assert.deepEqual(["head", "torso", "arm", "hand", "leg", "foot"].map(count), [29, 53, 10, 54, 8, 52]);
});

test("every bone on one side has a twin on the other, and names say which side", () => {
  for (const b of LIST) {
    const side = (b.id.match(/_([lr])$/) || [])[1];
    if (!side) { assert.doesNotMatch(b.name, /^(Left|Right)/); continue; }
    assert.match(b.name, side === "l" ? /^Left / : /^Right /);
    const twin = LIST.find(o => o.id === b.id.replace(/_[lr]$/, side === "l" ? "_r" : "_l"));
    assert.equal(twin && twin.kind, b.kind, b.id);
  }
  assert.equal(LIST.filter(b => !/_[lr]$/.test(b.id)).length, 34);
});

test("the 3D model has a shape for every bone, tooth, disc and cartilage, and nothing else", () => {
  const packed = read("model.js").match(/BONE_MODEL = "([A-Za-z0-9+/=]+)"/)[1];
  const model = zlib.inflateRawSync(Buffer.from(packed, "base64"));
  assert.equal(model.toString("latin1", 0, 4), "glTF");
  assert.equal(model.readUInt32LE(8), model.length);
  const names = JSON.parse(model.toString("utf8", 20, 20 + model.readUInt32LE(12))).nodes.filter(n => "mesh" in n).map(n => n.name);
  const extras = Object.values(BONES.extras).flatMap(parts => Object.values(parts).flat());
  assert.deepEqual([...names].sort(), [...LIST.map(b => b.id), ...extras].sort());
});

test("three.js loads as an ordinary script, so the page works without a web server", () => {
  const code = read("js/atlas/three.js");
  assert.doesNotThrow(() => new vm.Script(code));
  assert.match(code, /window\.Three=\{/);
  for (const file of ["js/atlas/view.js", "js/atlas/app.js", "setup.js", "bones.js"]) assert.doesNotMatch(read(file), /\bfetch\(|^\s*(import|export)\b/m, file);
  assert.doesNotMatch(read("index.html"), /type="module"/);
});

test("the people whose work this uses are credited, on the page and in the folder", t => {
  const links = open(t).$$(".credit a").map(a => a.href);
  assert.deepEqual(links, ["https://samplesize1.com/tools/bone-atlas/", "https://github.com/Z-Anatomy/The-blend", "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html", "https://creativecommons.org/licenses/by-sa/4.0/"]);
  assert.match(read("CREDITS.md"), /CC BY-SA 4\.0/);
  assert.match(read("LICENSE-bone-atlas.txt"), /SampleSize_1/);
  assert.match(read("js/atlas/LICENSE-three.txt"), /three\.js authors/);
  assert.match(read("model.js").slice(0, 600), /Database Center for Life Science/);
});

// ---------- explore ----------

test("Explore opens on the femur, and clicking any bone shows its name", t => {
  const page = open(t);
  assert.equal(title(page), "Femur");
  assert.equal(text(page.$("#prompt .sub")), "Thigh bone");
  assert.deepEqual(lit(page, "at"), ["femur_l", "femur_r"]);
  for (const b of LIST) {
    press(page, b.id);
    assert.equal(title(page), KINDS[b.kind].name);
    assert.ok(lit(page, "at").includes(b.id), b.id);
  }
  assert.equal(page.saved("wb.bones.settings").at, LIST[205].id);
  assert.deepEqual(page.errors, []);
});

test("clicking one of many says exactly which one it is", t => {
  const page = open(t);
  press(page, "rib5_r");
  assert.match(text(page.$("#prompt .text")), /^This one is the right 5th rib\./);
  assert.equal(lit(page, "at").length, 24);
  page.click('[data-step="1"]');
  assert.doesNotMatch(text(page.$("#prompt .text")), /This one/);
});

test("with all 206 bones each one has its own name", t => {
  const page = open(t);
  page.click('[data-key="names"][data-value="all"]');
  press(page, "rib5_r");
  assert.equal(title(page), "Right 5th rib");
  assert.deepEqual(lit(page, "at"), ["rib5_r"]);
  press(page, "pph1_hand_l");
  assert.equal(title(page), "Left proximal phalanx (thumb)");
});

test("Next goes through every name in the set and comes back around", t => {
  const page = open(t, { settings: { set: "hand", at: "scaphoid_l" } }), seen = [];
  for (let i = 0; i < 12; i++) { seen.push(title(page)); page.click('[data-step="1"]'); }
  assert.equal(new Set(seen).size, 12);
  assert.equal(title(page), "Scaphoid");
  page.click('[data-step="-1"]');
  assert.equal(title(page), "Distal phalanx (hand)");
  page.key("body", "ArrowRight");
  assert.equal(title(page), "Scaphoid");
});

test("the camera shows bones from a side they can be seen from, one side at a time where they're far apart", t => {
  const page = open(t), last = () => page.window.view.frames.at(-1);
  const go = name => { page.type("#search", name); return last(); };
  assert.equal(go("scapula").how.from, "back");
  assert.deepEqual([...go("scaphoid").ids], ["scaphoid_l"]);
  assert.deepEqual([...go("patella").ids], ["patella_l", "patella_r"]);
  assert.deepEqual([...go("right scaphoid").ids], ["scaphoid_l"]);   // either side counts as "Scaphoid"
  assert.equal(go("talus").how.from, "top");
});

test("search understands everyday names, numbers and vertebrae", t => {
  const page = open(t);
  const find = q => { page.type("#search", q); return `${title(page)}|${page.saved("wb.bones.settings").at}`; };
  assert.equal(find("kneecap"), "Patella|patella_l");
  assert.equal(find("rib 5"), "Rib|rib5_l");
  assert.equal(find("fifth rib"), "Rib|rib5_l");
  assert.equal(find("t7"), "Thoracic vertebra (T1–T12)|t7");
  assert.equal(find("C1"), "Atlas (C1)|c1");
  assert.equal(find("COXAL"), "Hip bone|hip_l");
  assert.equal(find("jaw").split("|")[0], "Maxilla");
  find("zzz");
  assert.match(text(page.$("#nohit")), /No bone matches/);
  assert.match(title(page), /Maxilla/);
});

test("searching for a bone outside the set goes back to the whole body", t => {
  const page = open(t, { settings: { set: "carpals", at: "lunate_l" } });
  page.type("#search", "femur");
  assert.equal(title(page), "Femur");
  assert.equal(page.saved("wb.bones.settings").set, "all");
});

test("a link to a bone opens on it", t => {
  assert.equal(title(open(t, { hash: "#patella", settings: { mode: "test" } })), "Patella");
  assert.equal(title(open(t, { hash: "#nothing" })), "Femur");
});

test("teeth, discs and cartilage explain that they aren't bones", t => {
  const page = open(t);
  page.window.view.on.pick({ id: "disc_c2_c3", extra: "disc" }, {});
  assert.match(text(page.$("#note")), /cushion between two vertebrae/);
  assert.equal(title(page), "Femur");
  for (const extra of Object.keys(BONES.extras)) { page.window.view.on.pick({ id: "x", extra }, {}); assert.match(text(page.$("#note")), /That’s/); }
});

// ---------- the view ----------

test("choosing a part of the body leaves only its bones solid", t => {
  const page = open(t);
  assert.equal(live(page).size, 206);
  page.click('[data-set="hand"]');
  assert.equal(live(page).size, 54);
  page.click('[data-set="carpals"]');
  assert.equal(live(page).size, 16);
  assert.equal(page.$('[data-set="carpals"]').getAttribute("aria-pressed"), "true");
  page.click('[data-set="head"]');
  assert.equal(page.$('[data-set="carpals"]'), null);
  assert.match(text(page.$("#tip")), /29 bones/);
});

test("zooming to an area keeps the set, and only offers areas inside it", t => {
  const page = open(t);
  assert.deepEqual(page.$$("#areas button").map(text), ["Whole body", "Head", "Ears", "Spine", "Rib cage", "Pelvis", "Arms", "Hands", "Legs", "Feet"]);
  page.click('[data-area="spine"]');
  assert.equal(live(page).size, 24);
  page.click('[data-set="torso"]');
  assert.deepEqual(page.$$("#areas button").map(text), ["Torso", "Spine", "Rib cage", "Pelvis"]);
  assert.equal(live(page).size, 53);
  page.click('[data-set="hand"]');
  page.click('[data-set="carpals"]');
  assert.equal(page.$$("#areas button").length, 0);
});

test("one side can be shown on its own, and with all 206 bones only that side is asked", t => {
  const page = open(t);
  page.click('[data-side="left"]');
  assert.equal(live(page).size, 120);
  assert.match(text(page.$('[data-set="all"] .count')), /^0\/60/);
  page.click('[data-key="names"][data-value="all"]');
  assert.match(text(page.$('[data-set="all"] .count')), /^0\/120/);
  assert.equal(page.window.view.painted.side, "left");
});

test("X-ray, Peel, zoom and Reset view", t => {
  const page = open(t);
  page.click('[data-tool="xray"]');
  assert.equal(page.window.view.painted.xray, true);
  page.click('[data-tool="peel"]');
  press(page, "frontal"); press(page, "mandible");
  assert.deepEqual([...page.window.view.painted.hidden], ["frontal", "mandible"]);
  assert.equal(title(page), "Femur");
  assert.equal(text(page.$('[data-tool="unhide"]')), "Put 2 back");
  page.click('[data-tool="unhide"]');
  assert.equal(page.window.view.painted.hidden.size, 0);
  page.click('[data-tool="peel"]');
  press(page, "frontal", { shiftKey: true });   // Shift-click peels too
  page.click('[data-tool="reset"]');
  assert.equal(page.window.view.painted.xray, false);
  assert.equal(page.window.view.painted.hidden.size, 0);
  page.click('[data-tool="in"]'); page.click('[data-tool="out"]');
  assert.deepEqual([...page.window.view.calls.slice(-2)], ["in", "out"]);
});

test("the pointer shows a bone's name in Explore, but never during a question", t => {
  const page = open(t);
  page.window.view.on.hover("ulna_l", 50, 50);
  assert.equal(text(page.$("#tag")), "Left ulna");
  assert.equal(page.$("#tag").hidden, false);
  page.window.view.on.hover(null);
  assert.equal(page.$("#tag").hidden, true);
  page.click('[data-key="mode"][data-value="learn"]'); page.click("[data-start]");
  page.window.view.on.hover("ulna_l", 50, 50);
  assert.equal(page.$("#tag").hidden, true);
});

test("a round can't start until the skeleton has loaded, and a failure is explained", t => {
  const page = open(t, { settings: { mode: "learn" }, before: w => { w.noSkeleton = true; } });
  assert.equal(page.$("[data-start]").disabled, true);
  page.window.view.on.ready();
  assert.equal(page.$("[data-start]").disabled, false);
  assert.equal(page.$("#loading").hidden, true);
  const broken = open(t, { settings: { mode: "learn" }, before: w => { w.noSkeleton = true; } });
  broken.window.view.on.failed("No 3D here.");
  assert.equal(text(broken.$("#loading")), "No 3D here.");
  assert.equal(text(broken.$("[data-start]")), "The skeleton didn’t load");
});

// ---------- find it ----------

test("Find it: either side is right, and the next question comes by itself", t => {
  const page = open(t, { settings: { mode: "learn", set: "leg" } });
  page.click("[data-start]");
  assert.equal(label(page), "Find this bone");
  assert.deepEqual(marks(page), {});   // nothing gives it away
  const first = title(page), twin = LIST.filter(b => b.kind === kindNamed(first)).at(-1).id;
  press(page, twin);
  assert.equal(label(page), "Right");
  assert.deepEqual(marks(page), { [twin]: "good" });
  page.tick(800);
  assert.equal(label(page), "Find this bone");
  assert.notEqual(title(page), first);
});

test("Find it: a miss shows both bones and waits, then comes back a few questions later", t => {
  const page = open(t, { settings: { mode: "learn", set: "arm" } });
  page.click("[data-start]");
  const missed = title(page), clicked = wrong(page);
  press(page, clicked);
  assert.equal(label(page), "Not quite");
  assert.equal(title(page), missed);
  assert.match(text(page.$("#prompt .text")), /^You picked the /);
  assert.equal(marks(page)[clicked], "bad");
  assert.ok(lit(page, "good").every(id => LIST.find(b => b.id === id).kind === kindNamed(missed)));
  assert.equal(page.window.view.frames.at(-1).how.peek, true);
  press(page, right(page));   // too late to change it
  assert.equal(text(page.$("#stats dd")), "0%");
  page.tick(5000);
  assert.equal(label(page), "Not quite");
  page.click("[data-next]");
  assert.equal(page.window.view.calls.at(-1), "back");
  const after = [];
  for (let i = 0; i < 4; i++) { after.push(title(page)); answerFind(page, true); page.tick(800); }
  assert.equal(after.indexOf(missed), 3);
});

test("Find it with all 206 bones: the side matters", t => {
  const page = open(t, { settings: { mode: "learn", set: "carpals", names: "all" } });
  page.click("[data-start]");
  const want = LIST.find(b => b.name === title(page)), other = want.id.replace(/_[lr]$/, want.id.endsWith("_l") ? "_r" : "_l");
  press(page, other);
  assert.equal(label(page), "Not quite");
  page.click("[data-next]");
  press(page, LIST.find(b => b.name === title(page)).id);
  assert.equal(label(page), "Right");
});

test("all 206: a question about the other hand moves the camera to it", t => {
  const page = open(t, { settings: { mode: "learn", set: "carpals", names: "all" } });
  page.click("[data-start]");
  for (let i = 0; i < 8; i++) {
    const want = LIST.find(b => b.name === title(page)), shown = page.window.view.frames.at(-1).ids;
    assert.ok(shown.every(id => id.endsWith(want.id.slice(-2))), `${want.id} isn't in the picture`);
    press(page, want.id);
    page.tick(800);
  }
});

test("Not sure counts as a miss, and the everyday name can be turned off", t => {
  const page = open(t, { settings: { mode: "learn", set: "thigh" } });
  page.click("[data-start]");
  assert.equal(text(page.$("#prompt .sub")), "Thigh bone");
  page.click("[data-skip]");
  assert.equal(label(page), "Not quite");
  page.click('[data-key="hints"][data-value="false"]');
  assert.equal(label(page), "Not quite");   // the round carries on
  page.click("[data-next]");
  assert.equal(page.$("#prompt .sub"), null);
});

test("bones hidden inside others come with a pointer to X-ray", t => {
  const page = open(t, { settings: { mode: "learn", set: "ear" } });
  page.click("[data-start]");
  assert.match(text(page.$("#note")), /X-ray/);
});

test("a bone is known once it's right twice in a row, and Learn ends when they all are", t => {
  const page = open(t, { settings: { mode: "learn", set: "thigh" } });
  page.click("[data-start]");
  let turns = 0;
  while (page.$("[data-skip]") && turns < 20) { answerFind(page, true); page.tick(800); turns++; }
  assert.equal(turns, 4);
  assert.equal(title(page), "You’re caught up");
  assert.match(text(page.$('[data-set="thigh"] .count')), /^2\/2/);
  page.click("[data-extra]");
  assert.equal(label(page), "Find this bone");
  assert.equal(page.saved("wb.bones.memory")["find:femur"].box, 2);
});

// ---------- name it ----------

for (const bones of ["kinds", "all"]) {
  test(`Name it: every question has four different names and one right answer (${bones})`, t => {
    const page = open(t, { settings: { mode: "test", ask: "name", names: bones } });
    page.click("[data-start]");
    const total = bones === "kinds" ? 60 : 206;
    for (let i = 0; i < total; i++) {
      const bone = asked(page), key = bones === "kinds" ? bone.kind : bone.id, choices = page.$$("[data-choice]");
      assert.equal(new Set(choices.map(text)).size, 4);
      assert.equal(choices.filter(c => c.dataset.choice === key).length, 1);
      assert.doesNotMatch(text(page.$("#prompt h2")), new RegExp(KINDS[bone.kind].name.split(" ")[0], "i"));
      page.click(`[data-choice="${key}"]`);
      assert.equal(label(page), "Right");
      page.tick(800);
    }
    assert.equal(title(page), `${total}/${total}`);
    assert.deepEqual(page.errors, []);
  });
}

test("on a phone, each new question brings its name back into view", t => {
  const phone = window => {
    const real = window.matchMedia;
    window.matchMedia = media => media.includes("max-width") ? { ...real(media), matches: true } : real(media);
  };
  const shown = page => page.scrolls.filter(s => s.target.id === "prompt").length;
  const play = before => {
    const page = open(t, { settings: { mode: "learn", set: "head" }, before });
    page.click("[data-start]");
    page.click("[data-skip]");
    const started = shown(page);
    page.click("[data-next]");
    return shown(page) - started;
  };
  assert.equal(play(phone), 1);
  assert.equal(play(), 0, "a computer shows it all at once, so nothing moves");
});

test("Name it: number keys choose, and a wrong pick shows both", t => {
  const page = open(t, { settings: { mode: "learn", ask: "name", set: "arm" } });
  page.click("[data-start]");
  const { kind } = asked(page), at = page.$$("[data-choice]").findIndex(c => c.dataset.choice !== kind);
  page.key("body", String(at + 1));
  assert.equal(label(page), "Not quite");
  assert.equal(page.$$(".choice.bad").length, 1);
  assert.equal(page.$(".choice.good").dataset.choice, kind);
});

// Opens a typed question about one bone, answers it, and says how it went.
function typed(t, id, answer, bones = "kinds") {
  const { kind } = LIST.find(b => b.id === id), key = bones === "kinds" ? kind : id;
  const page = open(t, { settings: { mode: "learn", ask: "name", answer: "type", set: "misses", names: bones }, saved: { "wb.bones.misses": [key] } });
  page.click("[data-start]");
  page.type("#actions input", answer);
  page.fire("#actions form", "submit");
  return { result: label(page), note: text(page.$("#prompt .text")), page };
}

test("typed names can be written the way people write them", t => {
  for (const [id, answer, bones] of [
    ["femur_l", "femur"], ["femur_l", " FEMUR "], ["frontal", "frontal"], ["frontal", "Frontal bone"], ["c1", "atlas"], ["c1", "C1"], ["hip_l", "coxal bone"], ["hip_l", "hip"],
    ["rib4_l", "ribs"], ["c5", "cervical vertebrae"], ["pph2_hand_l", "proximal phalanx"], ["pph2_hand_l", "proximal phalange of the hand"], ["med_cuneiform_l", "medial cuneiform"],
    ["rib5_l", "left 5th rib", "all"], ["rib5_l", "rib 5", "all"], ["rib5_l", "fifth rib", "all"], ["t7", "T7", "all"], ["pph1_hand_l", "proximal phalanx of the thumb", "all"],
    ["pph3_hand_r", "right proximal phalanx middle finger", "all"], ["mc2_l", "second metacarpal", "all"], ["mt1_l", "1st metatarsal", "all"], ["radius_r", "radius", "all"]
  ]) if (LIST.some(b => b.id === id)) assert.equal(typed(t, id, answer, bones).result, "Right", `${answer} for ${id}`);
    else assert.fail(`no bone called ${id}`);
});

test("one typo is forgiven and corrected, but another bone's name is never close enough", t => {
  const typo = typed(t, "scapula_l", "scapulla");
  assert.equal(typo.result, "Right");
  assert.equal(typo.note, "It’s spelled Scapula.");
  for (const [id, answer, bones] of [["femur_l", "tibia"], ["femur_l", "fmr"], ["trapezoid_l", "trapezium"], ["pph2_hand_l", "proximal phalanx foot"], ["pph2_hand_l", "phalanx"], ["med_cuneiform_l", "cuneiform"],
    ["rib5_l", "right 5th rib", "all"], ["rib5_l", "6th rib", "all"], ["rib5_l", "rib", "all"], ["pph1_hand_l", "proximal phalanx", "all"], ["femur_l", "constructor"]]) {
    assert.equal(typed(t, id, answer, bones).result, "Not quite", `${answer} for ${id}`);
  }
});

test("typing the everyday name asks for the real one instead of counting it wrong", t => {
  const { result, page } = typed(t, "patella_l", "kneecap");
  assert.equal(result, "Leg · Thigh & knee");
  assert.match(text(page.$("#note")), /everyday name/);
  page.type("#actions input", "patella");
  page.fire("#actions form", "submit");
  assert.equal(label(page), "Right");
});

// ---------- test ----------

test("Test asks each bone once, then colors the skeleton and offers the misses", t => {
  const page = open(t, { settings: { mode: "test", set: "arm" } });
  page.click("[data-start]");
  const seen = [], missed = [];
  for (let i = 0; i < 5; i++) {
    seen.push(title(page));
    if (i % 2) { missed.push(title(page)); answerFind(page, false); page.click("[data-next]"); }
    else { answerFind(page, true); page.tick(800); }
  }
  assert.equal(new Set(seen).size, 5);
  assert.equal(title(page), "3/5");
  assert.equal(lit(page, "bad").length, 4);
  assert.equal(lit(page, "good").length, 6);
  for (const name of missed) assert.ok(text(page.$("#prompt .text")).includes(name));
  press(page, "ulna_l");
  assert.match(text(page.$("#prompt .text")), /^Ulna\./);
  assert.equal(title(page), "3/5");
  page.click("[data-practice]");
  assert.equal(page.saved("wb.bones.settings").set, "misses");
  assert.ok(missed.includes(title(page)));
  assert.equal(live(page).size, 4);
});

test("the best score is kept for each kind of test, and only beaten by a better one", t => {
  const page = open(t, { settings: { mode: "test", set: "thigh" } });
  const play = (ok, wait) => { page.click("[data-start]"); for (let i = 0; i < 2; i++) { page.tick(wait); answerFind(page, ok); if (ok) page.tick(800); else page.click("[data-next]"); } };
  play(true, 3000);
  const [[key, first]] = Object.entries(page.saved("wb.bones.bests"));
  assert.equal(`${first.score}/${first.of}`, "2/2");
  play(true, 1000);
  assert.equal(label(page), "New best score");
  const faster = page.saved("wb.bones.bests")[key];
  assert.ok(faster.ms < first.ms);
  play(false, 100);
  assert.deepEqual(page.saved("wb.bones.bests")[key], faster);
  assert.equal(label(page), "Test finished");
});

test("the clock stops while a miss is on screen", t => {
  const page = open(t, { settings: { mode: "test", set: "arm" } });
  page.click("[data-start]");
  page.tick(2000);
  answerFind(page, false);
  page.tick(60000);
  assert.equal(text(page.$("#time")), "0:02");
  assert.match(text(page.$("#stats")), /Paused/);
});

test("a test can be stopped early without setting a best, and leaving one asks first", t => {
  const page = open(t, { settings: { mode: "test", set: "arm" } });
  page.click("[data-start]");
  page.click('[data-set="leg"]');                    // nothing answered yet, so nothing to lose
  assert.equal(page.saved("wb.bones.settings").set, "leg");
  page.click("[data-start]");
  answerFind(page, true); page.tick(800);
  page.click('[data-set="arm"]');
  assert.equal(page.$("#leave").open, true);
  page.click('#leave [value="keep"]');
  assert.equal(page.saved("wb.bones.settings").set, "leg");
  page.click("[data-finish]");
  assert.equal(label(page), "Test ended early");
  assert.equal(page.saved("wb.bones.bests"), undefined);
  page.click("[data-start]");
  answerFind(page, true); page.tick(800);
  page.click('[data-set="arm"]');
  page.click('#leave [value="end"]');
  assert.equal(page.saved("wb.bones.settings").set, "arm");
});

test("a shorter test asks only that many", t => {
  const page = open(t, { settings: { mode: "test" } });
  page.click('[data-key="count"][data-value="10"]');
  page.click("[data-start]");
  assert.match(text(page.$("#prompt .meta")), /1\/10/);
});

// ---------- saved settings ----------

test("the choice of 60 names or all 206 is kept from before the setting was renamed", t => {
  const page = open(t, { settings: { bones: "all", at: "rib5_r" } });
  assert.equal(title(page), "Right 5th rib");
  page.click('[data-key="names"][data-value="kinds"]');
  assert.equal(page.saved("wb.bones.settings").names, "kinds");
  assert.equal(page.saved("wb.bones.settings").bones, undefined);
});

test("damaged or missing saved data starts fresh", t => {
  for (const savedRaw of [{ "wb.bones.settings": "{oops" }, { "wb.bones.settings": '"text"', "wb.bones.memory": "[1]", "wb.bones.bests": "null", "wb.bones.misses": '{"a":1}' },
    { "wb.bones.settings": '{"mode":"constructor","set":"toString","ask":7,"names":null,"side":"up","at":"__proto__","count":3}' }, { "wb.bones.settings": '{"set":"misses"}' }]) {
    const page = openPage("games/bone-atlas/index.html", { t, scripts: { "js/atlas/view.js": VIEW }, savedRaw });
    page.tick(1);
    assert.equal(title(page), "Femur");
    assert.deepEqual(page.errors, []);
  }
  const page = open(t, { storageBlocked: true, saved: {} });
  page.click('[data-step="1"]');
  assert.equal(title(page), "Patella");
});
