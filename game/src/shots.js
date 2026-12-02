// Screenshot autopilot: plays the REAL game (same moves, same rules) so the
// ?shot= scenes are genuine gameplay, not staged pictures.
import { validNextLetters } from './ghost.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function ready() {
  document.title = 'SHOT-READY';
  document.documentElement.setAttribute('data-shot-ready', '1');
}

export async function runShot(state, api) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot') || 'start';
  const seed = Number(params.get('seed') || '1');
  Math.random = mulberry32(seed * 7919 + 13);

  if (shot === 'start') {
    await sleep(300);
    return ready();
  }

  if (shot === 'play') {
    // Hard difficulty never bluffs, so this stays a clean mid-game scene.
    document.querySelector('[data-diff="hard"]').click();
    // Play 8 real player turns; the AI answers each one after its delay.
    for (let i = 0; i < 8 && !state.over; i++) {
      if (state.turn !== 'you') { await sleep(600); continue; }
      if (state.aiBluffed) { api.challenge(); await sleep(600); continue; }
      const valid = validNextLetters(state.fragment.toLowerCase())
        .filter((l) => l !== '' && !isWordNow(state.fragment + l));
      const letter = valid.length
        ? valid[Math.floor(Math.random() * valid.length)]
        : validNextLetters(state.fragment.toLowerCase())[0];
      if (!letter) break;
      api.playerMove(letter.toUpperCase());
      await sleep(700);
    }
    return ready();
  }

  if (shot === 'end') {
    // Play a full real match until someone runs out of lives.
    let moves = 0;
    while (!state.over && moves < 160) {
      moves++;
      if (state.turn === 'you') {
        if (state.aiBluffed) { api.challenge(); await sleep(600); continue; }
        const valid = validNextLetters(state.fragment.toLowerCase());
        if (!valid.length) break;
        // Sometimes finish a word on purpose to burn a life and reach the end.
        const finisher = valid.find((l) => isWordNow(state.fragment + l));
        const letter = finisher && Math.random() < 0.5
          ? finisher
          : valid[Math.floor(Math.random() * valid.length)];
        api.playerMove(letter.toUpperCase());
      }
      await sleep(700);
    }
    await sleep(400);
    return ready();
  }
  return ready();
}

// Local word check without importing the whole set twice (shots runs in-page).
import { isWord } from './ghost.js';
function isWordNow(frag) { return isWord(frag.toLowerCase()); }
