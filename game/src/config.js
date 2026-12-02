// Wordfall — shared tuning constants. One job: every number the game balances on.
export const BOARD_WIDTH = 640;
export const BOARD_HEIGHT = 560;
export const TILE_SIZE = 56;
export const TRAY_MAX = 8;
export const START_LIVES = 3;
export const MIN_WORD_LEN = 3;

// Fall speed in pixels per second at level 1, and how much each level adds.
export const BASE_FALL_SPEED = 42;
export const SPEED_PER_LEVEL = 9;
// A new tile drops every RELEASE_MS at level 1; faster as levels rise.
export const BASE_RELEASE_MS = 1900;
export const RELEASE_STEP_MS = 130;
export const MIN_RELEASE_MS = 850;

// Points per letter by rarity tier. Common letters are cheap, rare ones pay.
export const LETTER_POINTS = {
  A: 1, E: 1, I: 1, O: 1, T: 1, N: 1, R: 1, S: 1, L: 1,
  D: 2, U: 2, G: 2, C: 3, B: 3, M: 3, P: 3, H: 4, F: 4, W: 4,
  Y: 4, V: 4, K: 5, J: 8, X: 8, Q: 10, Z: 10,
};

// Letters appear with Scrabble-like frequency weights so rare tiles stay rare.
export const LETTER_WEIGHTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1,
  K: 1, L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6,
  U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
};

// Combo multiplier caps at x4; every valid word in a row adds one step.
export const COMBO_MAX = 4;
// Points needed to climb one level.
export const LEVEL_POINTS = 120;

export const COLORS = {
  skyTop: '#1b2a6b',
  skyBottom: '#0e1330',
  tile: '#ffd94d',
  tileEdge: '#b8860b',
  tileText: '#231a00',
  tray: '#22306e',
  trayEdge: '#4d63c8',
  good: '#37d67a',
  bad: '#ff5a5a',
  accent: '#7ef0e0',
  panel: '#141c44',
};
