/*
  International Morse code, and what's used to teach it.

  PHRASES have the same rhythm as their letter: a syllable in capitals is a dash, and a small one is a dot.
  In a written message, letters are separated by a space and words by " / ".
*/
window.Morse = (() => {
  const CODES = {
    A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
    N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
    1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", 0: "-----",
    ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "'": ".----.", "/": "-..-.", "(": "-.--.", ")": "-.--.-", ":": "---...",
    "=": "-...-", "+": ".-.-.", "-": "-....-", '"': ".-..-.", "@": ".--.-.", "&": ".-..."
  };
  const PHRASES = {
    A: "a WAY", B: "BEAU-ti-ful-ly", C: "CHA-cha CHA-cha", D: "DOG did it", E: "eh", F: "for a FAIR-y", G: "GOOD GRA-vy", H: "hip-pi-ty hop",
    I: "it is", J: "ju-LY JUNE MAY", K: "KAN-ga-ROO", L: "li-NO-le-um", M: "MORE MILK", N: "NA-vy", O: "OH MY GOSH", P: "a PINK PIG-let",
    Q: "GOD SAVE the QUEEN", R: "ro-TA-tion", S: "sil-ly sis", T: "TALL", U: "u-ni-FORM", V: "vis-it the VET", W: "we WON ONE",
    X: "X marks the SPOT", Y: "YEL-low YO-YO", Z: "ZIG ZAG zip-per"
  };

  const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], NUMBERS = [..."1234567890"];

  // Short words, so a whole one can be held in your head.
  const WORDS = ("SOS HI YES NO GO UP ME WE IT IN ON AT HEY CAT DOG SUN SKY SEA HAT MAP TEN RED TEA ICE OWL BEE FOX JAM KEY EGG " +
    "STAR MOON SHIP HOME LOVE HELP FISH BIRD TREE RAIN SNOW WIND FIRE GOLD BLUE PINK KISS JUMP QUIZ ZOOM CAKE WAVE LAMP MAIL " +
    "HELLO HEART MUSIC OCEAN PIZZA RADIO SMILE TIGER").split(" ");

  const LESSONS = [
    { id: "short", name: "E T I M A N", title: "The short ones", chars: [..."ETIMAN"],
      text: "Morse code is made of dots and dashes. A dot is a quick tap, and a dash is held three times as long. These six letters use only one or two. A and N mirror each other." },
    { id: "sos", name: "S O H U D", title: "SOS and friends", chars: [..."SOHUD"],
      text: "S is three dots and O is three dashes, so SOS is three short, three long, three short. H is one dot more than S. U and D mirror each other." },
    { id: "three", name: "R K W G", title: "The rest of the threes", chars: [..."RKWG"],
      text: "R and K are opposites: swap the dots and dashes and one becomes the other. W and G mirror each other." },
    { id: "four", name: "B V F L J", title: "Four at a time", chars: [..."BVFLJ"],
      text: "B and V mirror each other, and so do F and L. V is the start of Beethoven’s Fifth Symphony: da da da DUM." },
    { id: "tricky", name: "C P X Y Q Z", title: "The tricky ones", chars: [..."CPXYQZ"],
      text: "P and X are opposites. Y and Q mirror each other. Say the phrases out loud for these, because the rhythm sticks better than the dots." },
    { id: "numbers", name: "Numbers", title: "Numbers follow a pattern", chars: NUMBERS,
      text: "Every number is five long. From 1 to 5, count the dots at the start and fill up with dashes. From 6 on, count the dashes at the start: 6 has one, 7 has two, and 0 is all dashes." },
    { id: "words", name: "Words", title: "Whole words", words: ["SOS", "HI", "NO", "YES", "HELP", "LOVE", "HOME", "HELLO"],
      text: "Leave a gap between letters, about as long as a dash. Take words one letter at a time. Soon you’ll hear common ones as a single sound." }
  ];

  const byCode = Object.fromEntries(Object.entries(CODES).map(([c, code]) => [code, c]));
  const plain = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—−]/g, "-").toUpperCase();

  // "Hi you" becomes ".... .. / -.-- --- ..-". Anything Morse has no code for is left out.
  const encode = text => plain(text).trim().split(/\s+/).map(w => [...w].map(c => CODES[c]).filter(Boolean).join(" ")).filter(Boolean).join(" / ");
  const missing = text => [...new Set([...plain(text)].filter(c => c.trim() && !CODES[c]))];

  const tidyCode = text => text.replace(/[·•*]/g, ".").replace(/[–—−_]/g, "-").replace(/[|\n]/g, "/");
  const isCode = text => /[.\-]/.test(tidyCode(text)) && /^[.\-\/\s]+$/.test(tidyCode(text));
  const decode = code => tidyCode(code).split("/").map(w => w.trim().split(/\s+/).filter(Boolean).map(c => byCode[c] || "�").join("")).filter(Boolean).join(" ");

  return { CODES, PHRASES, LETTERS, NUMBERS, WORDS, LESSONS, byCode, encode, decode, missing, isCode, plain };
})();
