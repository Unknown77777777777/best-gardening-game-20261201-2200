// time.js — days, seasons and the daily Tide. Pure functions of (seed, day),
// so the whole calendar is deterministic and replayable.

import { SEED, SEASONS, DAYS_PER_SEASON, SEASON_CYCLE } from './config.js';
import { mulberry32 } from './utils.js';
import { applyDayEnd } from './garden.js';

export function seasonOf(day) {
  const index = Math.floor(((day - 1) % SEASON_CYCLE) / DAYS_PER_SEASON);
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

// Tide of a given day: 'up' (pasang naik), 'down' (pasang surut) or 'flat'.
export function tideForDay(day) {
  const rng = mulberry32(SEED + day * 7919);
  const r = rng();
  if (r < 0.4) return 'up';
  if (r < 0.8) return 'down';
  return 'flat';
}

export function tideLabel(tide) {
  if (tide === 'up') return 'Tide Naik';
  if (tide === 'down') return 'Tide Surut';
  return 'Tide Tenang';
}

export function tideArrow(tide) {
  if (tide === 'up') return '\u2191';
  if (tide === 'down') return '\u2193';
  return '\u2194';
}

// Evaporation for one night, by tomorrow's tide.
export function evaporationFor(tide) {
  if (tide === 'up') return 5;
  if (tide === 'down') return 18;
  return 10;
}

// Advance one day: new tide, evaporation, growth, wilt. Visual transition
// timestamp is display-only and never feeds gameplay.
export function advanceDay(state) {
  state.day += 1;
  state.tide = tideForDay(state.day);
  applyDayEnd(state, state.tide, evaporationFor(state.tide));
  state.transition = { day: state.day, tide: state.tide, at: performance.now() };
  state.message = `Hari ${state.day} — ${tideLabel(state.tide)}`;
  state.messageAt = performance.now();
}
