# The story layer of Pinch

`index.html` is the game. Its engine is one minified bundle with no source, so everything newer lives here and is added by a script:

    python3 src/build.py

It patches small, exact places in the bundle, puts these files into the page, and writes `index.html`, `game-<hash>.html` and `sw.js`. It can be run again and again. It stops if a place it patches is not found.

| File | What it holds |
| --- | --- |
| `models.js` | The shapes: the teacher, the grandma, the man, the children, the school props |
| `school.js` | How people move, the grandma as an enemy, the ground and the props of the school |
| `story.js` | The scenes: giant shrimp, the man, the lesson, the trick, the chase, the gate, the last fight |
| `map.js` | The map, free play, and what is saved (`localStorage`: `pinch-more`) |
| `more.css`, `more.html`, `pics/` | The speech bubble, the map screen and its pictures |

To test without a screen, open `index.html?test`: nothing moves by itself, and `G.step(1/30)` and `G.draw()` move and draw the game.
