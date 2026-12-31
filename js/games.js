/*
  The list of games on the site.

  To link to a game on another website, add an entry with its address. It opens in a new tab:

       {
         id: "some-game",               // lowercase letters, digits and hyphens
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
window.GAMES = [
  {
    id: "periodic-table",
    title: "Periodic Table",
    blurb: "Learn all 118 elements.",
    page: "games/periodic-table/index.html",
    color: "#10263f",
    cover: "images/periodic-table.svg",
    icon: "images/periodic-table-icon.svg"
  },
  {
    id: "area-codes",
    title: "Area Codes",
    blurb: "Learn all 372 US area codes.",
    page: "games/area-codes/index.html",
    color: "#0e4a3e",
    cover: "images/area-codes.svg",
    icon: "images/area-codes-icon.svg"
  },
  {
    id: "clue-corner",
    title: "Clue Corner",
    blurb: "One cryptic clue a day.",
    page: "games/clue-corner/index.html",
    color: "#2d2168",
    cover: "images/clue-corner.svg",
    icon: "images/clue-corner-icon.svg"
  },
  {
    id: "krillion",
    title: "Krillion",
    blurb: "Rarer answers score more.",
    url: "https://krillion.io/",
    color: "#2f8ac2",
    cover: "images/krillion.svg",
    icon: "images/krillion-icon.svg"
  }
];
