// Turns the list of parts and vessels into what js/atlas/app.js needs. The notes at the top of that file say what each
// part is for.
window.ATLAS = (() => {
  const { sets, things, groups, units, easy, around } = window.HEART;
  const sideOf = id => ({ l: "left", r: "right" }[(id.match(/_([lr])$/) || [])[1]] || "");
  const partsOf = id => sets.find(s => s.id === id).parts.map(p => p.id);
  const lower = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
  const INSIDE = 3;   // the layer with the valves and the small muscles, which the heart's walls hide

  const pieces = [];
  for (const [kind, { part, units: its }] of Object.entries(groups)) {
    for (const unit of its) {
      const { color, layer, pieces: ids } = units[unit], { name } = things[unit];
      for (const id of ids) {
        const side = sideOf(id), says = side && !/^(left|right) |right lung$/i.test(name) ? `${side === "left" ? "Left" : "Right"} ${lower(name)}` : name;
        pieces.push({ id, kind, name: says, part, parts: [part], side, color, layer, shell: part === "chambers" && layer < INSIDE, target: easy.includes(id) ? `pk_${id}` : id });
      }
    }
  }

  // An item for one group, or for one unit of a group.
  const item = (key, kind, its, keys) => {
    const ids = its.flatMap(unit => units[unit].pieces), sides = new Set(ids.map(sideOf));
    return {
      ...things[key], key, kind, part: groups[kind].part, ids, keys, from: (key === kind && groups[kind].from) || units[its[0]].from, many: its.length > 1,
      side: sides.size === 1 ? [...sides][0] : "", deep: units[its[0]].layer === INSIDE
    };
  };

  return {
    saved: "heart",
    model: { file: "model.js", holds: "HEART_MODEL" },
    start: { set: "heart", at: "lv" },
    words: {
      one: "part", model: "model", counted: { kinds: "main part", all: "part" },
      names: "Parts", lists: { kinds: "Main 81", all: "All 250" }, hints: "Hints",
      left: "The body’s left is on your right.",
      deep: "This one is inside the heart. Choose <b>Valves</b>, or turn on <b>X-ray</b>, to see in.",
      examples: "Aorta, LAD or jugular",
      nothing: "Nothing matches that. Try a name like aorta, mitral or jugular."
    },
    sets,

    // The main names, or every part and branch on its own.
    items: {
      kinds: Object.entries(groups).filter(([, g]) => g.main).map(([key, g]) => item(key, key, g.units, [key, ...g.units])),
      all: Object.entries(groups).flatMap(([kind, g]) => g.units.map(unit => item(unit, kind, [unit], [unit, kind])))
    },
    pieces: [...pieces, ...Object.entries(around).map(([id, parts]) => ({ id, faint: true, parts: parts.split(" "), side: sideOf(id), color: "around", opacity: id === "brain" ? 0.4 : 1 }))],

    areas: {
      heart: { name: "Heart", parts: partsOf("heart") },
      head: { name: "Head & neck", parts: partsOf("head") },
      chest: { name: "Chest", parts: ["chest"] },
      abdomen: { name: "Abdomen", parts: ["abdomen"] },
      pelvis: { name: "Pelvis", parts: ["pelvis"] },
      arms: { name: "Arm", parts: ["shoulder"] },
      hands: { name: "Hand", parts: ["forearm"] },
      thighs: { name: "Thigh", parts: ["thigh"] },
      feet: { name: "Lower leg", parts: ["lowerleg"] }
    },
    layers: [
      { name: "All", title: "Shows the heart, the arteries and the veins.", from: 0 },
      { name: "Arteries", title: "Leaves out the veins.", from: 2 },
      { name: "Valves", title: "Shows what’s inside the heart: its valves and the small muscles that hold them.", from: INSIDE }
    ],
    alone: true,
    frame: { name: "Bones", title: "Show or hide the faint bones and brain" },
    typing: { optional: ["and"] },

    // Red for blood that's rich in oxygen and blue for blood that's low in it, as in a textbook. The lit-up part is yellow
    // in every theme, because the theme's own color could look like an artery or a vein. While answers are marked right
    // and wrong the rest turn pale, so a red mark doesn't look like an artery.
    colors(light, judged) {
      const look = light
        ? { at: "#ffc21a", heart: "#c0665c", papillary: "#a8564e", valve: "#e6d2ac", artery: "#cf4237", pv: "#cf4237", vein: "#4a69c4", pa: "#4a69c4", portal: "#8a5fc4", around: "#8d8069", faint: 0.13 }
        : { at: "#ffd84a", heart: "#bf6f66", papillary: "#a8564e", valve: "#f0e3cc", artery: "#d0453a", pv: "#d0453a", vein: "#5272d2", pa: "#5272d2", portal: "#8f66cc", around: "#cfc3a8", faint: 0.1 };
      if (judged) for (const color of ["heart", "papillary", "valve", "artery", "pv", "vein", "pa", "portal"]) look[color] = light ? "#d9cec8" : "#8f8a92";
      return look;
    }
  };
})();
