// economy.js — deterministic prices, selling and seed buying.
// Price = base x season bonus x daily tide wobble (seeded, never Math.random).

import { SEED, CROP_BY_ID, CROPS } from './config.js';
import { mulberry32 } from './utils.js';
import { seasonOf } from './time.js';
import { addSeeds, takeHarvest } from './inventory.js';

// Daily price wobble for one crop: 0.90 .. 1.10, fixed for (day, crop).
export function dailyWobble(day, cropId) {
  const idx = CROPS.findIndex((c) => c.id === cropId);
  const rng = mulberry32(SEED + day * 131 + idx * 17);
  return 0.9 + rng() * 0.2;
}

export function seasonFactor(state, crop) {
  const season = seasonOf(state.day).name;
  return crop.seasons.includes(season) ? 1.15 : 0.8;
}

export function sellPrice(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  const raw = crop.sell * seasonFactor(state, crop) * dailyWobble(state.day, cropId);
  return Math.max(1, Math.round(raw));
}

export function sellCrop(state, cropId) {
  const have = state.harvest[cropId] || 0;
  if (have <= 0) return { ok: false, msg: 'Tidak ada panen untuk dijual.' };
  const price = sellPrice(state, cropId);
  const gained = takeHarvest(state, cropId, have) * price;
  state.money += gained;
  return { ok: true, msg: `Terjual ${have}x ${CROP_BY_ID[cropId].name} (+${gained} koin).`, gained };
}

export function sellAll(state) {
  let gained = 0;
  let count = 0;
  for (const id of Object.keys(state.harvest)) {
    const have = state.harvest[id] || 0;
    if (have <= 0) continue;
    gained += takeHarvest(state, id, have) * sellPrice(state, id);
    count += have;
  }
  if (count === 0) return { ok: false, msg: 'Inventory panen masih kosong.' };
  state.money += gained;
  return { ok: true, msg: `Terjual ${count} panen (+${gained} koin).`, gained };
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.money < crop.seedPrice) {
    return { ok: false, msg: `Koin kurang — ${crop.name} butuh ${crop.seedPrice} koin.` };
  }
  state.money -= crop.seedPrice;
  addSeeds(state, cropId, 1);
  return { ok: true, msg: `Beli benih ${crop.name} (-${crop.seedPrice} koin).` };
}
