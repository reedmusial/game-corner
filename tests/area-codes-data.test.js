// The area code lists and the map: nothing missing, nothing twice, nothing that gives two right answers.
const test = require("node:test");
const assert = require("node:assert/strict");
const { openPage } = require("./helpers/page.js");

const page = openPage("games/area-codes/index.html");
const read = name => JSON.parse(page.window.eval(`JSON.stringify(${name})`));
const [AREAS, STATES, SINCE, SHAPES, STATE_LINES] = ["AREAS", "STATES", "SINCE", "SHAPES", "STATE_LINES"].map(read);
page.close();

const codesIn = state => [...new Set(AREAS.filter(a => a.state === state).flatMap(a => a.codes))].sort();
const repeated = list => list.filter((item, i) => list.indexOf(item) !== i);

test("all 372 codes are here, for the 50 states and DC", () => {
  const all = new Set(AREAS.flatMap(a => a.codes));
  assert.equal(all.size, 372);
  assert.equal(Object.keys(STATES).length, 51);
  for (const code of all) assert.match(code, /^[2-9]\d\d$/);
  for (const state in STATES) assert.ok(codesIn(state).length, `${state} has no codes`);
  assert.deepEqual(Object.keys(SINCE).sort(), [...all].sort(), "every code has a year, and nothing else does");
  for (const [code, year] of Object.entries(SINCE)) assert.ok(year >= 1947 && year <= 2026, `${code} started in ${year}?`);
});

test("the states have the codes they should", () => {
  const expected = {
    AK: "907", CT: "203 475 860 959", DC: "202 771", GA: "229 404 470 478 678 706 762 770 912 943", HI: "808",
    KS: "316 620 785 913", MA: "339 351 413 508 617 774 781 857 978", NV: "702 725 775", OR: "458 503 541 971",
    UT: "385 435 801", WA: "206 253 360 425 509 564", WY: "307"
  };
  for (const [state, codes] of Object.entries(expected)) assert.equal(codesIn(state).join(" "), codes, state);
});

test("a code belongs to one state, and to one place unless it's one of the shared ones", () => {
  const states = {}, places = {};
  for (const a of AREAS) for (const c of a.codes) {
    (states[c] ||= new Set()).add(a.state);
    places[c] = (places[c] || 0) + 1;
  }
  assert.deepEqual(Object.keys(states).filter(c => states[c].size > 1), []);
  assert.deepEqual(Object.keys(places).filter(c => places[c] > 1).sort(), ["321", "470", "564", "678", "872", "878", "917", "943"]);
});

test("every place has its own first code, its own outline and its own main city", () => {
  const first = AREAS.map(a => a.codes[0]);
  assert.deepEqual(repeated(first), []);
  assert.deepEqual(Object.keys(SHAPES).sort(), [...first].sort());
  assert.deepEqual(repeated(AREAS.map(a => `${a.cities[0]}, ${a.state}`)), []);
  for (const a of AREAS) {
    assert.match(SHAPES[a.codes[0]], /^(M-?\d+ -?\d+l[-\d ]+z)+$/, a.codes[0]);
    assert.deepEqual(repeated(a.cities), [], a.codes[0]);
    assert.ok(a.cities.every(c => c.trim() === c && c), a.codes[0]);
  }
  // The same city listed under two places in a state would make a question with two right answers.
  assert.deepEqual(repeated(AREAS.flatMap(a => a.cities.map(c => `${c}, ${a.state}`))), []);
});

test("labels sit inside the places they name", () => {
  // Counts how many times a line from the point crosses the outline: an odd number means it's inside.
  const inside = (path, [px, py]) => {
    let hit = false;
    for (const ring of path.split("z").filter(Boolean)) {
      const [start, rest] = ring.slice(1).split("l"), [x0, y0] = start.match(/-?\d+/g).map(Number), pts = [[x0, y0]];
      const steps = rest.match(/-?\d+/g).map(Number);
      for (let i = 0; i < steps.length; i += 2) pts.push([pts.at(-1)[0] + steps[i], pts.at(-1)[1] + steps[i + 1]]);
      pts.forEach(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % pts.length];
        if ((y1 > py) !== (y2 > py) && px < (x2 - x1) * (py - y1) / (y2 - y1) + x1) hit = !hit;
      });
    }
    return hit;
  };
  for (const a of AREAS) {
    assert.ok(inside(SHAPES[a.codes[0]], a.at.map(v => v * 100)), `${a.codes[0]}'s label is outside it`);
    const [l, t, r, b] = a.box;
    assert.ok(a.at[0] > l && a.at[0] < r && a.at[1] > t && a.at[1] < b, a.codes[0]);
    assert.ok(a.room > 0, a.codes[0]);
  }
});

test("neighbors agree with each other and never share a color", () => {
  for (const [id, s] of Object.entries(STATES)) for (const n of s.near) {
    assert.ok(STATES[n].near.includes(id), `${id} and ${n}`);
    assert.notEqual(s.color, STATES[n].color, `${id} and ${n} have the same color`);
  }
  assert.deepEqual(STATES.TN.near, ["AL", "AR", "GA", "KY", "MO", "MS", "NC", "VA"]);
  assert.deepEqual(Object.keys(STATE_LINES), ["main", "AK", "HI"]);
});
