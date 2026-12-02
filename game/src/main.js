// Wordfall — app entry. Wires the canvas, the engine, the renderer and input
// together, and runs the animation loop.
import { BOARD_WIDTH, BOARD_HEIGHT } from './config.js';
import { createGame, stepGame, startGame } from './engine.js';
import { drawGame } from './render.js';
import { handleClick, attachKeyboard, applyShot } from './input.js';

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('board');
canvas.width = BOARD_WIDTH;
canvas.height = BOARD_HEIGHT;
const ctx = canvas.getContext('2d');

const game = createGame(seed);
const statusEl = document.getElementById('status');

function refreshStatus() {
  statusEl.textContent =
    game.status === 'title'
      ? 'WORDFALL — click START or press Enter'
      : game.status === 'over'
        ? `Game over — final score ${game.score}. Press R to play again.`
        : `Score ${game.score} • Lives ${game.lives} • Level ${game.level} • Combo x${Math.max(1, game.combo)}`;
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * BOARD_WIDTH;
  const y = ((event.clientY - rect.top) / rect.height) * BOARD_HEIGHT;
  handleClick(game, x, y);
  refreshStatus();
});

attachKeyboard(game, refreshStatus);

if (shot) {
  applyShot(game, shot);
  drawGame(ctx, game);
  refreshStatus();
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(100, now - last);
    last = now;
    stepGame(game, dt);
    drawGame(ctx, game);
    refreshStatus();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
