# Game Corner

A small website of browser games for learning things and taking a break. It's free, with nothing to install and no account.

**[Play it here](https://reedmusial.github.io/game-corner/)**

![The periodic table game, with row 2 highlighted and lithium selected](images/readme-periodic-table.png)

## Games

### Periodic Table

Learn all 118 elements, by row, by family, or all at once.

| Mode | How it works |
| --- | --- |
| Explore | Look around the table and read about each element. |
| Learn | Meet a few elements at a time. The ones you miss come back sooner. |
| Test | One try at each question, then see what you missed. |
| Sprint | Answer as many as you can in 60 seconds. |
| Fill | Start with an empty table and type every element you can remember. |

Learn, Test and Sprint can ask for names, symbols, places on the table or clues. You can pick from four answers or type your own. An element counts as known once you get it right twice in a row.

### Clue Corner

Solve one cryptic clue a day. A cryptic clue gives you the answer twice: once as a plain definition, and once as wordplay. Each hint or letter you take adds 1 to your score, and the aim is to finish at par or under. Wrong guesses are free.

If cryptic clues are new to you, the page explains how they work and has an easy practice clue for each kind.

### Krillion

A daily question game on its own website, [krillion.io](https://krillion.io/). Game Corner links to it.

## Make it yours

Settings has two themes, Cyber blue and Light pink. You can also change the colors, how round the corners are, the element colors and the sound.

## Ideas

Jot down anything you'd like added or fixed in the note pad on the home page. Ideas stay in your browser until you press **Send**, which opens a [GitHub issue](https://github.com/reedmusial/game-corner/issues) for you to post. You'll need a free GitHub account for that part.

## Your progress

Scores, progress and settings are saved in your own browser and aren't sent anywhere. Clearing your browser data erases them, so use **Save a backup** in Settings to keep a copy or move it to another device.

## Run it on your computer

Download the project and open `index.html` in a browser. It's plain HTML, CSS and JavaScript, so there's nothing to build.

## Add a game

Add an entry to the list in `js/games.js`. The notes at the top of that file cover the three kinds: a link to another website, a game with its own page, or a game that uses the site's play screen and best scores.

| To change | Edit |
| --- | --- |
| The list of games | `js/games.js` |
| Themes and default colors | `js/settings.js` |
| Fonts, buttons and panels | `css/base.css` |
| The home page | `index.html` and `css/style.css` |
| Element facts and clues | `games/periodic-table/elements.js` |
| The note pad | `js/ideas.js` |
| How the periodic table plays | `games/periodic-table/app.js` |
| The daily and practice clues | `games/clue-corner/clues.js` |
| How Clue Corner plays | `games/clue-corner/app.js` |

## Fonts

Barlow Semi Condensed, Montserrat and JetBrains Mono, all under the SIL Open Font License. The license files are in `fonts/`.
