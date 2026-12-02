// Wordfall — input. Mouse clicks and keyboard controls, plus the deterministic
// ?shot=start|play|end&seed=N states used for the entry screenshots.
import { BOARD_WIDTH, BOARD_HEIGHT, TILE_SIZE } from './config.js';
import { catchTile, dropTrayLetter, submitWord, startGame, stepGame } from './engine.js';

const TRAY_Y = BOARD_HEIGHT - 96;
const SUBMIT_Y = BOARD_HEIGHT - 44;

export function tileAt(game, x, y) {
  for (let i = game.tiles.length - 1; i >= 0; i--) {
    const t = game.tiles[i];
    if (x >= t.x && x <= t.x + TILE_SIZE && y >= t.y && y <= t.y + TILE_SIZE) return t;
  }
  return null;
}

export function trayIndexAt(x, y) {
  if (y < TRAY_Y || y > TRAY_Y + 52) return -1;
  const slot = 62;
  const startX = (BOARD_WIDTH - 8 * slot) / 2;
  const idx = Math.floor((x - startX) / slot);
  return idx >= 0 && idx < 8 ? idx : -1;
}

export function submitButtonAt(x, y) {
  const btnW = 200;
  const btnX = (BOARD_WIDTH - btnW) / 2;
  return x >= btnX && x <= btnX + btnW && y >= SUBMIT_Y && y <= SUBMIT_Y + 36;
}

export function bigButtonAt(x, y, top) {
  return x >= BOARD_WIDTH / 2 - 130 && x <= BOARD_WIDTH / 2 + 130 && y >= top && y <= top + 52;
}

export function handleClick(game, x, y) {
  if (game.status === 'title') {
    if (bigButtonAt(x, y, 462)) startGame(game);
    return;
  }
  if (game.status === 'over') {
    if (bigButtonAt(x, y, 360)) startGame(game);
    return;
  }
  if (submitButtonAt(x, y)) {
    submitWord(game);
    return;
  }
  const trayIdx = trayIndexAt(x, y);
  if (trayIdx >= 0 && trayIdx < game.tray.length) {
    dropTrayLetter(game, trayIdx);
    return;
  }
  const tile = tileAt(game, x, y);
  if (tile) catchTile(game, tile.id);
}

// Keyboard: Left/Right pick a falling tile column, Enter catches the lowest
// tile in the picked column, S submits, R restarts, Space starts.
export function attachKeyboard(game, onChange) {
  let pickedCol = 3;
  const cols = Math.floor(BOARD_WIDTH / TILE_SIZE);
  function lowestInColumn(col) {
    let best = null;
    for (const t of game.tiles) {
      const c = Math.floor(t.x / TILE_SIZE);
      if (c === col && (!best || t.y > best.y)) best = t;
    }
    return best;
  }
  function onKey(event) {
    if (game.status === 'title' && (event.key === ' ' || event.key === 'Enter')) {
      startGame(game);
      onChange();
      return;
    }
    if (game.status === 'over' && (event.key === 'r' || event.key === 'R' || event.key === 'Enter')) {
      startGame(game);
      onChange();
      return;
    }
    if (game.status !== 'playing') return;
    if (event.key === 'ArrowLeft') pickedCol = Math.max(0, pickedCol - 1);
    else if (event.key === 'ArrowRight') pickedCol = Math.min(cols - 1, pickedCol + 1);
    else if (event.key === 'Enter' || event.key === ' ') {
      const tile = lowestInColumn(pickedCol);
      if (tile) catchTile(game, tile.id);
    } else if (event.key === 's' || event.key === 'S') {
      submitWord(game);
    } else if (event.key === 'Backspace') {
      if (game.tray.length > 0) dropTrayLetter(game, game.tray.length - 1);
    } else if (event.key === 'r' || event.key === 'R') {
      startGame(game);
    }
    onChange();
  }
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}

// Deterministic screenshot states: same seed, same board, every render.
export function applyShot(game, shot) {
  if (shot === 'start') {
    game.status = 'title';
    return;
  }
  if (shot === 'play') {
    startGame(game);
    // Fast-forward the simulation so the board is busy, then place the
    // letters of a real word where the player can reach them.
    for (let i = 0; i < 200; i++) stepGame(game, 50);
    const spots = [
      { letter: 'C', x: 120, y: 180 },
      { letter: 'A', x: 300, y: 250 },
      { letter: 'T', x: 460, y: 150 },
      { letter: 'R', x: 60, y: 330 },
      { letter: 'O', x: 540, y: 300 },
      { letter: 'S', x: 220, y: 90 },
      { letter: 'E', x: 400, y: 330 },
    ];
    const placed = [];
    for (const spot of spots) {
      const id = game.nextTileId++;
      game.tiles.push({ id, letter: spot.letter, x: spot.x, y: spot.y, speed: 42 });
      placed.push(id);
    }
    for (const id of placed.slice(0, 3)) catchTile(game, id);
    const result = submitWord(game);
    // A couple more tiles fall in after the submit for a lively board.
    for (let i = 0; i < 20; i++) stepGame(game, 50);
    if (result && result.ok) {
      game.message = `"${result.word}" +${result.points} — nice! Catch more letters…`;
      game.messageKind = 'good';
    }
    return;
  }
  if (shot === 'end') {
    startGame(game);
    game.score = 214;
    game.bestWord = 'GARDEN';
    game.bestWordScore = 72;
    game.wordsMade = 6;
    game.level = 3;
    game.lives = 0;
    game.status = 'over';
  }
}
