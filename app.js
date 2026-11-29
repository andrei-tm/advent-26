/*
 * Advent Puzzles: all the site logic lives in this one file.
 *
 * How it works:
 *   1. Load questions.yaml and turn it into a JavaScript object (js-yaml).
 *   2. Look at the address bar:
 *        index.html                 → show the calendar of 24 doors
 *        index.html?day=5           → show the puzzles for day 5
 *        index.html?day=5&preview=1 → same, but ignore the date (for testing)
 *   3. Doors unlock at local midnight on their date in December.
 *   4. Solved questions are remembered in localStorage (on this device only).
 *
 * You shouldn't need to edit this file to add puzzles. Edit questions.yaml.
 */

// ---------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------

// The levels, in the order they appear on a day's page.
// warm_up and very_easy are for the youngest players (tap, no typing).
const LEVELS = ['warm_up', 'very_easy', 'easy', 'medium', 'hard'];

const LITTLE_LEVELS = ['warm_up', 'very_easy'];
// (The names shown for levels and categories are in STRINGS, further down.)

// How each category looks. Add a line here to invent a new category.
const CATEGORIES = {
  math:     { label: 'Maths',    icon: '➗' },
  logic:    { label: 'Logic',    icon: '🧩' },
  chess:    { label: 'Chess',    icon: '♞' },
  football: { label: 'Football', icon: '⚽' },
};

// Extra topics a single level can show with "topic:" (optional).
const TOPICS = {
  ...CATEGORIES,
  reading: { label: 'Reading', icon: '📖' },
  shapes:  { label: 'Shapes & colours', icon: '🔷' },
};

// The order the doors appear on the calendar (mixed up, like a real one).
const DOOR_ORDER = [
  7, 15, 2, 21, 11, 18,
  4, 24, 9, 13, 1, 20,
  16, 6, 23, 3, 12, 19,
  10, 22, 5, 17, 8, 14,
];

// Practice days before December: day -1 opens on 30 November,
// day -2 on 29 November and day -3 on 28 November.
const PRACTICE_DAYS = [-3, -2, -1];
const ALL_DAYS = [...PRACTICE_DAYS, ...Array.from({ length: 24 }, (_, i) => i + 1)];

// Where the chess piece pictures live (in this repo).
const PIECE_THEME = 'img/pieces/{piece}.svg';

// ---------------------------------------------------------------------
// Language: German (default) or English
// ---------------------------------------------------------------------
// ?lang=en in the address, or the DE/EN switch at the top, changes it.
// The choice is remembered on this device.

const LANG_KEY = 'advent-puzzles-lang';
const LANG = (() => {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (fromUrl === 'de' || fromUrl === 'en') {
    try { localStorage.setItem(LANG_KEY, fromUrl); } catch (e) { /* not saved */ }
    return fromUrl;
  }
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'de' || saved === 'en') return saved;
  } catch (e) { /* fall through */ }
  return 'de';
})();
const DE = LANG === 'de';

