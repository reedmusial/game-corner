/*
  The clues. One comes out each day, in this order, starting on FIRST_DAY. After the last one the
  list starts again, so add new clues to the END before it runs out. Moving or removing old ones
  changes which clue belongs to which past day.

  To add a clue:

       {
         answer: "EARTH",
         type: "anagram",                                 // one of CLUE_TYPES below
         clue: "i{Broken} f{heart} for d{the world}",     // don't add the (5), it's worked out
         why: "Break up HEART ..."                        // shown once it's solved
       }

  The letters before the braces mark the parts of the clue:

       d{the world}         definition: means the same as the answer
       i{Broken}            indicator: says what to do with the fodder
       f{heart}             fodder: the letters to use
       f{Poor grade=D}      fodder that stands for something else, here the letter D

  Then open review.html to read every clue with its parts colored in, or run
  `node games/clue-corner/check.js`. Both say if the letters don't work.
*/
window.FIRST_DAY = "2026-12-31";

window.CLUES = [
  {
    answer: "EARTH", type: "anagram",
    clue: "i{Broken} f{heart} for d{the world}",
    why: "Break up the letters of HEART and they make EARTH, the world."
  },
  {
    answer: "TOAST", type: "double",
    clue: "d{Breakfast} d{speech}",
    why: "You eat toast at breakfast, and you give a toast at a wedding."
  },
  {
    answer: "COLA", type: "hidden",
    clue: "d{Soft drink} i{found in} f{chocolate}",
    why: "It was in there all along: cho-COLA-te."
  },
  {
    answer: "MONEY", type: "selection",
    clue: "d{Cash} for f{team to win the trophy}, i{finally}",
    why: "Take the final letter of each word: teaM tO wiN thE trophY."
  },
  {
    answer: "DEVIL", type: "reversal",
    clue: "d{One who’s evil} f{lived} i{backward}",
    why: "LIVED spelled backward is DEVIL."
  },
  {
    answer: "KITCHEN", type: "anagram",
    clue: "f{Thicken} i{by stirring} in d{the cook’s room}",
    why: "Stir up the letters of THICKEN and you get KITCHEN."
  },
  {
    answer: "PUMPKIN", type: "charade",
    clue: "f{Shoe=PUMP} and f{family=KIN} d{ride for Cinderella}",
    why: "A shoe can be a PUMP, and family are KIN. Together they make the PUMPKIN that took Cinderella to the ball."
  },
  {
    answer: "SHOE", type: "selection",
    clue: "i{Oddly} f{schooled} in d{footwear}",
    why: "Take the odd-numbered letters, the 1st, 3rd, 5th and 7th: ScHoOlEd."
  },
  {
    answer: "SUNDAE", type: "homophone",
    clue: "d{Ice cream treat} for f{a day off=SUNDAY}, i{they say}",
    why: "A day off is SUNDAY. Say it out loud and it could just as well be SUNDAE."
  },
  {
    answer: "TACO", type: "hidden",
    clue: "d{Mexican food} i{hidden by} f{pasta cooks}",
    why: "It sits across the gap between the words: pas-TA CO-oks."
  },
  {
    answer: "BANDANA", type: "container",
    clue: "f{Poor grade=D} i{in} f{banana} d{headscarf}",
    why: "A poor grade is a D. Put it in BANANA and you get BAN-D-ANA."
  },
  {
    answer: "OCEAN", type: "anagram",
    clue: "f{Canoe} i{wrecked} in d{deep water}",
    why: "Wreck the word CANOE and the pieces make OCEAN."
  },
  {
    answer: "MATCH", type: "double",
    clue: "d{Game} that d{can start a fire}",
    why: "A match can be a game of tennis, or the thing you strike to light a fire."
  },
  {
    answer: "SNOOPS", type: "reversal",
    clue: "d{Pries} f{spoons} i{back}",
    why: "SPOONS spelled backward is SNOOPS, which means pries into other people’s business."
  },
  {
    answer: "CLOSE", type: "deletion",
    clue: "i{Almost all of the} f{closet} is d{near}",
    why: "Almost all of CLOSET, without its last letter, is CLOSE."
  },
  {
    answer: "TEACHER", type: "anagram",
    clue: "i{Reformed} f{cheater}, d{one in charge of a class}",
    why: "Re-form the letters of CHEATER and you get TEACHER."
  },
  {
    answer: "OPERA", type: "hidden",
    clue: "f{Hip-hop era} i{includes} d{a very different kind of music}",
    why: "Look at the end of the phrase: hip-h-OP ERA."
  },
  {
    answer: "KEYBOARD", type: "charade",
    clue: "f{Essential=KEY} f{plank=BOARD}? d{Typists need it}",
    why: "Something essential is KEY, and a plank is a BOARD. KEY and BOARD make a KEYBOARD."
  },
  {
    answer: "SNAKE", type: "selection",
    clue: "i{At first}, f{some new apartment kids evicted} d{a reptile}",
    why: "Take the first letter of each word: Some New Apartment Kids Evicted."
  },
  {
    answer: "PIRATES", type: "anagram",
    clue: "i{Rowdy} f{parties} for d{robbers at sea}",
    why: "Let the letters of PARTIES get rowdy and they turn into PIRATES."
  },
  {
    answer: "DECAF", type: "reversal",
    clue: "d{Coffee that won’t keep you up} f{faced} i{the wrong way}",
    why: "Turn FACED the wrong way around and it reads DECAF."
  },
  {
    answer: "PITCHER", type: "double",
    clue: "d{Baseball player} who d{might be full of lemonade}",
    why: "One kind of pitcher throws a baseball. The other kind pours lemonade."
  },
  {
    answer: "THRONE", type: "hidden",
    clue: "f{With Ron, Eddie} i{hides} d{a royal seat}",
    why: "It runs right through the names: wi-TH RON, E-ddie."
  },
  {
    answer: "ELBOW", type: "anagram",
    clue: "d{Joint} i{broken} f{below}",
    why: "Break up the letters of BELOW and you get ELBOW, the joint in your arm."
  },
  {
    answer: "HABITAT", type: "container",
    clue: "d{Natural home}: i{put} f{a bit} i{in} f{hat}",
    why: "Put A BIT inside HAT and you get H-A BIT-AT."
  },
  {
    answer: "KNIGHT", type: "homophone",
    clue: "f{Dark time=NIGHT}, i{say}, for d{a warrior in armor}",
    why: "Dark time is NIGHT. Say it out loud and it could just as well be KNIGHT."
  },
  {
    answer: "READ", type: "deletion",
    clue: "d{Studied} f{bread}, i{removing first slice}",
    why: "Slice the first letter off BREAD and you’re left with READ."
  },
  {
    answer: "HERRING", type: "charade",
    clue: "f{That woman’s=HER} f{wedding band=RING} is d{a fish}",
    why: "That woman’s is HER, and a wedding band is a RING. HER and RING make a HERRING."
  },
  {
    answer: "PANDA", type: "hidden",
    clue: "f{Expand a bit} i{to reveal} d{a bear}",
    why: "It starts partway through the first word: ex-PAND A bit."
  },
  {
    answer: "DESIGNER", type: "anagram",
    clue: "d{Fashion creator} f{resigned} i{in a mess}",
    why: "Mess up the letters of RESIGNED and you get DESIGNER."
  }
];

