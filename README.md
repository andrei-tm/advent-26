# Advent Puzzles 2026

A 24-door advent calendar of puzzles (maths, chess, football, logic, taking
turns), each in five levels from "warm-up" to "hard", served by
GitHub Pages at **https://andrei-tm.github.io/advent-26/**.

Plain HTML, CSS and JavaScript. Nothing to build or install.

## Adding puzzles

All the puzzles are in **`questions.yaml`**. The top of that file explains the
format, and days 1–3 are worked examples. In short:

```yaml
  - day: 4
    category: logic          # math, logic, chess or football
    title: A short title

    easy:
      question: |
        The question text. Maths goes between dollar signs: $2 + 2$.
      answers: ["4", "four"]   # any of these counts as right
      hint: An optional clue.

    medium:
      question: |
        White to move. What's the best move?
      fen: 6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1   # optional chess position
      answers: ["Rd8#", "Rd8"]

    hard:
      question: |
        Who is this?
      image: img/my-picture.jpg   # optional picture, put the file in img/
      answers: ["Someone"]
```

Answers ignore capital letters and extra spaces. List every spelling you want
to accept.

### Warm-up and very easy

Each day also has a `warm_up:` and a `very_easy:` puzzle for the youngest
players, on the same theme as the rest of the day. No typing: they tap big
picture buttons (`choices:`), tap the letters of a word in a grid
(`wordsearch:`), join the dots (`dots:`), or look at coloured squares on a
chess board (`squares:` and `mark:`). The top of `questions.yaml` shows how
each one works.

Spare puzzles, ready to swap in, are at the bottom of `questions.yaml`.

You can edit `questions.yaml` straight on github.com (open the file and click
the pencil). The site updates about a minute after you save. If something is
wrong in the file, the page shows a message saying which line.

## German and English

The site is in German by default, with a DE / EN switch at the top (or add
`?lang=en` to the address). In `questions.yaml`, each English text has a
German twin ending in `_de` (`question_de:`, `hint_de:`, `title_de:`,
`word_de:`, `answers_de:`, and `de:` on choices). Chess answers accept
German letters (K, D, T, L, S) as well as English ones (K, Q, R, B, N).

## Practice days

Days -3, -2 and -1 are practice doors that open on 28, 29 and 30 November,
shown above the December calendar.

## After changing app.js or style.css

Phones keep old copies of these two files for a few minutes. In `index.html`,
raise the `?v=` number on both lines (for example `?v=3` to `?v=4`) so
everyone gets the new version straight away. Changes to `questions.yaml`
don't need this.

## Testing a day early

Doors open at midnight (your own time) on their date. To see any day now, add
`?day=N&preview=1` to the address, for example:

https://andrei-tm.github.io/advent-26/?day=2&preview=1

`?preview=1` on its own opens every door on the calendar:
https://andrei-tm.github.io/advent-26/?preview=1

## Running it on your computer

The page loads `questions.yaml` with `fetch`, so double-clicking `index.html`
won't work. Run a tiny web server in this folder instead:

```sh
python3 -m http.server
```

Then open http://localhost:8000.

## Files

| File | What it is |
| --- | --- |
| `questions.yaml` | All the puzzles. This is the file you edit. |
| `index.html` | The page, plus the libraries loaded from CDNs |
| `app.js` | The calendar and answer-checking logic (commented) |
| `style.css` | Colours and layout |
| `img/` | Pictures for questions, and the chess pieces |
| `img/matrix/` | The colour-and-shape grid puzzles for days 8, 12, 16, 20 and 24 |
| `img/flags/`, `img/shirts/` | Flags and football shirts for the very easy puzzles |
| `tools/make_matrices.py` | Optional: redraws the grid puzzles (`python3 tools/make_matrices.py`) and prints each answer letter |
| `tools/make_pictures.py` | Optional: redraws the flags and shirts, or adds new ones |
| `tools/make_wordsearch.py` | Optional: makes a new word search, e.g. `python3 tools/make_wordsearch.py MAMA 4` |

Libraries: [js-yaml](https://github.com/nodeca/js-yaml),
[KaTeX](https://katex.org), [chessboard.js](https://chessboardjs.com) (with
jQuery) and [chess.js](https://github.com/jhlywa/chess.js), all loaded from CDNs.
The chess pieces in `img/pieces/` are Colin M.L. Burnett's set
(CC BY-SA 3.0, via [chessground](https://github.com/lichess-org/chessground)).
