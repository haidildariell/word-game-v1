// GHOSTWRITER UI + match flow. Pure DOM wiring over ghost.js rules.
import { isWord, isPrefix, validNextLetters, aiChooseLetter, hintLetter, shortestCompletion, MAX_LIVES } from './ghost.js';

const $ = (id) => document.getElementById(id);
const els = {
  fragment: $('fragment'), status: $('status'), history: $('history'), keys: $('keys'),
  livesYou: $('lives-you'), livesAi: $('lives-ai'), streak: $('streak'), round: $('round'),
  challenge: $('btn-challenge'), hint: $('btn-hint'), hintsLeft: $('hints-left'),
  overlay: $('overlay'), ovTitle: $('ov-title'), ovLine1: $('ov-line1'), ovLine2: $('ov-line2'),
  lastword: $('lastword'),
};

const state = {
  fragment: '', livesYou: MAX_LIVES, livesAi: MAX_LIVES, streak: 0, bestStreak: 0,
  round: 1, hintsLeft: 3, difficulty: 'normal', turn: 'you', over: false,
  history: [], lastWord: '', lastWordLabel: '', aiBluffed: false,
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const keyBtns = {};
for (const letter of LETTERS) {
  const b = document.createElement('button');
  b.textContent = letter;
  b.addEventListener('click', () => playerMove(letter));
  els.keys.appendChild(b);
  keyBtns[letter] = b;
}

function hearts(n) { return '♥'.repeat(n) + '♡'.repeat(MAX_LIVES - n); }

function render() {
  els.fragment.innerHTML = state.fragment
    ? state.fragment.split('').map((c) => `<span>${c}</span>`).join('') + '<span class="cursor">_</span>'
    : '<span class="cursor">_</span>';
  els.livesYou.textContent = hearts(state.livesYou);
  els.livesAi.textContent = hearts(state.livesAi);
  els.streak.textContent = state.streak;
  els.round.textContent = state.round;
  els.hintsLeft.textContent = state.hintsLeft;
  const valid = new Set(validNextLetters(state.fragment.toLowerCase()));
  for (const letter of LETTERS) {
    const btn = keyBtns[letter];
    const ok = state.turn === 'you' && !state.over && valid.has(letter.toLowerCase());
    const bluffRisk = state.turn === 'you' && !state.over && state.aiBluffed;
    btn.disabled = !(ok || bluffRisk);
    btn.style.opacity = valid.has(letter.toLowerCase()) ? '1' : '0.45';
  }
  els.challenge.disabled = state.over || state.turn !== 'you' || state.history.length === 0;
  els.hint.disabled = state.over || state.turn !== 'you' || state.hintsLeft <= 0;
  els.history.innerHTML = state.history.length
    ? 'Moves: ' + state.history.map((h) => `<b>${h.who === 'you' ? 'You' : 'Ghost'}: ${h.letter}</b>`).join(' → ')
    : '';
  els.lastword.textContent = state.lastWordLabel;
}

function say(msg, kind) {
  els.status.textContent = msg;
  els.status.className = kind || '';
}

function loseLife(who, reason) {
  if (who === 'you') { state.livesYou--; state.streak = 0; }
  else { state.livesAi--; state.streak++; state.bestStreak = Math.max(state.bestStreak, state.streak); }
  state.lastWord = reason;
  state.lastWordLabel = state.fragment ? `Last word: ${state.fragment.toUpperCase()}` : '';
  if (state.livesYou <= 0 || state.livesAi <= 0) return endMatch();
  state.round++;
  state.fragment = '';
  state.history = [];
  state.aiBluffed = false;
  state.turn = 'you';
  say(reason + (who === 'you' ? ' You lose a life.' : ' The Ghost loses a life.'), who === 'you' ? 'bad' : 'good');
  render();
}

function endMatch() {
  state.over = true;
  const won = state.livesAi <= 0;
  els.ovTitle.textContent = won ? '👻 YOU BEAT THE GHOST!' : '👻 THE GHOST WINS';
  els.ovLine1.textContent = won
    ? `You out-spelled the Ghost in ${state.round} rounds.`
    : `The Ghost finished the words — and you ran out of lives.`;
  els.ovLine2.textContent = `Best streak: ${state.bestStreak} round${state.bestStreak === 1 ? '' : 's'} won in a row. Last word: ${state.lastWord || '—'}.`;
  els.overlay.style.display = 'flex';
  say(won ? 'You beat the Ghost! Play again?' : 'The Ghost wins this match.', won ? 'good' : 'bad');
  render();
}

function playerMove(letter) {
  if (state.over || state.turn !== 'you') return;
  const frag = (state.fragment + letter).toLowerCase();
  if (state.aiBluffed) {
    // Played on from an impossible fragment instead of challenging: the bluff stands.
    return loseLife('you', `You played on from "${state.fragment.toUpperCase()}" — no word starts that way. The Ghost's bluff stood.`);
  }
  if (!isPrefix(frag)) return; // disabled keys guard this; keyboard path checks too.
  state.fragment = frag;
  state.history.push({ who: 'you', letter });
  if (isWord(frag)) return loseLife('you', `You finished "${frag.toUpperCase()}"!`);
  state.turn = 'ai';
  say(`You played ${letter}. The Ghost is thinking…`);
  render();
  setTimeout(aiMove, 450);
}

function aiMove() {
  if (state.over) return;
  const bluffRate = state.difficulty === 'easy' ? 0.2 : state.difficulty === 'normal' ? 0.1 : 0;
  const bluff = Math.random() < bluffRate && state.fragment.length >= 1;
  let letter;
  if (bluff) {
    const valid = new Set(validNextLetters(state.fragment.toLowerCase()));
    const bad = LETTERS.filter((l) => !valid.has(l.toLowerCase()));
    letter = bad[Math.floor(Math.random() * bad.length)];
  } else {
    letter = aiChooseLetter(state.fragment.toLowerCase(), state.difficulty);
  }
  if (!letter) { // No valid continuation: the Ghost is cornered.
    return loseLife('ai', `The Ghost has no letter for "${state.fragment.toUpperCase()}".`);
  }
  const frag = (state.fragment + letter).toLowerCase();
  state.fragment = frag;
  state.history.push({ who: 'ai', letter });
  state.aiBluffed = bluff;
  if (isWord(frag)) return loseLife('ai', `The Ghost finished "${frag.toUpperCase()}"!`);
  state.turn = 'you';
  say(bluff
    ? `Ghost played ${letter}… that looks impossible. Challenge it!`
    : `Ghost played ${letter}. Your move — don't finish the word!`);
  render();
}

function challenge() {
  if (state.over || state.turn !== 'you' || state.history.length === 0) return;
  const frag = state.fragment.toLowerCase();
  const word = shortestCompletion(frag);
  if (word) {
    loseLife('you', `Challenge failed — "${frag.toUpperCase()}" can become "${word.toUpperCase()}".`);
  } else {
    loseLife('ai', `Challenge upheld — no English word starts with "${frag.toUpperCase()}". The Ghost was bluffing!`);
  }
}

function useHint() {
  if (state.over || state.turn !== 'you' || state.hintsLeft <= 0) return;
  const letter = hintLetter(state.fragment.toLowerCase());
  state.hintsLeft--;
  if (!letter) { say('No safe letter exists — challenge the Ghost!', 'bad'); render(); return; }
  const btn = keyBtns[letter.toUpperCase()];
  btn.style.background = '#f2c14e'; btn.style.color = '#101418';
  setTimeout(() => { btn.style.background = ''; btn.style.color = ''; }, 1600);
  say(`Hint: try "${letter.toUpperCase()}" — it keeps a real word possible.`, 'good');
  render();
}

function newMatch() {
  Object.assign(state, {
    fragment: '', livesYou: MAX_LIVES, livesAi: MAX_LIVES, streak: 0,
    round: 1, hintsLeft: 3, turn: 'you', over: false, history: [], lastWord: '', lastWordLabel: '', aiBluffed: false,
  });
  els.overlay.style.display = 'none';
  say('Your move — add one letter. Don\'t complete a real word (4+ letters).');
  render();
}

els.challenge.addEventListener('click', challenge);
els.hint.addEventListener('click', useHint);
$('btn-new').addEventListener('click', newMatch);
$('ov-btn').addEventListener('click', newMatch);
document.querySelectorAll('[data-diff]').forEach((b) => {
  b.addEventListener('click', () => {
    state.difficulty = b.dataset.diff;
    document.querySelectorAll('[data-diff]').forEach((x) => x.classList.toggle('on', x === b));
    say(`Ghost difficulty: ${state.difficulty}. Your move!`);
  });
});
document.addEventListener('keydown', (e) => {
  const k = e.key.toUpperCase();
  if (/^[A-Z]$/.test(k) && state.turn === 'you' && !state.over) playerMove(k);
});

render();
if (new URLSearchParams(location.search).has('shot')) {
  import('./shots.js').then((m) => m.runShot(state, { playerMove, aiMove, challenge, newMatch, render, say }));
}
