// renderCursor.js — the watering can in hand, following the mouse,
// with its fill level shown as droplets. Read-only.

import { PALETTE, CAN_CAPACITY } from '../config.js';

export function renderCursor(ctx, state) {
  if (!state.mouse.inside) return;
  const x = state.mouse.x;
  const y = state.mouse.y;
  // Can body.
  ctx.fillStyle = '#7A8A8F';
  ctx.strokeStyle = '#2A3A3F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 4, y - 26, 34, 24, 6);
  ctx.fill();
  ctx.stroke();
  // Spout.
  ctx.strokeStyle = '#7A8A8F';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 28, y - 18);
  ctx.lineTo(x + 44, y - 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.arc(x + 46, y - 4, 4, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#5A6A6F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 22);
  ctx.quadraticCurveTo(x - 14, y - 14, x - 4, y - 6);
  ctx.stroke();
  // Fill droplets: one per remaining water.
  for (let i = 0; i < CAN_CAPACITY; i++) {
    ctx.fillStyle = i < state.can ? PALETTE.waterHi : 'rgba(154,167,158,0.35)';
    ctx.beginPath();
    ctx.arc(x + 2 + i * 7, y + 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.can}/5`, x + 40, y + 12);
}