// Every bit of text the site itself shows, in both languages.
const STRINGS = {
  en: {
    siteTitle: 'Advent Puzzles', tagline: 'A new puzzle behind every door, 1–24 December',
    preview: 'Preview mode: every door is open, whatever the date.',
    footer: 'Your answers are saved on this device only.', loading: 'Loading puzzles…',
    countdown: (n) => `Door 1 opens in ${n} day${n === 1 ? '' : 's'}. Warm up with the practice days!`,
    today: 'Today', practice: 'Practice days', december: 'December', day: 'Day', allDoors: '← All doors',
    lockedLabel: (d, date) => `Day ${d}, locked until ${date}`, solvedLabel: (d, n) => `Day ${d}, ${n} solved`,
    noPuzzle: 'No puzzle yet', stillClosed: (d) => `Door ${d} is still closed`,
    opensOn: (date) => `It opens on ${date}. No peeking!`,
    noPuzzleDay: 'There is no puzzle for this day yet. Add one to questions.yaml.',
    pickLevel: 'Pick a level, or try them all!', cheer: '🎉 You solved every level today! Brilliant!',
    solved: '✓ Solved', right: 'Correct! Well done! 🎉', rightLittle: 'Yes! Well done! 🎉⭐',
    wrong: 'Not quite. Have another go!', hint: 'Need a hint?', answer: 'Your answer', check: 'Check',
    picture: 'Picture for this question', whiteToMove: '⚪ White to move', blackToMove: '⚫ Black to move',
    joinDots: (n) => `Join the dots from 1 to ${n}`, noDoor: 'There is no such door',
    noDoorHelp: 'Pick a day from 1 to 24 (or a practice day: -3, -2 or -1).',
    levels: { warm_up: 'Warm-up', very_easy: 'Very easy', easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    categories: { math: 'Maths', logic: 'Logic', chess: 'Chess', football: 'Football', reading: 'Reading', shapes: 'Shapes & colours' },
    locale: 'en-GB',
  },
  de: {
    siteTitle: 'Adventsrätsel', tagline: 'Hinter jedem Türchen ein neues Rätsel, 1.–24. Dezember',
    preview: 'Vorschau: Alle Türchen sind offen, egal welches Datum.',
    footer: 'Deine Antworten werden nur auf diesem Gerät gespeichert.', loading: 'Rätsel werden geladen…',
    countdown: (n) => `Türchen 1 geht in ${n} Tag${n === 1 ? '' : 'en'} auf. Wärm dich mit den Übungstagen auf!`,
    today: 'Heute', practice: 'Übungstage', december: 'Dezember', day: 'Tag', allDoors: '← Alle Türchen',
    lockedLabel: (d, date) => `Tag ${d}, zu bis ${date}`, solvedLabel: (d, n) => `Tag ${d}, ${n} gelöst`,
    noPuzzle: 'Noch kein Rätsel', stillClosed: (d) => `Türchen ${d} ist noch zu`,
    opensOn: (date) => `Es geht am ${date} auf. Nicht schummeln!`,
    noPuzzleDay: 'Für diesen Tag gibt es noch kein Rätsel. Füge eines in questions.yaml hinzu.',
    pickLevel: 'Wähle ein Level oder probier alle!', cheer: '🎉 Du hast heute alle Levels gelöst! Super!',
    solved: '✓ Gelöst', right: 'Richtig! Gut gemacht! 🎉', rightLittle: 'Ja! Super gemacht! 🎉⭐',
    wrong: 'Nicht ganz. Versuch es nochmal!', hint: 'Brauchst du einen Tipp?', answer: 'Deine Antwort', check: 'Prüfen',
    picture: 'Bild zu dieser Frage', whiteToMove: '⚪ Weiss am Zug', blackToMove: '⚫ Schwarz am Zug',
    joinDots: (n) => `Verbinde die Punkte von 1 bis ${n}`, noDoor: 'Dieses Türchen gibt es nicht',
    noDoorHelp: 'Wähle einen Tag von 1 bis 24 (oder einen Übungstag: -3, -2 oder -1).',
    levels: { warm_up: 'Aufwärmen', very_easy: 'Sehr leicht', easy: 'Leicht', medium: 'Mittel', hard: 'Schwer' },
    categories: { math: 'Mathe', logic: 'Logik', chess: 'Schach', football: 'Fussball', reading: 'Lesen', shapes: 'Formen & Farben' },
    locale: 'de-CH',
  },
};
const T = STRINGS[LANG];

// Pick the German version of a field from questions.yaml when there is
// one (question_de, hint_de, title_de, word_de), otherwise the English.
function tr(obj, field) {
  if (DE && obj[field + '_de'] !== undefined && obj[field + '_de'] !== null) return obj[field + '_de'];
  return obj[field];
}

// ---------------------------------------------------------------------
// Reading the address bar
// ---------------------------------------------------------------------

const params = new URLSearchParams(window.location.search);
const PREVIEW = params.get('preview') === '1';
const DAY_PARAM = params.get('day');

// Build a link to a day (or to the calendar if day is null),
// keeping preview mode switched on if it already is.
function linkTo(day) {
  const p = new URLSearchParams();
  if (day) p.set('day', day);
  if (PREVIEW) p.set('preview', '1');
  const query = p.toString();
  return query ? '?' + query : './';
}

// ---------------------------------------------------------------------
// Saving progress (localStorage)
// ---------------------------------------------------------------------
// We store one object like { "2026-d3-easy": true, ... }.
// localStorage can be missing or blocked (private windows), so every
// access is wrapped in try/catch and the site still works without it.

const STORAGE_KEY = 'advent-puzzles-solved';

function loadSolved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveSolved(solved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solved));
  } catch (e) {
    // Nothing we can do. Progress just won't be remembered.
  }
}

