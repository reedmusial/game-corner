/*
  The sections of the homepage, and the list of games on the site.

  SECTIONS are shown in this order. Each needs an id and a title; `note` is an optional line under the title.
  A section with nothing in it says "Coming soon."

  Every game's `section` is the id of the section it goes in. Inside a section, games keep the order of the list.

  To link to a game on another website, add an entry with its address. It opens in a new tab:

       {
         id: "some-game",               // lowercase letters, digits and hyphens
         section: "favorites",
         title: "Some Game",
         blurb: "One line about it.",   // shown on the card
         url: "https://example.com/",
         color: "#f23a2e",              // optional, card colour
         cover: "images/some-game.svg", // optional, card picture
         icon: "images/some-icon.svg"   // optional, small square picture beside the title
       }

  To add a game that has its own page on this site, make games/some-game/index.html and use `page`
  instead of `url`. It opens in the same tab:

       page: "games/some-game/index.html"

  To add a game that uses this site's play screen:

  1. Add an entry to the list below:

       {
         id: "my-game",
         section: "learning",
         title: "My Game",
         blurb: "One line about it.",
         help: "How to play.",          // optional, shown under the game
         color: "#f23a2e",
         cover: "games/my-game/cover.png"
       }

  2. Create games/my-game/game.js:

       GameCorner.register("my-game", (stage, game) => {
         // Build the game inside `stage` (an empty div that fills the play screen).
         // game.score(10)  shows the current score
         // game.over(10)   ends the round, saves the best score, offers "Play again"
         // game.best       best score so far, or null
         return () => {
           // Clean up: stop timers and remove any listeners added outside `stage`.
         };
       });
*/
window.SECTIONS = [
  { id: "learning", title: "Learning games" },
  { id: "favorites", title: "Games I love", note: "Made by other people." },
  { id: "tips", title: "Tips and tricks", note: "Handy things to know in everyday life." }
];

window.GAMES = [
  {
    id: "periodic-table",
    section: "learning",
    title: "Periodic Table",
    blurb: "Learn all 118 elements.",
    page: "games/periodic-table/index.html",
    color: "#10263f",
    cover: "images/periodic-table.svg",
    icon: "images/periodic-table-icon.svg"
  },
  {
    id: "area-codes",
    section: "learning",
    title: "Area Codes",
    blurb: "Learn all 372 US area codes.",
    page: "games/area-codes/index.html",
    color: "#0e4a3e",
    cover: "images/area-codes.svg",
    icon: "images/area-codes-icon.svg"
  },
  {
    id: "clue-corner",
    section: "learning",
    title: "Clue Corner",
    blurb: "One cryptic clue a day.",
    page: "games/clue-corner/index.html",
    color: "#2d2168",
    cover: "images/clue-corner.svg",
    icon: "images/clue-corner-icon.svg"
  },
  {
    id: "bone-atlas",
    section: "learning",
    title: "Bone Atlas",
    blurb: "Learn every bone on a 3D skeleton.",
    page: "games/bone-atlas/index.html",
    color: "#e2583e",
    cover: "images/bone-atlas.svg",
    icon: "images/bone-atlas-icon.svg"
  },
  {
    id: "heart-atlas",
    section: "learning",
    title: "Heart Atlas",
    blurb: "Learn the heart and its vessels in 3D.",
    page: "games/heart-atlas/index.html",
    color: "#ffb0bf",
    cover: "images/heart-atlas.svg",
    icon: "images/heart-atlas-icon.svg"
  },
  {
    id: "krillion",
    section: "favorites",
    title: "Krillion",
    blurb: "Rarer answers score more.",
    url: "https://krillion.io/",
    color: "#2f8ac2",
    cover: "images/krillion.svg",
    icon: "images/krillion-icon.svg"
  },
  {
    id: "wordle",
    section: "favorites",
    title: "Wordle",
    blurb: "Guess the word in six tries.",
    url: "https://www.nytimes.com/games/wordle/index.html",
    color: "#1c2029",
    cover: "images/wordle.svg",
    icon: "images/wordle-icon.svg"
  },
  {
    id: "the-mini",
    section: "favorites",
    title: "The Mini",
    blurb: "A tiny crossword for subscribers.",
    url: "https://www.nytimes.com/crosswords/game/mini",
    color: "#8dbcf0",
    cover: "images/the-mini.svg",
    icon: "images/the-mini-icon.svg"
  },
  {
    id: "connections",
    section: "favorites",
    title: "Connections",
    blurb: "Sort 16 words into four groups.",
    url: "https://www.nytimes.com/games/connections",
    color: "#fbfaf5",
    cover: "images/connections.svg",
    icon: "images/connections-icon.svg"
  },
  {
    id: "name-that-day",
    section: "tips",
    title: "Name That Day",
    blurb: "Find the weekday of any date.",
    page: "games/name-that-day/index.html",
    color: "#6b2548",
    cover: "images/name-that-day.svg",
    icon: "images/name-that-day-icon.svg"
  },
  {
    id: "morse-code",
    section: "tips",
    title: "Morse Code",
    blurb: "Read it, hear it and tap it.",
    page: "games/morse-code/index.html",
    color: "#f2b632",
    cover: "images/morse-code.svg",
    icon: "images/morse-code-icon.svg"
  },
  {
    id: "braille",
    section: "tips",
    title: "Braille",
    blurb: "Read it, feel it and write it.",
    page: "games/braille/index.html",
    color: "#17a398",
    cover: "images/braille.svg",
    icon: "images/braille-icon.svg"
  },
  {
    id: "mental-math",
    section: "tips",
    title: "Mental Math",
    blurb: "15 shortcuts for quick math.",
    page: "games/mental-math/index.html",
    color: "#2b50c8",
    cover: "images/mental-math.svg",
    icon: "images/mental-math-icon.svg"
  }
];
