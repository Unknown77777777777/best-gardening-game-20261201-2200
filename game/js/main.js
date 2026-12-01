// main.js — bootstrap and game loop (requestAnimationFrame, dt clamped to 50ms).

import { createState } from './state.js';
import { attachInput } from './input.js';
import { render } from './render/renderer.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const state = createState();
attachInput(canvas, state);

// Exposed for automated play-testing only; gameplay never reads it.
window.__terra = { state };

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  render(ctx, state, now, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
