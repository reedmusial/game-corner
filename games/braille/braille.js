/*
  The braille alphabet, and what's used to teach it. This is Unified English Braille, the kind used in the US.

  A cell is written as the numbers of its raised dots, such as "145" for D:

       1 4
       2 5
       3 6
*/
window.Braille = (() => {
  const CODES = {
    A: "1", B: "12", C: "14", D: "145", E: "15", F: "124", G: "1245", H: "125", I: "24", J: "245",
    K: "13", L: "123", M: "134", N: "1345", O: "135", P: "1234", Q: "12345", R: "1235", S: "234", T: "2345",
    U: "136", V: "1236", W: "2456", X: "1346", Y: "13456", Z: "1356"
  };
  const LETTERS = Object.keys(CODES), NUMBERS = [..."1234567890"];
  const DIGITS = Object.fromEntries(NUMBERS.map((n, i) => [n, CODES[LETTERS[i]]]));   // 1 is A, and 0 is J

  // These go in front: capital before a capital letter, number before a number, letter before an a to j right after a number.
  const SIGNS = { capital: "6", number: "3456", letter: "56" };
  const MARKS = {
    ".": ["256"], ",": ["2"], "?": ["236"], "!": ["235"], "'": ["3"], "-": ["36"], ":": ["25"], ";": ["23"], "“": ["236"], "”": ["356"],
    "(": ["5", "126"], ")": ["5", "345"], "/": ["456", "34"], "&": ["4", "12346"], "@": ["4", "1"], "#": ["456", "1456"],
    "%": ["46", "356"], "$": ["4", "234"], "+": ["5", "235"], "=": ["5", "2356"], "*": ["5", "35"]
  };

  // Words that take a single cell. The first five have a cell of their own, and the rest borrow a letter's.
  const OWN = { AND: "12346", FOR: "123456", OF: "12356", THE: "2346", WITH: "23456" };
  const BORROWED = {
    BUT: "B", CAN: "C", DO: "D", EVERY: "E", FROM: "F", GO: "G", HAVE: "H", JUST: "J", KNOWLEDGE: "K", LIKE: "L", MORE: "M", NOT: "N",
    PEOPLE: "P", QUITE: "Q", RATHER: "R", SO: "S", THAT: "T", US: "U", VERY: "V", WILL: "W", IT: "X", YOU: "Y", AS: "Z"
  };
  const SHORTCUTS = { ...OWN, ...Object.fromEntries(Object.entries(BORROWED).map(([word, c]) => [word, CODES[c]])) };

  // None of these have a shortcut inside them, so they look the same here as on a real sign.
  const WORDS = ("HI YES NO UP ICE HAT CAT DOG KEY MAP BUS VAN SKY SUN JAM FOX ZOO GYM JOB " +
    "EXIT PULL ROOM CAFE TAXI LIFT POOL SALE DESK GATE MILK CAKE LOVE HOME KISS JUMP QUIZ ZOOM BLUE GOLD TREE BIRD BIKE GIFT LAMP MAIL " +
    "HOTEL FLOOR HELLO PIZZA MUSIC SMILE LEMON APPLE PIANO RADIO").split(" ");

  const LESSONS = [
    { id: "first", name: "A B C D E", title: "The first five", items: [..."ABCDE"], numbered: true,
      text: "A braille cell has room for six raised dots, and each spot has a number. The letters A to J only use the top four, which make a square." },
    { id: "square", name: "F G H I J", title: "The rest of the square", items: [..."FGHIJ"],
      text: "G is the whole square. D, F, H and J are each missing one corner. Watch for mirror pairs: D and F, E and I, H and J." },
    { id: "three", name: "K L M N O", title: "Add dot 3", items: [..."KLMNO"],
      text: "Here’s the trick that makes braille easy. Take A to E, add dot 3 at the bottom left, and you have K to O." },
    { id: "again", name: "P Q R S T", title: "Same trick again", items: [..."PQRST"],
      text: "Take F to J, add dot 3, and you have P to T." },
    { id: "six", name: "U V W X Y Z", title: "Add dot 6", items: [..."UVWXYZ"],
      text: "Take K to O, add dot 6 at the bottom right, and you have U, V, X, Y and Z. W is the odd one out. Louis Braille was French, and French hardly used a W, so it was added later. It’s R in a mirror." },
    { id: "numbers", name: "Numbers", title: "Numbers are letters too", items: NUMBERS, write: 4,
      text: "A number sign turns the letters A to J into 1 to 9 and 0. One sign covers the whole number, so 12 is the sign, then A, then B. Look for these on elevator buttons and hotel rooms." },
    { id: "words", name: "Words", title: "Whole words", items: ["EXIT", "PULL", "ROOM", "HI", "YES", "HOTEL", "CAFE", "LOVE"], write: 3,
      text: "Signs print words in capitals, but the braille below is usually plain letters like these. Take it one cell at a time, from left to right." },
    { id: "shortcuts", name: "Shortcuts", title: "One cell, one word", items: ["AND", "FOR", "OF", "THE", "WITH", "BUT", "CAN", "GO", "YOU"], write: 5,
      text: "Signs and books save room with shortcuts. The first five words here have a cell of their own. A letter standing alone can be a word too, so B is but, and Y is you." }
  ];

  const byDots = Object.fromEntries(LETTERS.map(c => [CODES[c], c]));
  const numberFor = Object.fromEntries(NUMBERS.map(n => [DIGITS[n], n]));
  const isNumber = text => /^\d+$/.test(text);

  // The cells someone has to write for a letter, number, word or shortcut. A number's sign isn't one of them.
  const steps = text => SHORTCUTS[text] ? [{ text, dots: SHORTCUTS[text] }] : [...text].map(c => ({ text: c, dots: DIGITS[c] || CODES[c] }));
  const cells = text => [...(isNumber(text) ? [{ text: "sign", dots: SIGNS.number }] : []), ...steps(text)];

  // How each letter is made from an earlier one: { from, added }.
  function pattern(c) {
    const i = LETTERS.indexOf(c);
    if (c === "W" || i < 10) return null;
    return i < 20 ? { from: LETTERS[i - 10], added: "3" } : { from: "KLMNO"["UVXYZ".indexOf(c)], added: "6" };
  }
  const SHAPES = {
    A: "One dot, top left", B: "Two dots, one under the other", C: "Two dots, side by side", D: "The square, missing the bottom left",
    E: "Two dots, sloping down", F: "The square, missing the bottom right", G: "The whole square", H: "The square, missing the top right",
    I: "Two dots, sloping up", J: "The square, missing the top left", W: "R in a mirror"
  };
  const note = c => SHAPES[c] || `${pattern(c).from} plus dot ${pattern(c).added}`;
  const borrows = word => BORROWED[word];   // BUT borrows B

  // ---------- translating ----------

  const plain = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’]/g, "'").replace(/[–—−]/g, "-");

  // A message becomes a list of words, each a list of { cells, text, sign }. Anything there's no braille for is left out.
  // Every word is spelled out in full, without shortcuts.
  function encode(text) {
    return plain(text).trim().split(/\s+/).map(word => {
      const out = [], put = (cells, label, sign = false) => out.push({ cells: [].concat(cells), text: label, sign });
      const capitals = /[A-Z]{2,}(?![a-z])/y;   // a run of capitals gets two signs at the start instead of one before each
      let number = false, shouting = 0;
      [...word].forEach((c, i, all) => {
        const next = all[i + 1] || "", before = all[i - 1] || "";
        if (/\d/.test(c)) {
          if (!number) put(SIGNS.number, "number", true);
          number = true;
          put(DIGITS[c], c);
        } else if (/[a-z]/i.test(c)) {
          const big = c !== c.toLowerCase();
          if (big && !shouting) {
            capitals.lastIndex = word.indexOf(c, all.slice(0, i).join("").length);
            const run = /[a-z]/i.test(before) ? null : capitals.exec(word);
            if (run) { shouting = run[0].length; put([SIGNS.capital, SIGNS.capital], "capitals", true); }
            else put(SIGNS.capital, "capital", true);
          } else if (!big && number && c <= "j") put(SIGNS.letter, "letter", true);
          if (shouting) shouting--;
          number = false;
          put(CODES[c.toUpperCase()], c);
        } else {
          const mark = c === '"' ? (i === 0 || /[(\-]/.test(before) ? "“" : "”") : c;
          if (!MARKS[mark]) return;
          const inside = /[.,]/.test(c) && /\d/.test(next);   // the point in 2.5, or the comma in 1,000
          if (c === "." && inside && !number && !/[a-z]/i.test(before)) { put(SIGNS.number, "number", true); number = true; }
          if (!inside) number = false;
          put(MARKS[mark], c);
        }
      });
      return out;
    }).filter(word => word.length);
  }
  const missing = text => [...new Set([...plain(text)].filter(c => c.trim() && !/[a-z\d"]/i.test(c) && !MARKS[c]))];

  // Real braille characters, such as ⠓⠊, can be copied and pasted anywhere.
  const toChar = dots => String.fromCharCode(0x2800 + [...dots].reduce((sum, d) => sum + (1 << (d - 1)), 0));
  const toDots = char => [1, 2, 3, 4, 5, 6].filter(d => (char.charCodeAt(0) - 0x2800) & (1 << (d - 1))).join("");
  const toText = words => words.map(w => w.map(p => p.cells.map(toChar).join("")).join("")).join(" ");
  const isBraille = text => /^[\u2800-\u283f\s]+$/.test(text) && /[\u2801-\u283f]/.test(text);

  const markFor = Object.fromEntries(Object.entries(MARKS).map(([mark, cells]) => [cells.join(" "), mark]));
  const ownFor = Object.fromEntries(Object.entries(OWN).map(([word, dots]) => [dots, word.toLowerCase()]));

  // Reads a list of cells, with "" for a space. A cell that isn't known here comes out as �.
  function decode(list) {
    let out = "", number = false, capital = false, shouting = false, start = true;
    for (let i = 0; i < list.length; i++) {
      const dots = list[i], next = list[i + 1] || "", fresh = start;
      start = false;
      if (!dots) { out += " "; number = capital = shouting = false; start = true; continue; }
      if (dots === SIGNS.capital) {
        number = false;
        if (next === SIGNS.capital) { shouting = true; i++; }
        else if (next === "3" && shouting) { shouting = false; i++; }   // ends a run of capitals
        else capital = true;
        start = fresh;
        continue;
      }
      if (dots === SIGNS.letter) { number = false; continue; }
      if (dots === SIGNS.number) { number = true; continue; }
      if (number && numberFor[dots]) { out += numberFor[dots]; continue; }
      if (number && (dots === "256" || dots === "2") && numberFor[next]) { out += markFor[dots]; continue; }
      number = false;
      if (byDots[dots]) { out += capital || shouting ? byDots[dots] : byDots[dots].toLowerCase(); capital = false; continue; }
      shouting = capital = false;
      if (markFor[`${dots} ${next}`]) { out += markFor[`${dots} ${next}`]; i++; continue; }
      if (dots === "236") { out += fresh && next ? "“" : "?"; continue; }
      out += markFor[dots] || ownFor[dots] || "�";
    }
    return out;
  }
  const read = text => decode([...text.trim().replace(/[\s\u2800]+/g, " ")].map(c => c === " " ? "" : toDots(c)));

  return { CODES, LETTERS, NUMBERS, DIGITS, SIGNS, MARKS, OWN, BORROWED, SHORTCUTS, WORDS, LESSONS, byDots, numberFor, isNumber, steps, cells, pattern, note, borrows,
    encode, missing, toChar, toText, isBraille, decode, read };
})();