function solvedKey(year, day, level) {
  return `${year}-d${day}-${level}`;
}

function isSolved(year, day, level) {
  return loadSolved()[solvedKey(year, day, level)] === true;
}

function markSolved(year, day, level) {
  const solved = loadSolved();
  solved[solvedKey(year, day, level)] = true;
  saveSolved(solved);
}

// ---------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------

// Door N opens at midnight (the player's own time zone) on N December.
// Practice days count back from 1 December: day -1 is 30 November.
function unlockDate(year, day) {
  // months count from 0, so 11 = December; JavaScript turns
  // "0 December" into 30 November by itself.
  return new Date(year, 11, day > 0 ? day : day + 1);
}

function isUnlocked(year, day) {
  return PREVIEW || new Date() >= unlockDate(year, day);
}

function isToday(year, day) {
  const now = new Date();
  const d = unlockDate(year, day);
  return now.getFullYear() === d.getFullYear() && now.getMonth() === d.getMonth() && now.getDate() === d.getDate();
}

// ---------------------------------------------------------------------
// Checking answers
// ---------------------------------------------------------------------

// Make an answer easy to compare: lower case, single spaces, no
// spaces at the ends. "  Real   MADRID " becomes "real madrid".
// A decimal comma counts the same as a point: "0,75" = "0.75".
function normalise(text) {
  return String(text).toLowerCase().replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, ' ').trim();
}

