// input.js — mouse and keyboard. Clicks are routed by region: shop panel,
// help panel, buttons, well, inventory slots, then beds.

import { LAYOUT, CROPS, bedRect, pointInRect, inventorySlots, shopRows } from './config.js';
import { plantSeed, waterBed, harvestBed, uprootBed, refillCan } from './garden.js';
import { sellCrop, sellAll, buySeed } from './economy.js';
import { advanceDay } from './time.js';

function say(state, result) {
  state.message = result.msg;
  state.messageAt = performance.now();
}

function spawnDrops(state, bedIndex) {
  const r = bedRect(bedIndex);
  for (let i = 0; i < 8; i++) {
    state.fx.drops.push({
      x: r.x + 20 + ((i * 37) % (r.w - 40)),
      y: r.y + 6 + (i % 3) * 8,
      vy: 140 + (i % 4) * 30,
      life: 0.6,
    });
  }
}

function bedAtPoint(px, py) {
  for (let i = 0; i < 12; i++) {
    if (pointInRect(px, py, bedRect(i))) return i;
  }
  return -1;
}

function handleBedClick(state, index) {
  const bed = state.beds[index];
  if (!bed) return;
  if (bed.wilted) {
    say(state, uprootBed(state, index));
    return;
  }
  if (bed.crop && bed.stage === 3) {
    say(state, harvestBed(state, index));
    return;
  }
  if (!bed.crop) {
    if (!state.selectedSeed) {
      say(state, { msg: 'Pilih benih dulu (klik slot benih atau tombol 1-5).' });
      return;
    }
    say(state, plantSeed(state, index, state.selectedSeed));
    return;
  }
  const result = waterBed(state, index);
  if (result.ok) spawnDrops(state, index);
  say(state, result);
}

function handleCanvasClick(state, px, py) {
  // Shop panel open: only its rows and close button respond.
  if (state.shopOpen) {
    const s = LAYOUT.shop;
    const closeBtn = { x: s.x + s.w - 44, y: s.y + 10, w: 34, h: 30 };
    if (pointInRect(px, py, closeBtn)) {
      state.shopOpen = false;
      return;
    }
    for (const row of shopRows()) {
      if (pointInRect(px, py, row.buy)) {
        say(state, buySeed(state, CROPS[row.index].id));
        return;
      }
    }
    return;
  }
  if (state.helpOpen) {
    state.helpOpen = false;
    return;
  }
  if (pointInRect(px, py, LAYOUT.endDayBtn)) {
    advanceDay(state);
    return;
  }
  const dx = px - LAYOUT.well.cx;
  const dy = py - LAYOUT.well.cy;
  if (dx * dx + dy * dy <= LAYOUT.well.r * LAYOUT.well.r) {
    say(state, refillCan(state));
    return;
  }
  const inv = inventorySlots();
  for (const slot of inv.slots) {
    if (!pointInRect(px, py, slot)) continue;
    if (slot.kind === 'seed') {
      const id = CROPS[slot.index].id;
      state.selectedSeed = state.selectedSeed === id ? null : id;
      state.message = state.selectedSeed
        ? `${CROPS[slot.index].name} dipilih — klik bedeng kosong untuk menanam.`
        : 'Benih tidak dipilih.';
      state.messageAt = performance.now();
    } else {
      const ids = Object.keys(state.harvest);
      const id = ids[slot.index];
      if (id) say(state, sellCrop(state, id));
    }
    return;
  }
  if (pointInRect(px, py, inv.sellBtn)) {
    say(state, sellAll(state));
    return;
  }
  if (pointInRect(px, py, inv.buyBtn)) {
    state.shopOpen = true;
    return;
  }
  const bed = bedAtPoint(px, py);
  if (bed >= 0) handleBedClick(state, bed);
}

export function attachInput(canvas, state) {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouse.x = e.clientX - rect.left;
    state.mouse.y = e.clientY - rect.top;
    state.mouse.inside = true;
    state.hoverBed = bedAtPoint(state.mouse.x, state.mouse.y);
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hoverBed = -1;
  });
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    handleCanvasClick(state, e.clientX - rect.left, e.clientY - rect.top);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '5') {
      const id = CROPS[Number(e.key) - 1].id;
      state.selectedSeed = state.selectedSeed === id ? null : id;
      state.message = state.selectedSeed ? `${CROPS[Number(e.key) - 1].name} dipilih.` : 'Benih tidak dipilih.';
      state.messageAt = performance.now();
    } else if (e.key === 'n' || e.key === 'N' || e.key === 'Enter') {
      advanceDay(state);
    } else if (e.key === 'r' || e.key === 'R') {
      say(state, refillCan(state));
    } else if (e.key === 'h' || e.key === 'H') {
      state.helpOpen = !state.helpOpen;
    } else if (e.key === 'Escape') {
      state.shopOpen = false;
      state.helpOpen = false;
    }
  });
}
