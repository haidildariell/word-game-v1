// Wordfall — renderer. Draws the whole game on one canvas from engine state.
import { BOARD_WIDTH, BOARD_HEIGHT, TILE_SIZE, TRAY_MAX, COLORS } from './config.js';

const TRAY_Y = BOARD_HEIGHT - 96;
const SUBMIT_Y = BOARD_HEIGHT - 44;

export function drawBackground(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, BOARD_HEIGHT);
  grad.addColorStop(0, COLORS.skyTop);
  grad.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
  // Distant stars for depth.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  const stars = [[40, 60], [140, 30], [300, 80], [470, 40], [590, 90], [90, 150], [520, 170], [230, 120]];
  for (const [x, y] of stars) {
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // The floor line tiles must not cross.
  ctx.fillStyle = '#ff5a5a';
  ctx.fillRect(0, BOARD_HEIGHT - 8, BOARD_WIDTH, 8);
}

export function drawTile(ctx, tile, selected) {
  const x = tile.x + 4;
  const y = tile.y + 4;
  const size = TILE_SIZE - 8;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = selected ? COLORS.accent : COLORS.tile;
  roundRect(ctx, x, y, size, size, 10);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = COLORS.tileEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, size, size, 10);
  ctx.stroke();
  ctx.fillStyle = COLORS.tileText;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.letter, x + size / 2, y + size / 2 + 2);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawHud(ctx, game) {
  ctx.fillStyle = 'rgba(10,14,40,0.85)';
  ctx.fillRect(0, 0, BOARD_WIDTH, 52);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`SCORE ${game.score}`, 14, 27);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = COLORS.accent;
  ctx.fillText(`LEVEL ${game.level}`, 190, 27);
  if (game.combo > 1) {
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`COMBO x${game.combo}`, 290, 27);
  }
  // Lives as hearts on the right.
  ctx.textAlign = 'right';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = COLORS.bad;
  ctx.fillText('♥'.repeat(Math.max(0, game.lives)) + '♡'.repeat(Math.max(0, 3 - game.lives)), BOARD_WIDTH - 14, 27);
}

export function drawTray(ctx, game) {
  ctx.fillStyle = COLORS.tray;
  ctx.fillRect(0, TRAY_Y, BOARD_WIDTH, 52);
  ctx.strokeStyle = COLORS.trayEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, TRAY_Y + 1, BOARD_WIDTH - 2, 50);
  const slot = 62;
  const startX = (BOARD_WIDTH - TRAY_MAX * slot) / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < TRAY_MAX; i++) {
    const x = startX + i * slot;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRect(ctx, x + 4, TRAY_Y + 7, 52, 38, 8);
    ctx.fill();
    const letter = game.tray[i];
    if (letter) {
      ctx.fillStyle = COLORS.tile;
      roundRect(ctx, x + 4, TRAY_Y + 7, 52, 38, 8);
      ctx.fill();
      ctx.fillStyle = COLORS.tileText;
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText(letter, x + 30, TRAY_Y + 27);
    }
  }
  // Submit button.
  const btnW = 200;
  const btnX = (BOARD_WIDTH - btnW) / 2;
  ctx.fillStyle = game.tray.length >= 3 ? COLORS.good : '#3a4a7a';
  roundRect(ctx, btnX, SUBMIT_Y, btnW, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#06210f';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('SUBMIT WORD ✓', BOARD_WIDTH / 2, SUBMIT_Y + 19);
}

export function drawMessage(ctx, game) {
  if (!game.message) return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 20px system-ui, sans-serif';
  const color = game.messageKind === 'good' ? COLORS.good : game.messageKind === 'bad' ? COLORS.bad : '#ffffff';
  ctx.fillStyle = 'rgba(10,14,40,0.8)';
  const w = ctx.measureText(game.message).width + 28;
  roundRect(ctx, (BOARD_WIDTH - w) / 2, 62, w, 36, 10);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(game.message, BOARD_WIDTH / 2, 81);
}

export function drawTitle(ctx, game) {
  drawBackground(ctx);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('WORDFALL', BOARD_WIDTH / 2, 110);
  ctx.fillStyle = COLORS.tile;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Catch falling letters. Spell real words. Survive!', BOARD_WIDTH / 2, 158);
  // How-to panel.
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, 70, 190, BOARD_WIDTH - 140, 250, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.trayEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 70, 190, BOARD_WIDTH - 140, 250, 14);
  ctx.stroke();
  const lines = [
    'HOW TO PLAY',
    '',
    '• Letters rain down — CLICK a tile (or use ← → + ENTER)',
    '  to catch it into your word tray (max 8 letters).',
    '• Click SUBMIT when your tray spells a real word.',
    '• Valid word = points (length × letter rarity).',
    '• Valid words in a row build a COMBO up to x4!',
    '• Wrong word or a tile hitting the floor = -1 life.',
    '• 3 lives. Every 120 points the rain falls faster.',
    '• Click a tray letter to throw it back out.',
  ];
  ctx.textAlign = 'left';
  ctx.font = '16px system-ui, sans-serif';
  let y = 214;
  for (const line of lines) {
    if (line === 'HOW TO PLAY') {
      ctx.fillStyle = COLORS.accent;
      ctx.font = 'bold 18px system-ui, sans-serif';
    } else if (line === '') {
      y += 6;
      continue;
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.font = '16px system-ui, sans-serif';
    }
    ctx.fillText(line, 92, y);
    y += 24;
  }
  // Start button.
  ctx.fillStyle = COLORS.good;
  roundRect(ctx, BOARD_WIDTH / 2 - 130, 462, 260, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#06210f';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▶  START PLAYING', BOARD_WIDTH / 2, 489);
  ctx.fillStyle = '#c9d4ff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Keyboard: ← → move • ENTER catch • S submit • R restart', BOARD_WIDTH / 2, 534);
}

export function drawGameOver(ctx, game) {
  drawBackground(ctx);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.bad;
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('GAME OVER', BOARD_WIDTH / 2, 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE: ${game.score}`, BOARD_WIDTH / 2, 190);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = COLORS.tile;
  ctx.fillText(
    game.bestWord ? `Best word: ${game.bestWord} (+${game.bestWordScore})` : 'No valid word this time!',
    BOARD_WIDTH / 2,
    232,
  );
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Words made: ${game.wordsMade}   •   Level reached: ${game.level}`, BOARD_WIDTH / 2, 272);
  ctx.fillStyle = COLORS.accent;
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Tip: rare letters (Q, Z, J, X) pay 8–10 points each — grab them!', BOARD_WIDTH / 2, 312);
  ctx.fillStyle = COLORS.good;
  roundRect(ctx, BOARD_WIDTH / 2 - 130, 360, 260, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#06210f';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('↻  PLAY AGAIN', BOARD_WIDTH / 2, 387);
  ctx.fillStyle = '#c9d4ff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Press R or click PLAY AGAIN to restart', BOARD_WIDTH / 2, 440);
}

export function drawGame(ctx, game) {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  }
  if (game.status === 'title') {
    drawTitle(ctx, game);
  } else if (game.status === 'over') {
    drawGameOver(ctx, game);
  } else {
    drawBackground(ctx);
    for (const tile of game.tiles) drawTile(ctx, tile, false);
    drawHud(ctx, game);
    drawMessage(ctx, game);
    drawTray(ctx, game);
  }
  ctx.restore();
}
