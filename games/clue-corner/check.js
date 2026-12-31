/*
  Checks that every clue is built correctly. It can't tell whether a clue is fun or fair, so read them too.

    node games/clue-corner/check.js      checks them all and lists any problems
    ClueCheck.problems(clue)             the same for one clue; review.html uses this
*/
if (typeof window === "undefined") {
  globalThis.window = globalThis;
  require("./clues.js");
  require("./wordplay.js");
}

window.ClueCheck = (() => {
  const { parse, text, trace, traceable, lettersOf } = window.Wordplay;

  function problems(clue) {
    const found = [], parts = parse(clue.clue), type = window.CLUE_TYPES[clue.type];
    const having = role => parts.filter(p => p.role === role);
    if (!type) return [`"${clue.type}" isn't one of the clue types`];

    if (!/^[A-Z]{3,9}$/.test(clue.answer)) found.push("the answer must be 3 to 9 capital letters, with no spaces");
    if (/[{}=]/.test(text(clue))) found.push("a { } or = is out of place in the clue");
    if (/'|"/.test(text(clue) + clue.why)) found.push("use curly quotes (’ “ ”)");
    if (!clue.why) found.push("there's no explanation");

    const words = text(clue).split(/[^A-Za-z’]+/).map(lettersOf);
    if (words.includes(clue.answer)) found.push("the answer is one of the words in the clue");

    const defs = having("def").length, wanted = clue.type === "double" ? 2 : 1;
    if (defs !== wanted) found.push(`needs ${wanted} definition${wanted > 1 ? "s" : ""}, has ${defs}`);
    const marked = parts.filter(p => p.role);
    if (![marked[0], marked.at(-1)].some(p => p?.role === "def")) found.push("the definition must be at the start or end");
    // Anything unmarked outside the first and last parts would be a word with no job.
    if (parts[0].role === "" || (parts.at(-1).role === "" && /[a-z]/i.test(parts.at(-1).text))) found.push("there are unmarked words at the start or end");

    if (type.does && !having("ind").length) found.push("there's no indicator");
    if (!type.does && having("ind").length) found.push("this type doesn't have an indicator");
    if (clue.type === "double" ? having("fod").length : !having("fod").length) found.push("wrong amount of fodder for this type");

    if (traceable(clue) && !trace(clue)) found.push("the fodder doesn't make the answer");
    if (clue.type === "charade" && having("fod").length < 2) found.push("a charade needs at least two pieces");
    if (clue.type === "homophone" && !having("fod").every(p => p.gives && p.gives !== clue.answer)) found.push("say which word it sounds like, as f{a couple=PAIR}");
    return found;
  }

  // Problems with the list as a whole.
  function listProblems() {
    const all = [...window.CLUES, ...window.PRACTICE].map(c => c.answer);
    const found = [...new Set(all.filter((a, i) => all.indexOf(a) !== i))].map(a => `${a} is used twice`);
    if (!/^\d{4}-\d\d-\d\d$/.test(window.FIRST_DAY) || isNaN(Date.parse(window.FIRST_DAY))) found.push("FIRST_DAY isn't a date like 2027-01-31");
    return found;
  }

  return { problems, listProblems };
})();

if (typeof module !== "undefined" && require.main === module) {
  const bad = [...window.CLUES, ...window.PRACTICE].flatMap(c => window.ClueCheck.problems(c).map(p => `${c.answer}: ${p}`)).concat(window.ClueCheck.listProblems());
  console.log(bad.length ? bad.join("\n") : `All ${window.CLUES.length} daily and ${window.PRACTICE.length} practice clues check out.`);
  process.exitCode = bad.length ? 1 : 0;
}
