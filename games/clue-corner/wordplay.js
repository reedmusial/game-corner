/*
  Reads the markup in clues.js and works out how each clue makes its answer.

    Wordplay.parse(clue.clue)   the clue in pieces: [{ role: "ind", text: "Broken" }, { role: "", text: " " }, ...]
    Wordplay.text(clue)         the clue as players read it, without the (5)
    Wordplay.trace(clue)        where each letter of the answer comes from, or null if the letters don't work
*/
window.Wordplay = (() => {
  const ROLES = { d: "def", i: "ind", f: "fod" };
  const lettersOf = s => s.toUpperCase().replace(/[^A-Z]/g, "");

  function parse(markup) {
    const parts = [];
    let at = 0;
    for (const m of markup.matchAll(/([dif])\{([^{}=]+)(?:=([A-Z]+))?\}/g)) {
      if (m.index > at) parts.push({ role: "", text: markup.slice(at, m.index) });
      parts.push({ role: ROLES[m[1]], text: m[2], ...(m[3] && { gives: m[3] }) });
      at = m.index + m[0].length;
    }
    if (at < markup.length) parts.push({ role: "", text: markup.slice(at) });
    return parts;
  }

  const text = clue => parse(clue.clue).map(p => p.text).join("");

  // The letters one piece of fodder offers. `part` is its place in the clue and `char` the letter's
  // place in that text. A piece that stands for something else has no letters to point at, so its
  // letters get a `spot` instead: how far along the words they should seem to come from, 0 to 1.
  function offers(p, part) {
    if (p.gives) return [...p.gives].map((letter, i) => ({ letter, part, spot: (i + 0.5) / p.gives.length }));
    return [...p.text].map((c, char) => ({ letter: c.toUpperCase(), part, char })).filter(s => /[A-Z]/.test(s.letter));
  }

  // Each returns every way that type could use the fodder. trace() keeps the one that spells the answer.
  const WAYS = {
    anagram(pieces, answer) {
      const pool = pieces.flat(), used = [];
      if (pool.length !== answer.length) return [];
      for (const letter of answer) {
        const i = pool.findIndex(s => s.letter === letter);
        if (i < 0) return [];
        used.push(...pool.splice(i, 1));
      }
      return [used];
    },
    hidden(pieces, answer) {
      const all = pieces.flat(), at = all.map(s => s.letter).join("").indexOf(answer);
      return at < 0 || all.length === answer.length ? [] : [all.slice(at, at + answer.length)];
    },
    reversal: pieces => [pieces.flat().reverse()],
    selection(pieces, answer, parts) {
      const all = pieces.flat(), at = (s, by) => parts[s.part].text[s.char + by] || " ";
      return [
        all.filter(s => at(s, -1) === " "),      // first letters
        all.filter(s => at(s, 1) === " "),       // last letters
        all.filter((s, i) => i % 2 === 0),       // 1st, 3rd, 5th ...
        all.filter((s, i) => i % 2 === 1)        // 2nd, 4th, 6th ...
      ];
    },
    deletion: pieces => [pieces.flat().slice(1), pieces.flat().slice(0, -1)],
    charade: pieces => [pieces.flat()],
    container([a, b, ...rest]) {
      if (!b || rest.length) return [];
      const put = (inside, outside) => outside.slice(1).map((s, i) => [...outside.slice(0, i + 1), ...inside, ...outside.slice(i + 1)]);
      return [...put(a, b), ...put(b, a)];
    }
  };

  // Double definitions and homophones aren't built from letters, so there's nothing to trace.
  const traceable = clue => clue.type in WAYS;

  function trace(clue) {
    if (!traceable(clue)) return null;
    const parts = parse(clue.clue);
    const pieces = parts.map((p, i) => p.role === "fod" ? offers(p, i) : null).filter(Boolean);
    return WAYS[clue.type](pieces, clue.answer, parts).find(way => way.map(s => s.letter).join("") === clue.answer) || null;
  }

  return { parse, text, trace, traceable, lettersOf };
})();
