// Wordfall — game engine. Pure logic, no DOM: state, falling tiles, scoring,
// combo, lives and levels. The renderer and input layers read this state.
import {
  BOARD_WIDTH, BOARD_HEIGHT, TILE_SIZE, TRAY_MAX, START_LIVES,
  MIN_WORD_LEN, BASE_FALL_SPEED, SPEED_PER_LEVEL, BASE_RELEASE_MS,
  RELEASE_STEP_MS, MIN_RELEASE_MS, LETTER_WEIGHTS,
  LEVEL_POINTS,
} from './config.js';
import { isWord } from './words.js';
import { baseScore, scoreWord, levelForScore } from './scoring.js';

// Deterministic RNG so ?shot=...&seed=1 renders the same board every time.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LETTER_BAG = Object.entries(LETTER_WEIGHTS).flatMap(([letter, weight]) =>
  Array(weight).fill(letter),
);

export function randomLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

export function createGame(seed = 1) {
  return {
    seed,
    rng: mulberry32(seed),
    status: 'title', // title | playing | over
    tiles: [], // { id, letter, x, y, speed, caught }
    tray: [], // letters, in catch order
    score: 0,
    bestWord: '',
    bestWordScore: 0,
    lives: START_LIVES,
    level: 1,
    combo: 0,
    wordsMade: 0,
    releaseTimer: 0,
    nextTileId: 1,
    message: '',
    messageKind: '', // good | bad | info
    shake: 0,
    elapsed: 0,
  };
}

export function fallSpeed(game) {
  return BASE_FALL_SPEED + (game.level - 1) * SPEED_PER_LEVEL;
}

export function releaseInterval(game) {
  return Math.max(MIN_RELEASE_MS, BASE_RELEASE_MS - (game.level - 1) * RELEASE_STEP_MS);
}

export function releaseTile(game) {
  const cols = Math.floor(BOARD_WIDTH / TILE_SIZE);
  const col = Math.floor(game.rng() * cols);
  game.tiles.push({
    id: game.nextTileId++,
    letter: randomLetter(game.rng),
    x: col * TILE_SIZE + 4,
    y: -TILE_SIZE,
    speed: fallSpeed(game) * (0.85 + game.rng() * 0.3),
  });
}

// One simulation step: move tiles, release new ones, drop tiles that hit the floor.
export function stepGame(game, dtMs) {
  if (game.status !== 'playing') return;
  const dt = dtMs / 1000;
  game.elapsed += dtMs;
  game.releaseTimer -= dtMs;
  if (game.releaseTimer <= 0) {
    releaseTile(game);
    game.releaseTimer = releaseInterval(game);
  }
  for (const tile of game.tiles) {
    tile.y += tile.speed * dt;
  }
  const landed = game.tiles.filter((t) => t.y + TILE_SIZE >= BOARD_HEIGHT);
  if (landed.length > 0) {
    game.tiles = game.tiles.filter((t) => t.y + TILE_SIZE < BOARD_HEIGHT);
    loseLife(game, `A tile hit the floor! -1 life`);
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dtMs);
}

export function loseLife(game, reason) {
  game.lives -= 1;
  game.combo = 0;
  game.message = reason;
  game.messageKind = 'bad';
  game.shake = 300;
  if (game.lives <= 0) {
    game.lives = 0;
    game.status = 'over';
    game.message = `Game over — you scored ${game.score}!`;
  }
}

// Click / tap a falling tile: it joins the word tray (max 8 letters).
export function catchTile(game, tileId) {
  if (game.status !== 'playing') return false;
  const tile = game.tiles.find((t) => t.id === tileId);
  if (!tile) return false;
  if (game.tray.length >= TRAY_MAX) {
    game.message = 'Tray is full — submit the word first!';
    game.messageKind = 'bad';
    return false;
  }
  game.tiles = game.tiles.filter((t) => t.id !== tileId);
  game.tray.push(tile.letter);
  game.message = '';
  return true;
}

// Click a tray letter to throw it back out.
export function dropTrayLetter(game, index) {
  if (game.status !== 'playing') return false;
  if (index < 0 || index >= game.tray.length) return false;
  game.tray.splice(index, 1);
  return true;
}

export function submitWord(game) {
  if (game.status !== 'playing') return null;
  const word = game.tray.join('');
  if (word.length < MIN_WORD_LEN) {
    game.message = `Too short — words need ${MIN_WORD_LEN}+ letters`;
    game.messageKind = 'bad';
    game.shake = 200;
    return { ok: false, word, reason: 'short' };
  }
  if (!isWord(word)) {
    game.tray = [];
    loseLife(game, `"${word}" is not a word! -1 life`);
    return { ok: false, word, reason: 'invalid' };
  }
  const { points, combo: comboStep } = scoreWord(word, game.combo);
  game.combo = comboStep;
  game.score += points;
  game.wordsMade += 1;
  if (points > game.bestWordScore) {
    game.bestWord = word;
    game.bestWordScore = points;
  }
  game.tray = [];
  game.message = `"${word}" +${points}${comboStep > 1 ? ` (combo x${comboStep})` : ''}`;
  game.messageKind = 'good';
  const newLevel = levelForScore(game.score, LEVEL_POINTS);
  if (newLevel > game.level) {
    game.level = newLevel;
    game.message += ` — LEVEL ${newLevel}, faster!`;
  }
  return { ok: true, word, points, combo: comboStep };
}

export function startGame(game) {
  game.status = 'playing';
  game.tiles = [];
  game.tray = [];
  game.score = 0;
  game.bestWord = '';
  game.bestWordScore = 0;
  game.lives = START_LIVES;
  game.level = 1;
  game.combo = 0;
  game.wordsMade = 0;
  game.releaseTimer = 400;
  game.message = 'Catch tiles, spell a word, hit SUBMIT!';
  game.messageKind = 'info';
  game.elapsed = 0;
}
