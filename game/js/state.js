// state.js — the single game state and its deterministic initial layout.
// The opening board already holds crops at all four growth stages (3 beds
// each) so the first frame sells the game.

import { START_MONEY, CAN_CAPACITY, START_SEEDS } from './config.js';
import { tideForDay } from './time.js';

function makeBed(crop, stage, moisture, idealSeason) {
  return {
    crop,
    stage,
    stageDays: 0,
    moisture,
    wiltDays: 0,
    wilted: false,
    plantedDay: 1,
    idealSeason,
  };
}

export function createState() {
  const beds = [
    makeBed('reedgrass', 0, 55, true),
    makeBed('mudbean', 1, 65, true),
    makeBed('saltbloom', 2, 35, false),
    makeBed('tidefruit', 3, 75, true),
    makeBed('emberroot', 0, 20, true),
    makeBed('reedgrass', 1, 80, true),
    makeBed('mudbean', 2, 60, true),
    makeBed('saltbloom', 3, 40, false),
    makeBed('tidefruit', 0, 70, true),
    makeBed('emberroot', 1, 25, true),
    makeBed('reedgrass', 2, 50, true),
    makeBed('mudbean', 3, 70, true),
  ];
  return {
    day: 1,
    money: START_MONEY,
    can: CAN_CAPACITY,
    selectedSeed: null,
    shopOpen: false,
    helpOpen: false,
    message: 'Selamat datang di Terra Tides — pilih benih, tanam, siram!',
    messageAt: 0,
    tide: tideForDay(1),
    seeds: { ...START_SEEDS },
    harvest: {},
    beds,
    mouse: { x: 640, y: 300, inside: false },
    hoverBed: -1,
    transition: null,
    fx: { drops: [], splashes: [] },
  };
}
