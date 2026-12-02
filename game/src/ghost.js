// GHOSTWRITER core rules (pure logic, no DOM): the Ghost word game.
// A fragment grows one letter at a time. It must always stay a prefix of a
// real dictionary word. Completing a real word of 4+ letters costs a life.
import { WORDS_A } from './words-a.js';
import { WORDS_B } from './words-b.js';
import { WORDS_C } from './words-c.js';

export const WORDS = [...WORDS_A, ...WORDS_B, ...WORDS_C];
export const WORD_SET = new Set(WORDS);
export const MIN_WORD = 4;
export const MAX_LIVES = 3;

export function completions(prefix) {
  const out = [];
  for (const w of WORDS) if (w.startsWith(prefix)) out.push(w);
  return out;
}

export function isPrefix(prefix) {
  if (prefix.length === 0) return true;
  for (const w of WORDS) if (w.startsWith(prefix)) return true;
  return false;
}

export function isWord(s) {
  return s.length >= MIN_WORD && WORD_SET.has(s);
}

// All letters that keep the fragment a valid prefix.
export function validNextLetters(prefix) {
  const letters = new Set();
  for (const w of WORDS) {
    if (w.startsWith(prefix) && w.length > prefix.length) letters.add(w[prefix.length]);
  }
  return [...letters].sort();
}

// A fragment is a "trap" if every continuation forces the player who moves
// next to eventually complete a word with no safe exit: i.e. all words with
// this prefix are exactly one letter longer (any move completes a word).
export function isTrap(prefix) {
  const cs = completions(prefix);
  if (cs.length === 0) return false;
  return cs.every((w) => w.length === prefix.length + 1);
}

// Random pick helper (seedable via Math.random override in tests).
export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// AI move: choose a letter for `prefix` at `difficulty`.
// - easy: random valid letter (often blunders into completing a word).
// - normal: prefer letters that do NOT complete a word and keep many options.
// - hard: prefer letters that leave the opponent with the fewest safe moves,
//   and set traps when possible.
export function aiChooseLetter(prefix, difficulty) {
  const letters = validNextLetters(prefix);
  if (letters.length === 0) return null;
  if (difficulty === 'easy') return pick(letters);
  const scored = letters.map((letter) => {
    const next = prefix + letter;
    const completes = isWord(next);
    const options = completions(next).length;
    const oppSafe = validNextLetters(next).filter((l) => !isWord(next + l)).length;
    // Hard AI hunts traps and shrinks the opponent's safe moves.
    let score = completes ? -1000 : 0;
    score += Math.min(options, 40);
    if (difficulty === 'hard') {
      score -= oppSafe * 6;
      if (isTrap(next)) score += 500;
    } else {
      score -= oppSafe;
    }
    return { letter, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const best = scored[0].score;
  const top = scored.filter((s) => s.score >= best - 4).map((s) => s.letter);
  return pick(top);
}

// The shortest real word this fragment can still become (used for reveals).
export function shortestCompletion(prefix) {
  const cs = completions(prefix);
  if (cs.length === 0) return null;
  cs.sort((a, b) => a.length - b.length);
  return cs[0];
}

// A safe hint: a letter that keeps the fragment completable without
// completing a word right now.
export function hintLetter(prefix) {
  const safe = validNextLetters(prefix).filter((l) => !isWord(prefix + l));
  if (safe.length === 0) return null;
  return pick(safe);
}
