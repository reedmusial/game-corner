/*
  The list of games on the site. It starts empty.

  To add a game:

  1. Add an entry to the list below:

       {
         id: "my-game",                 // lowercase letters, digits and hyphens
         title: "My Game",
         blurb: "One line about it.",   // shown on the card
         help: "How to play.",          // optional, shown under the game
         color: "#f23a2e",              // optional, card colour
         cover: "games/my-game/cover.png" // optional, card picture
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
window.GAMES = [];
