// garden.js — bed logic only: plant, water, grow, harvest, wilt.
// Pure state changes; this file never touches the canvas.

import { CAN_CAPACITY, WATER_PER_CLICK, CROP_BY_ID } from './config.js';
import { clamp } from './utils.js';
import { addHarvest, takeSeed } from './inventory.js';
import { seasonOf } from './time.js';

export function daysPerStage(crop) {
  return Math.max(1, Math.ceil(crop.days / 3));
}

function inZone(bed) {
  const crop = CROP_BY_ID[bed.crop];
  return bed.moisture >= crop.zone[0] && bed.moisture <= crop.zone[1];
}

export function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return { ok: false, msg: 'Bedeng sudah terisi.' };
  if (!takeSeed(state, cropId)) return { ok: false, msg: 'Benih habis — beli di toko.' };
  const crop = CROP_BY_ID[cropId];
  const ideal = crop.seasons.includes(seasonOf(state.day).name);
  state.beds[bedIndex] = {
    crop: cropId,
    stage: 0,
    stageDays: 0,
    moisture: bed.moisture,
    wiltDays: 0,
    wilted: false,
    plantedDay: state.day,
    idealSeason: ideal,
  };
  const note = ideal ? '' : ' (di luar musim ideal: tumbuh lebih lambat, harga -20%)';
  return { ok: true, msg: `Menanam ${crop.name}${note}` };
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return { ok: false, msg: 'Tidak ada tanaman untuk disiram.' };
  if (bed.wilted) return { ok: false, msg: 'Tanaman sudah layu — cabut dulu.' };
  if (state.can <= 0) return { ok: false, msg: 'Kaleng kosong — isi di sumur!' };
  state.can -= 1;
  bed.moisture = clamp(bed.moisture + WATER_PER_CLICK, 0, 100);
  return { ok: true, msg: `Disiram: kelembapan ${bed.moisture}%.` };
}

export function refillCan(state) {
  if (state.can === CAN_CAPACITY) return { ok: false, msg: 'Kaleng sudah penuh.' };
  state.can = CAN_CAPACITY;
  return { ok: true, msg: 'Kaleng terisi penuh (5/5).' };
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return { ok: false, msg: 'Bedeng kosong.' };
  if (bed.wilted) return { ok: false, msg: 'Tanaman layu — klik untuk mencabut.' };
  if (bed.stage < 3) return { ok: false, msg: 'Belum siap panen — tunggu hingga READY.' };
  const crop = CROP_BY_ID[bed.crop];
  addHarvest(state, bed.crop, 1);
  const moisture = bed.moisture;
  state.beds[bedIndex] = {
    crop: null, stage: 0, stageDays: 0, moisture, wiltDays: 0,
    wilted: false, plantedDay: 0, idealSeason: true,
  };
  return { ok: true, msg: `Panen ${crop.name}! Masuk inventory.` };
}

export function uprootBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.wilted) return { ok: false, msg: 'Tidak ada yang dicabut.' };
  const moisture = bed.moisture;
  state.beds[bedIndex] = {
    crop: null, stage: 0, stageDays: 0, moisture, wiltDays: 0,
    wilted: false, plantedDay: 0, idealSeason: true,
  };
  return { ok: true, msg: 'Tanaman layu dicabut — bedeng kosong lagi.' };
}

// Nightly update, called by time.advanceDay with that night's evaporation.
// Growth only happens inside the crop's moisture zone; extreme moisture
// (0% or 100%) for two nights in a row wilts the plant.
export function applyDayEnd(state, tide, evaporation) {
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    bed.moisture = clamp(bed.moisture - evaporation, 0, 100);
    if (bed.wilted) continue;
    if (bed.moisture === 0 || bed.moisture === 100) {
      bed.wiltDays += 1;
      if (bed.wiltDays >= 2) {
        bed.wilted = true;
        continue;
      }
    } else {
      bed.wiltDays = 0;
    }
    if (!inZone(bed)) continue;
    const crop = CROP_BY_ID[bed.crop];
    // Out-of-season planting grows half as fast.
    bed.stageDays += bed.idealSeason ? 1 : 0.5;
    if (bed.stage < 3 && bed.stageDays >= daysPerStage(crop)) {
      bed.stage += 1;
      bed.stageDays = 0;
    }
  }
}