/* One easy clue of each type, for learning. They're always available and don't affect the streak. */
window.PRACTICE = [
  {
    answer: "LEMONS", type: "anagram",
    clue: "i{Scrambled} f{melons} for d{sour fruits}",
    why: "Scramble the letters of MELONS and you get LEMONS."
  },
  {
    answer: "CANE", type: "hidden",
    clue: "d{Stick} i{found in} f{magic anecdote}",
    why: "It sits across the gap between the words: magi-C ANE-cdote."
  },
  {
    answer: "WOLF", type: "reversal",
    clue: "f{Flow} i{back} to find d{a predator}",
    why: "FLOW spelled backward is WOLF."
  },
  {
    answer: "SONG", type: "selection",
    clue: "i{Starts to} f{sing one new great} d{tune}",
    why: "Take the first letter of each word: Sing One New Great."
  },
  {
    answer: "RAIN", type: "deletion",
    clue: "f{Train} i{losing its head} in d{wet weather}",
    why: "The head of a word is its first letter. TRAIN without it is RAIN."
  },
  {
    answer: "PEAR", type: "homophone",
    clue: "d{Fruit} for f{a couple=PAIR}, i{we hear}",
    why: "A couple is a PAIR, which sounds just like PEAR."
  },
  {
    answer: "CARPET", type: "charade",
    clue: "d{Floor covering} for f{vehicle=CAR} and f{tame animal=PET}",
    why: "A vehicle is a CAR, and a tame animal is a PET. CAR and PET make a CARPET."
  },
  {
    answer: "SALAD", type: "container",
    clue: "f{Sad} i{about} f{Al} getting d{a healthy lunch}",
    why: "“About” can mean “around”. Wrap SAD around AL and you get S-AL-AD."
  },
  {
    answer: "BAT", type: "double",
    clue: "d{Flying mammal} d{used in baseball}",
    why: "One kind of bat flies at night. The other hits home runs."
  }
];

/*
  rule: how that type works. does: finishes "The indicator tells you to ..." when that hint is used.
  Charades and double definitions have no indicator.
*/
window.CLUE_TYPES = {
  anagram: { name: "Anagram", rule: "Mix up the letters.", does: "mix up some letters" },
  hidden: { name: "Hidden word", rule: "The answer is spelled out inside the clue.", does: "look for a word spelled out inside the fodder" },
  reversal: { name: "Reversal", rule: "Read the letters backward.", does: "read something backward" },
  selection: { name: "Selection", rule: "Pick out letters, such as the first of each word.", does: "pick out certain letters" },
  deletion: { name: "Deletion", rule: "Cut a letter off a word.", does: "cut a letter off a word" },
  homophone: { name: "Homophone", rule: "It sounds the same as another word.", does: "find a word that sounds the same as another" },
  charade: { name: "Charade", rule: "Join short words to make a longer one." },
  container: { name: "Container", rule: "Put one word inside another.", does: "put one thing inside another" },
  double: { name: "Double definition", rule: "Two meanings of one word, with no wordplay." }
};
