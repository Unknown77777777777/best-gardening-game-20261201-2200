// renderer.js — orchestrates one frame: background, garden, HUD, cursor,
// water droplets and the day-transition overlay. Read-only.

import { PALETTE } from '../config.js';
import { renderGarden } from './renderGarden.js';
import { renderHUD } from './renderHUD.js';
import { renderCursor } from './renderCursor.js';
import { tideLabel } from '../time.js';

function renderBackground(ctx) {
  ctx.fillStyle = PALETTE.bgDeep;
  ctx.fillRect(0, 0, 1280, 720);
  // Soft marsh horizon bands.
  ctx.fillStyle = '#22363D';
  ctx.fillRect(0, 470, 1280, 120);
  ctx.fillStyle = '#1E3036';
  ctx.fillRect(0, 440, 1280, 30);
  // Faint distant reeds along the top of the garden band.
  ctx.strokeStyle = 'rgba(111,168,107,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const x = 30 + i * 52 + ((i * 13) % 17);
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.quadraticCurveTo(x + 4, 452, x + 8, 440);
    ctx.stroke();
  }
}

function renderDrops(ctx, state, dt) {
  const drops = state.fx.drops;
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.y += d.vy * dt;
    d.life -= dt;
    if (d.life <= 0 || d.y > 470) {
      drops.splice(i, 1);
      continue;
    }
    ctx.fillStyle = PALETTE.waterHi;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderTransition(ctx, state, now) {
  if (!state.transition) return;
  const age = now - state.transition.at;
  if (age > 1100) return;
  const alpha = age < 200 ? age / 200 : age > 800 ? (1100 - age) / 300 : 1;
  ctx.fillStyle = `rgba(10,18,20,${0.75 * alpha})`;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Hari ${state.transition.day}`, 640, 330);
  ctx.fillStyle = PALETTE.waterHi;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(tideLabel(state.transition.tide), 640, 368);
}

export function render(ctx, state, now, dt) {
  renderBackground(ctx);
  renderGarden(ctx, state);
  renderHUD(ctx, state, now);
  renderDrops(ctx, state, dt);
  renderCursor(ctx, state);
  renderTransition(ctx, state, now);
}