// German chess letters: K König = K, D Dame = Q, T Turm = R, L Läufer = B,
// S Springer = N. A small d is a file (d4), so only a capital D means Dame;
// small s, t and l can't be files, so they work either way.
function germanChess(text) {
  const map = { D: 'Q', T: 'R', L: 'B', S: 'N', s: 'N', t: 'R', l: 'B' };
  return String(text).trim()
    .replace(/^[DTLSstl](?=[a-h1-8x])/, (c) => map[c])                      // Sf7 -> Nf7
    .replace(/([18])=?([DTLSstl])(?=[+#]?$)/, (m, row, c) => `${row}=${map[c]}`); // e8D -> e8=Q
}

function isCorrect(guess, acceptedAnswers, chess = false) {
  const guesses = [guess];
  if (chess) guesses.push(germanChess(guess));
  return guesses.some((one) => {
    const g = normalise(one);
    return g !== '' && acceptedAnswers.some((a) => normalise(a) === g);
  });
}

// ---------------------------------------------------------------------
// Small helpers for building the page
// ---------------------------------------------------------------------

// Create an element: el('p', 'my-class', 'some text')
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Turn $...$ and $$...$$ inside an element into nice maths (KaTeX).
function renderMath(node) {
  if (!window.renderMathInElement) return; // KaTeX failed to load. Show the raw text.
  window.renderMathInElement(node, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
    ],
    throwOnError: false, // a typo in the maths shows in red instead of breaking the page
  });
}

// Show a friendly error message in place of the page.
function showError(title, details) {
  const app = document.getElementById('app');
  app.replaceChildren();
  const box = el('div', 'error-box');
  box.append(el('h2', '', title));
  if (details) box.append(el('pre', '', details));
  app.append(box);
}

function formatDate(date) {
  return date.toLocaleDateString(T.locale, { weekday: 'long', day: 'numeric', month: 'long' });
}

// ---------------------------------------------------------------------
// The calendar page (24 doors)
// ---------------------------------------------------------------------

function renderCalendar(data) {
  const app = document.getElementById('app');
  app.replaceChildren();

  // Before 1 December, say how long there is to wait.
  const firstDoor = unlockDate(data.year, 1);
  if (!PREVIEW && new Date() < firstDoor) {
    const daysLeft = Math.ceil((firstDoor - new Date()) / 86400000);
    app.append(el('p', 'countdown',
      T.countdown(daysLeft)));
  }

  // Practice doors first, if there are any
  const practice = PRACTICE_DAYS.filter((d) => data.byDay[d]);
  if (practice.length) {
    app.append(el('h2', 'calendar-heading', T.practice));
    const row = el('div', 'calendar calendar--practice');
    for (const day of practice) row.append(renderDoor(data, day));
    app.append(row);
    app.append(el('h2', 'calendar-heading', T.december));
  }

  const grid = el('div', 'calendar');
  for (const day of DOOR_ORDER) grid.append(renderDoor(data, day));
  app.append(grid);
}

// One door on the calendar.
function renderDoor(data, day) {
  {
    const entry = data.byDay[day];
    const open = isUnlocked(data.year, day);

    // Open doors are links; locked doors are plain boxes.
    const door = el(open ? 'a' : 'div', 'door');
    if (open) door.href = linkTo(day);
    if (!open) door.classList.add('door--locked');
    if (isToday(data.year, day)) {
      door.classList.add('door--today');
      door.dataset.today = T.today;
    }
    if (open && !entry) door.classList.add('door--empty');
    if (entry && CATEGORIES[entry.category]) door.dataset.category = entry.category;

    door.append(el('span', 'door-number', day));

    if (!open) {
      door.append(el('span', 'door-status', '🔒'));
      door.setAttribute('aria-label', T.lockedLabel(day, formatDate(unlockDate(data.year, day))));
    } else if (!entry) {
      door.append(el('span', 'door-status', T.noPuzzle));
    } else {
      const cat = CATEGORIES[entry.category];
      if (cat) door.append(el('span', 'door-icon', cat.icon));

      // One star per level solved.
      const stars = el('span', 'door-stars');
      let solvedCount = 0;
      for (const level of LEVELS) {
        if (!entry[level]) continue;
        const done = isSolved(data.year, day, level);
        if (done) solvedCount++;
        stars.append(el('span', done ? 'star star--done' : 'star', done ? '★' : '☆'));
      }
      door.append(stars);
      door.setAttribute('aria-label', T.solvedLabel(day, solvedCount));
    }

    return door;
  }
}

// ---------------------------------------------------------------------
// A single day's page (the three questions)
// ---------------------------------------------------------------------

function renderDay(data, day) {
  const app = document.getElementById('app');
  app.replaceChildren();

  const entry = data.byDay[day];

  // Navigation: back to calendar, previous and next day.
  const nav = el('nav', 'day-nav');
  const back = el('a', 'button button--ghost', T.allDoors);
  back.href = linkTo(null);
  nav.append(back);
  const arrows = el('span', 'day-arrows');
  const at = ALL_DAYS.indexOf(day);
  const before = ALL_DAYS[at - 1];
  const after = ALL_DAYS[at + 1];
  if (before !== undefined) {
    const prev = el('a', 'button button--ghost', `‹ ${T.day} ${before}`);
    prev.href = linkTo(before);
    arrows.append(prev);
  }
  if (after !== undefined) {
    const next = el('a', 'button button--ghost', `${T.day} ${after} ›`);
    next.href = linkTo(after);
    arrows.append(next);
  }
  nav.append(arrows);
  app.append(nav);

  // Not open yet?
  if (!isUnlocked(data.year, day)) {
    const box = el('div', 'locked-box');
    box.append(el('p', 'locked-icon', '🔒'));
    box.append(el('h1', '', T.stillClosed(day)));
    box.append(el('p', '', T.opensOn(formatDate(unlockDate(data.year, day)))));
    app.append(box);
    return;
  }

  // Open, but nobody has written the puzzle yet.
  if (!entry) {
    const box = el('div', 'locked-box');
    box.append(el('h1', '', `${T.day} ${day}`));
    box.append(el('p', '', T.noPuzzleDay));
    app.append(box);
    return;
  }

  // Heading
  const cat = CATEGORIES[entry.category]
    ? { icon: CATEGORIES[entry.category].icon, label: T.categories[entry.category] }
    : { label: entry.category || '?', icon: '🎁' };
  const title = tr(entry, 'title');
  const header = el('header', 'day-header');
  header.dataset.category = entry.category;
  header.append(el('p', 'day-badge', `${cat.icon} ${cat.label}`));
  header.append(el('h1', 'day-title', `${T.day} ${day}${title ? ': ' + title : ''}`));
  header.append(el('p', 'day-intro', T.pickLevel));
  app.append(header);

  // One card per level
  const levels = el('div', 'levels');
  for (const level of LEVELS) {
    if (entry[level]) levels.append(renderLevel(data, day, level, entry[level]));
  }
  app.append(levels);

  // A cheer when every level of the day is solved
  const cheer = el('p', 'day-cheer', T.cheer);
  cheer.hidden = !allSolved(data, day);
  app.append(cheer);
}

function allSolved(data, day) {
  const entry = data.byDay[day];
  return LEVELS.filter((l) => entry[l]).every((l) => isSolved(data.year, day, l));
}

// Build the card for one level (very_easy, easy, medium or hard) of a day.
function renderLevel(data, day, level, q) {
  const card = el('section', `level level--${level}`);
  const alreadySolved = isSolved(data.year, day, level);
  if (alreadySolved) card.classList.add('level--solved');

  const title = el('h2', 'level-title');
  const name = el('span', 'level-name', T.levels[level] || level);
  const topic = q.topic && TOPICS[q.topic];
  if (topic) name.append(el('span', 'level-topic', `${topic.icon} ${T.categories[q.topic] || q.topic}`));
  title.append(name);
  title.append(el('span', 'level-tick', T.solved));
  card.append(title);

  // Spot mistakes in questions.yaml and explain them on the page.
  const problems = [];
  if (!q.question) problems.push('it has no "question:"');
  if (!q.wordsearch && (!Array.isArray(q.answers) || q.answers.length === 0)) {
    problems.push('it has no "answers:" list');
  }
  if (q.choices && Array.isArray(q.answers) &&
      !q.choices.some((c) => isCorrect(choiceText(c), q.answers))) {
    problems.push('none of its "choices:" is in its "answers:" list');
  }
  if (problems.length) {
    card.append(el('p', 'yaml-problem',
      `Day ${day} ${level} needs fixing in questions.yaml: ${problems.join(' and ')}.`));
    return card;
  }

  // Accepted answers: the English list plus any German ones (answers_de).
  const answers = [...(q.answers || []), ...(q.answers_de || [])];
  const isChess = Boolean(q.fen);

  // The question text (maths is rendered by KaTeX)
  const question = el('div', 'question', String(tr(q, 'question')).trim());
  card.append(question);
  renderMath(question);

  // Optional big word to read (for reading puzzles)
  if (q.word && !q.wordsearch) {
    const box = el('div', 'read-word');
    box.append(el('p', 'wordsearch-word', String(tr(q, 'word'))));
    card.append(box);
  }

  // Optional chess board. The little ones don't need "White to move".
  // squares: [e1, e8] colours those squares; mark: d4 puts a star on one.
  if (q.fen || q.squares || q.mark) {
    const fen = q.fen ? String(q.fen).trim() : '8/8/8/8/8/8/8/8 w - - 0 1';
    card.append(renderBoard(fen, !LITTLE_LEVELS.includes(level) && !q.squares, q.squares, q.mark));
  }

  // Optional picture
  if (q.image) {
    const img = el('img', 'question-image');
    img.src = q.image;
    img.alt = T.picture;
    img.loading = 'lazy';
    card.append(img);
  }

  const feedback = el('p', 'feedback');
  feedback.setAttribute('aria-live', 'polite');

  // Call these when the player gets it right or wrong.
  function win() {
    markSolved(data.year, day, level);
    card.classList.add('level--solved');
    feedback.textContent = LITTLE_LEVELS.includes(level) ? T.rightLittle : T.right;
    feedback.className = 'feedback feedback--right';
    document.querySelector('.day-cheer').hidden = !allSolved(data, day);
  }
  function lose() {
    feedback.textContent = T.wrong;
    feedback.className = 'feedback feedback--wrong';
    // Restart the little shake animation
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  // How the player answers: find a word, tap a picture, or type.
  if (q.wordsearch) {
    card.append(renderWordsearch(q.wordsearch, alreadySolved, win, lose));
  } else {
    let choices = null;
    if (q.choices) choices = renderChoices(q.choices, answers, win, lose);

    if (q.dots) {
      // Join the dots first; the picture buttons appear when the drawing is done.
      if (choices && !alreadySolved) choices.hidden = true;
      card.append(renderDots(q.dots, q.close !== false, alreadySolved, () => {
        if (choices) {
          choices.hidden = false;
          choices.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }));
    }

    if (choices) card.append(choices);
    else card.append(renderAnswerForm(day, level, answers, isChess, win, lose));
  }

  card.append(feedback);

  // Optional hint, hidden until the player asks for it
  if (q.hint) {
    const details = el('details', 'hint');
    details.append(el('summary', '', T.hint));
    const hintText = el('div', 'hint-text', String(tr(q, 'hint')).trim());
    details.append(hintText);
    renderMath(hintText);
    card.append(details);
  }

  return card;
}

// The usual "type your answer" box.
function renderAnswerForm(day, level, answers, isChess, win, lose) {
  const form = el('form', 'answer-form');
  const inputId = `answer-${day}-${level}`;
  const label = el('label', 'visually-hidden', T.answer);
  label.htmlFor = inputId;
  const input = el('input', 'answer-input');
  input.id = inputId;
  input.type = 'text';
  input.autocomplete = 'off';
  input.autocapitalize = 'off';
  input.spellcheck = false;
  input.placeholder = T.answer;
  const button = el('button', 'button', T.check);
  button.type = 'submit';
  form.append(label, input, button);

  form.addEventListener('submit', (event) => {
    event.preventDefault(); // stop the page from reloading
    if (input.value.trim() === '') {
      input.focus();
      return;
    }
    if (isCorrect(input.value, answers, isChess)) win(); else lose();
  });
  return form;
}

// ---------------------------------------------------------------------
// Picture buttons ("choices:")
// ---------------------------------------------------------------------
// A choice is either plain text ("Messi") or a little map:
//   { text: Elephant, de: Elefant, picture: "🐘", hide_text: true }
// de: is the German label (the answer check still uses text).
// picture can be an emoji or a file such as img/flags/spain.svg.
// hide_text: true shows only the picture (for reading puzzles, where
// showing the word would give the answer away).

function choiceText(choice) {
  return typeof choice === 'object' && choice !== null ? String(choice.text) : String(choice);
}

function renderChoices(choices, answers, win, lose) {
  const box = el('div', 'choices');
  for (const choice of choices) {
    const text = choiceText(choice);
    const picture = typeof choice === 'object' && choice !== null ? choice.picture : null;
    const hideText = typeof choice === 'object' && choice !== null && choice.hide_text;

    const label = (DE && typeof choice === 'object' && choice !== null && choice.de) ? String(choice.de) : text;
    const button = el('button', 'choice');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    if (picture) {
      if (/\.(svg|png|jpe?g|gif|webp)$/i.test(String(picture))) {
        const img = el('img', 'choice-image');
        img.src = picture;
        img.alt = '';
        button.append(img);
      } else {
        button.append(el('span', 'choice-emoji', String(picture)));
      }
    }
    if (!hideText || !picture) button.append(el('span', 'choice-text', label));

    button.addEventListener('click', () => {
      if (isCorrect(text, answers)) {
        box.querySelectorAll('.choice').forEach((b) => { b.disabled = true; });
        button.classList.add('choice--right');
        win();
      } else {
        button.classList.add('choice--wrong');
        button.disabled = true;
        lose();
      }
    });
    box.append(button);
  }
  return box;
}

// ---------------------------------------------------------------------
// Word search ("wordsearch:")
// ---------------------------------------------------------------------
// wordsearch: { word: MAMA, grid: [MAMA, TRIE, ...] }
// The word must appear exactly once, left-to-right in a row or
// top-to-bottom in a column. The player taps its letters.

function findWord(grid, word) {
  const found = [];
  const rows = grid.length;
  const cols = grid[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const cells = [];
        for (let i = 0; i < word.length; i++) {
          const rr = r + dr * i;
          const cc = c + dc * i;
          if (rr >= rows || cc >= cols || grid[rr][cc] !== word[i]) break;
          cells.push(`${rr},${cc}`);
        }
        if (cells.length === word.length) found.push(cells);
      }
    }
  }
  return found;
}

function renderWordsearch(ws, alreadySolved, win, lose) {
  const wrap = el('div', 'wordsearch');
  const word = String(ws.word || '').toUpperCase().replace(/\s+/g, '');
  const grid = (ws.grid || []).map((row) => String(row).toUpperCase().replace(/\s+/g, ''));
  const matches = grid.length ? findWord(grid, word) : [];
  if (matches.length !== 1) {
    wrap.append(el('p', 'yaml-problem',
      `This word search needs fixing: "${word}" appears ${matches.length} times (it must appear exactly once, across or down).`));
    return wrap;
  }
  const answer = new Set(matches[0]);

  wrap.append(el('p', 'wordsearch-word', word));

  const table = el('div', 'wordsearch-grid');
  table.style.gridTemplateColumns = `repeat(${grid[0].length}, 1fr)`;
  const picked = new Set();
  let done = alreadySolved;

  grid.forEach((row, r) => {
    [...row].forEach((letter, c) => {
      const id = `${r},${c}`;
      const cell = el('button', 'ws-cell', letter);
      cell.type = 'button';
      if (done && answer.has(id)) cell.classList.add('ws-cell--found');
      cell.addEventListener('click', () => {
        if (done) return;
        if (picked.has(id)) {
          picked.delete(id);
          cell.classList.remove('ws-cell--picked');
          return;
        }
        picked.add(id);
        cell.classList.add('ws-cell--picked');
        if (picked.size < word.length) return;

        if ([...picked].every((p) => answer.has(p))) {
          done = true;
          table.querySelectorAll('.ws-cell--picked').forEach((b) => b.classList.add('ws-cell--found'));
          win();
        } else {
          lose();
          setTimeout(() => {
            picked.clear();
            table.querySelectorAll('.ws-cell--picked').forEach((b) => b.classList.remove('ws-cell--picked'));
          }, 700);
        }
      });
      table.append(cell);
    });
  });
  wrap.append(table);
  return wrap;
}

// ---------------------------------------------------------------------
// Join the dots ("dots:")
// ---------------------------------------------------------------------
// dots: a list of [x, y] points, each from 0 to 100, in order 1, 2, 3, …
// close: false stops the last dot joining back to dot 1.
// Tap the dots in order; when the picture is finished, onDone() runs.

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function renderDots(points, close, alreadySolved, onDone) {
  const wrap = el('div', 'dots-wrap');
  const pts = points.map(([x, y]) => [Number(x), Number(y)]);
  const svg = svgEl('svg', { viewBox: '-6 -6 112 112', class: 'dots', role: 'img',
    'aria-label': T.joinDots(pts.length) });
  const shape = svgEl('polygon', { class: 'dots-shape', points: '' });
  const line = svgEl('polyline', { class: 'dots-line', points: '' });
  svg.append(shape, line);

  let next = 0; // index of the dot to tap next
  const dotNodes = [];

  function drawTo(n) {
    const drawn = pts.slice(0, n);
    line.setAttribute('points', drawn.map((p) => p.join(',')).join(' '));
    dotNodes.forEach((d, i) => {
      d.classList.toggle('dot--done', i < n);
      d.classList.toggle('dot--next', i === n);
    });
  }

  function finish() {
    const all = close ? [...pts, pts[0]] : pts;
    line.setAttribute('points', all.map((p) => p.join(',')).join(' '));
    if (close) shape.setAttribute('points', pts.map((p) => p.join(',')).join(' '));
    dotNodes.forEach((d) => { d.classList.add('dot--done'); d.classList.remove('dot--next'); });
    wrap.classList.add('dots-wrap--done');
    onDone();
  }

  pts.forEach(([x, y], i) => {
    const g = svgEl('g', { class: 'dot' });
    g.append(svgEl('circle', { cx: x, cy: y, r: 6, class: 'dot-hit' })); // big, invisible tap area
    g.append(svgEl('circle', { cx: x, cy: y, r: 1.8, class: 'dot-point' }));
    // Put the number on the outside of the picture, away from the middle.
    const dx = x - 50;
    const dy = y - 50;
    const len = Math.hypot(dx, dy) || 1;
    const label = svgEl('text', { x: x + (dx / len) * 5, y: y + (dy / len) * 5 + 1.6, class: 'dot-label' });
    label.textContent = i + 1;
    g.append(label);
    g.addEventListener('click', () => {
      if (i !== next) {
        if (i > next) {
          g.classList.remove('dot--oops');
          void g.getBBox();
          g.classList.add('dot--oops');
        }
        return;
      }
      next++;
      if (next === pts.length) finish(); else drawTo(next);
    });
    dotNodes.push(g);
    svg.append(g);
  });

  wrap.append(svg);
  if (alreadySolved) finish(); else drawTo(0);
  return wrap;
}

// ---------------------------------------------------------------------
// Chess boards
// ---------------------------------------------------------------------

// Every board on the page, so we can resize them when the window changes.
const boards = [];

function renderBoard(fen, showTurn = true, squares = null, mark = null) {
  const wrap = el('div', 'board-wrap');

  if (!window.Chess || !window.Chessboard) {
    wrap.append(el('p', 'yaml-problem', 'The chess libraries did not load. Check your internet connection.'));
    return wrap;
  }

  // chess.js checks the FEN is a legal position description.
  const check = new Chess().validate_fen(fen);
  if (!check.valid) {
    wrap.append(el('p', 'yaml-problem', `This chess position (fen) has a mistake: ${check.error}\n${fen}`));
    return wrap;
  }

  const game = new Chess(fen);
  const whiteToMove = game.turn() === 'w';

  const boardDiv = el('div', 'board');
  wrap.append(boardDiv);
  if (showTurn) wrap.append(el('p', 'to-move', whiteToMove ? T.whiteToMove : T.blackToMove));

  // chessboard.js needs the element to be on the page before drawing,
  // so we draw it right after this function returns.
  // Colour some squares (chessboard.js redraws squares on resize, so this
  // runs again every time).
  function paint() {
    for (const sq of squares || []) {
      const node = boardDiv.querySelector('.square-' + String(sq).toLowerCase().trim());
      if (node) node.classList.add('sq-lit');
    }
    if (mark) {
      const node = boardDiv.querySelector('.square-' + String(mark).toLowerCase().trim());
      if (node) node.classList.add('sq-mark');
    }
  }

  requestAnimationFrame(() => {
    const board = Chessboard(boardDiv, {
      position: fen,
      orientation: whiteToMove ? 'white' : 'black', // show it from the mover's side
      pieceTheme: PIECE_THEME,
      showNotation: true,
    });
    boards.push({ board, paint });
    paint();
  });

  return wrap;
}

window.addEventListener('resize', () => boards.forEach((b) => { b.board.resize(); b.paint(); }));

// ---------------------------------------------------------------------
// Loading questions.yaml and starting up
// ---------------------------------------------------------------------

async function loadQuestions() {
  // "no-cache" makes sure edits to questions.yaml show up straight away.
  const response = await fetch('questions.yaml', { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Could not load questions.yaml (${response.status})`);
  const text = await response.text();

  let raw;
  try {
    raw = jsyaml.load(text);
  } catch (e) {
    // js-yaml's message says which line the problem is on.
    const err = new Error('There is a typo in questions.yaml');
    err.details = e.message;
    throw err;
  }

  const data = {
    year: Number(raw && raw.year) || new Date().getFullYear(),
    byDay: {}, // day number → that day's entry
  };
  for (const entry of (raw && raw.days) || []) {
    const day = Number(entry && entry.day);
    if (ALL_DAYS.includes(day)) data.byDay[day] = entry;
  }
  return data;
}

// Fill in the header and footer text, and the DE / EN switch.
function setUpPage() {
  document.documentElement.lang = LANG;
  document.title = `${T.siteTitle} 2026`;
  document.querySelector('.site-title-text').textContent = T.siteTitle + ' ';
  document.querySelector('.site-tagline').textContent = T.tagline;
  document.getElementById('preview-banner').textContent = T.preview;
  document.querySelector('.site-footer').textContent = T.footer;
  const loading = document.querySelector('.loading');
  if (loading) loading.textContent = T.loading;

  const switcher = document.getElementById('lang-switch');
  for (const code of ['de', 'en']) {
    const b = el('button', 'lang-button' + (code === LANG ? ' lang-button--on' : ''), code.toUpperCase());
    b.type = 'button';
    b.setAttribute('aria-pressed', code === LANG);
    b.setAttribute('aria-label', code === 'de' ? 'Deutsch' : 'English');
    b.addEventListener('click', () => {
      try { localStorage.setItem(LANG_KEY, code); } catch (e) { /* not saved */ }
      const p = new URLSearchParams(window.location.search);
      p.set('lang', code);
      window.location.search = p.toString();
    });
    switcher.append(b);
  }
}

async function start() {
  setUpPage();
  if (PREVIEW) document.getElementById('preview-banner').hidden = false;

  let data;
  try {
    data = await loadQuestions();
  } catch (e) {
    showError(e.message, e.details ||
      (window.location.protocol === 'file:'
        ? 'Open the site through a web server (see README.md), not by double-clicking index.html.'
        : String(e)));
    return;
  }

  if (DAY_PARAM === null) {
    renderCalendar(data);
    return;
  }

  const day = Number(DAY_PARAM);
  if (!ALL_DAYS.includes(day)) {
    showError(T.noDoor, T.noDoorHelp);
    return;
  }
  document.title = `${T.day} ${day} · ${T.siteTitle} ${data.year}`;
  renderDay(data, day);
}

start();
