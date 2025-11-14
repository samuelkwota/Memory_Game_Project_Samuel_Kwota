const boardEl = document.getElementById('board');
const newGameBtn = document.getElementById('newGameBtn');
const sizeSelect = document.getElementById('size');
const movesEl = document.getElementById('moves');
const timeEl = document.getElementById('time');
const bestEl = document.getElementById('best');

let state = {
  pairs: parseInt(sizeSelect.value, 10),
  deck: [],
  flipped: [],
  matchedIds: new Set(),
  moves: 0,
  timer: null,
  seconds: 0,
};

/* ---------- Emoji Pool ---------- */
const SYMBOL_POOL = [
  '🐶','🐱','🦊','🐼','🐵','🐸','🦁','🐮','🐷','🐯',
  '🐨','🐹','🐰','🦄','🐙','🦋','🐝','🦖','🐢','🦅',
  '🍎','🍊','🍓','🍇','🍉','🍒'
];

/* ---------- Recursive Pair Builder ---------- */
function buildPairsRecursive(symbols, idx = 0, acc = []) {
  if (idx >= symbols.length) return acc;
  acc.push(symbols[idx], symbols[idx]);
  return buildPairsRecursive(symbols, idx + 1, acc);
}

/* ---------- Recursive Shuffle ---------- */
function shuffleRecursive(array, n = array.length) {
  if (n <= 1) return array;
  const rand = Math.floor(Math.random() * n);
  [array[n - 1], array[rand]] = [array[rand], array[n - 1]];
  return shuffleRecursive(array, n - 1);
}

/* ---------- Deck Creation + Validation ---------- */
function createDeck(pairsCount) {
  try {
    if (!Number.isInteger(pairsCount) || pairsCount <= 0)
      throw new Error('Pairs must be a positive integer.');
    if (pairsCount > SYMBOL_POOL.length)
      throw new Error(`Only ${SYMBOL_POOL.length} symbols available.`);
  } catch (err) {
    alert(err.message);
    throw err;
  }

  const chosen = (typeof _ !== 'undefined' && _.sampleSize)
    ? _.sampleSize(SYMBOL_POOL, pairsCount)
    : SYMBOL_POOL.slice(0, pairsCount);

  const pairs = buildPairsRecursive(chosen);
  const deck = pairs.map((symbol, i) => ({
    id: `${i}-${symbol}`,
    symbol,
    revealed: false,
    matched: false
  }));

  shuffleRecursive(deck);
  return deck;
}

/* ---------- Render the board ---------- */
function renderBoard(deck, pairs) {
  boardEl.innerHTML = '';
  boardEl.setAttribute('data-pairs', pairs);

  deck.forEach(card => {
    const cardEl = document.createElement('div');
    cardEl.className = 'card';
    cardEl.dataset.id = card.id;
    cardEl.innerHTML = `
      <div class="card-inner">
        <div class="card-face face-back small">?</div>
        <div class="card-face face-front">${card.symbol}</div>
      </div>
    `;
    cardEl.addEventListener('click', () => handleCardClick(card.id));
    boardEl.appendChild(cardEl);
  });
}

/* ---------- Timer / Moves ---------- */
function startTimer() {
  stopTimer();
  state.seconds = 0;
  timeEl.textContent = `Time: 0s`;
  state.timer = setInterval(() => {
    state.seconds++;
    timeEl.textContent = `Time: ${state.seconds}s`;
  }, 1000);
}
function stopTimer() {
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
}
function updateMoves() {
  movesEl.textContent = `Moves: ${state.moves}`;
}

/* ---------- LocalStorage for Best Score ---------- */
function saveBest() {
  const key = `memory_best_${state.pairs}`;
  const prev = localStorage.getItem(key);
  if (!prev || state.seconds < Number(prev)) {
    localStorage.setItem(key, String(state.seconds));
    bestEl.textContent = `Best: ${state.seconds}s`;
  } else {
    bestEl.textContent = `Best: ${prev}s`;
  }
}
function loadBest() {
  const key = `memory_best_${state.pairs}`;
  const prev = localStorage.getItem(key);
  bestEl.textContent = prev ? `Best: ${prev}s` : 'Best: —';
}

/* ---------- Click Logic ---------- */
function handleCardClick(id) {
  const card = state.deck.find(c => c.id === id);
  if (!card || card.matched || state.flipped.includes(id)) return;

  if (state.moves === 0 && state.flipped.length === 0 && state.matchedIds.size === 0)
    startTimer();

  state.flipped.push(id);
  flipCard(id);

  if (state.flipped.length === 2) {
    state.moves++;
    updateMoves();

    const [a, b] = state.flipped;
    const cardA = state.deck.find(c => c.id === a);
    const cardB = state.deck.find(c => c.id === b);

    if (cardA.symbol === cardB.symbol) {
      cardA.matched = cardB.matched = true;
      state.matchedIds.add(cardA.symbol);
      markMatched(a);
      markMatched(b);
      state.flipped = [];

      if (state.matchedIds.size === state.pairs) {
        stopTimer();
        saveBest();
        setTimeout(() => alert(`You won in ${state.moves} moves and ${state.seconds}s!`), 200);
      }
    } else {
      setTimeout(() => {
        unflipCard(a);
        unflipCard(b);
        state.flipped = [];
      }, 800);
    }
  }
}

/* ---------- DOM Flip Helpers ---------- */
function flipCard(id) {
  const el = boardEl.querySelector(`.card[data-id="${id}"]`);
  if (!el) return;
  el.classList.add('is-flipped', 'animate__animated', 'animate__flipInY');
  setTimeout(() => el.classList.remove('animate__animated', 'animate__flipInY'), 600);
}
function unflipCard(id) {
  const el = boardEl.querySelector(`.card[data-id="${id}"]`);
  if (el) el.classList.remove('is-flipped');
}
function markMatched(id) {
  const el = boardEl.querySelector(`.card[data-id="${id}"]`);
  if (el) {
    el.classList.add('animate__animated', 'animate__pulse');
    setTimeout(() => el.classList.remove('animate__animated', 'animate__pulse'), 800);
  }
}

/* ---------- Start New Game ---------- */
function newGame(pairs = 8) {
  stopTimer();
  state = { ...state, pairs, flipped: [], matchedIds: new Set(), moves: 0, seconds: 0 };
  updateMoves();
  timeEl.textContent = `Time: 0s`;
  try {
    state.deck = createDeck(pairs);
  } catch (err) {
    console.error(err);
    return;
  }
  renderBoard(state.deck, pairs);
  loadBest();
}

/* ---------- Event Listeners starts the new ---------- */
newGameBtn.addEventListener('click', () => {
  newGame(parseInt(sizeSelect.value, 10));
});
sizeSelect.addEventListener('change', () => {
  newGame(parseInt(sizeSelect.value, 10));
});
document.addEventListener('DOMContentLoaded', () => {
  newGame(parseInt(sizeSelect.value, 10));
});
