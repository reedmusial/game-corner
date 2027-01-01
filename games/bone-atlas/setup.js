// Turns the list of bones into what js/atlas/app.js needs. The notes at the top of that file say what each part is for.
window.ATLAS = (() => {
  const { sets, kinds, list, extras } = window.BONES;
  const sideOf = id => ({ l: "left", r: "right" }[(id.match(/_([lr])$/) || [])[1]] || "");
  const partsOf = id => sets.find(s => s.id === id).parts.map(p => p.id);
  const bones = list.map(([id, kind, name]) => ({ id, kind, name, part: kinds[kind].part, parts: [kinds[kind].part], side: sideOf(id), color: "bone" }));

  return {
    saved: "bones",
    model: { file: "model.js", holds: "BONE_MODEL" },
    start: { set: "all", at: "femur_l" },
    words: {
      one: "bone", model: "skeleton", counted: { kinds: "bone name", all: "bone" },
      names: "Bones", lists: { kinds: "60 names", all: "All 206" }, hints: "Everyday names",
      left: "The skeleton’s left is on your right.",
      deep: "This one is hidden inside others. Turn on <b>X-ray</b>, or use <b>Peel</b> to take bones away.",
      examples: "Femur, kneecap or T7",
      nothing: "No bone matches that. Try a name like femur or kneecap, or a vertebra like T7."
    },
    sets,

    // The 60 names, or every bone on its own.
    items: {
      kinds: Object.entries(kinds).map(([key, k]) => {
        const ids = bones.filter(b => b.kind === key).map(b => b.id);
        return { ...k, key, kind: key, ids, keys: [key, ...ids], many: ids.length > 2 };
      }),
      all: bones.map(b => ({ ...kinds[b.kind], key: b.id, kind: b.kind, name: b.name, also: [], loose: kinds[b.kind].name, ids: [b.id], keys: [b.id, b.kind], side: b.side }))
    },
    pieces: [
      ...bones,
      ...Object.entries(extras).flatMap(([extra, parts]) => Object.entries(parts).flatMap(([part, ids]) =>
        ids.map(id => ({ id, extra, parts: [part], side: sideOf(id), color: extra, opacity: extra === "tooth" ? 1 : 0.6 }))))
    ],
    extras: {
      tooth: "That’s a tooth. Teeth aren’t counted as bones.",
      disc: "That’s a disc, a cushion between two vertebrae. It isn’t a bone.",
      cartilage: "That’s cartilage, which joins the ribs to the sternum. It isn’t a bone."
    },

    areas: {
      head: { name: "Head", parts: partsOf("head") },
      ears: { name: "Ears", parts: ["ear"] },
      spine: { name: "Spine", parts: ["spine"] },
      ribs: { name: "Rib cage", parts: ["ribcage"] },
      pelvis: { name: "Pelvis", parts: ["pelvis"] },
      arms: { name: "Arms", parts: partsOf("arm") },
      hands: { name: "Hands", parts: partsOf("hand") },
      legs: { name: "Legs", parts: partsOf("leg") },
      feet: { name: "Feet", parts: partsOf("foot") }
    },
    typing: { optional: ["bone", "vertebra", "finger", "toe"], brackets: /phalanx/ },

    // Bones are a little darker on a light background, so they stand out from it.
    colors: light => light
      ? { bone: "#cdb591", tooth: "#e3dccb", disc: "#8fa9b8", cartilage: "#8fb0c0" }
      : { bone: "#e6d9bf", tooth: "#f4f0e8", disc: "#93b4c1", cartilage: "#a8c7d3" }
  };
})();
