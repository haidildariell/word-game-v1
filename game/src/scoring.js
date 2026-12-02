// Wordfall — scoring. One job: turn a valid word and the current combo
// streak into points. The engine owns state; this module owns the math.
import { LETTER_POINTS, COMBO_MAX } from './config.js';

// Points of a word before the combo multiplier: length times letter rarity.
export function baseScore(word) {
  let points = 0;
  for (const letter of word.toUpperCase()) {
    points += LETTER_POINTS[letter] ?? 1;
  }
  return points * word.length;
}

// Next combo step after one more valid word in a row, capped at COMBO_MAX.
export function nextComboStep(currentCombo) {
  return Math.min(currentCombo + 1, COMBO_MAX);
}

// Final points for a valid word at the new combo step.
export function scoreWord(word, currentCombo) {
  const combo = nextComboStep(currentCombo);
  return { points: baseScore(word) * combo, combo };
}

// Level from total score: one level per LEVEL_POINTS points earned.
export function levelForScore(score, levelPoints) {
  return 1 + Math.floor(score / levelPoints);
}
