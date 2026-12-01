// config.js — every constant of Terra Tides: palette, crops, seasons, layout.
// No logic here, only the numbers the other modules share.

export const SEED = 20261201;

export const PALETTE = {
  bgDeep: '#1B2A2F',
  bgMid: '#2E4148',
  soilWet: '#3B2E2A',
  soilDry: '#6B5A45',
  water: '#4FA3A5',
  waterHi: '#7FD1C9',
  leaf: '#6FA86B',
  leafDark: '#3F6B4A',
  accentWarm: '#E0A458',
  accentRed: '#C25B4E',
  text: '#E8E3D6',
  textDim: '#9AA79E',
};

export const CAN_CAPACITY = 5;
export const WATER_PER_CLICK = 20;
export const START_MONEY = 40;
export const DAYS_PER_SEASON = 10;
export const SEASON_CYCLE = 40;

// Crop table: days = days of in-zone growth to reach READY (3 stages).
export const CROPS = [
  { id: 'reedgrass', name: 'Reedgrass', days: 2, zone: [30, 90], sell: 8,  seedPrice: 3,  seasons: ['Spring', 'Summer', 'Autumn', 'Winter'], leaf: '#6FA86B', fruit: '#E0A458', blurb: 'Rumput rawa cepat panen, tahan segala musim.' },
  { id: 'mudbean',   name: 'Mudbean',   days: 4, zone: [50, 80], sell: 22, seedPrice: 6,  seasons: ['Spring', 'Summer'],                 leaf: '#3F6B4A', fruit: '#C9A86A', blurb: 'Semak polong, suka tanah lembap stabil.' },
  { id: 'saltbloom', name: 'Saltbloom', days: 5, zone: [20, 50], sell: 30, seedPrice: 10, seasons: ['Autumn'],                             leaf: '#7FA8C9', fruit: '#DCE9F5', blurb: 'Bunga biru-putih, mekar saat pasang surut.' },
  { id: 'tidefruit', name: 'Tidefruit', days: 7, zone: [60, 90], sell: 55, seedPrice: 18, seasons: ['Summer'],                             leaf: '#4FA3A5', fruit: '#7FD1C9', blurb: 'Buah teal berkilau, raja musim hujan.' },
  { id: 'emberroot', name: 'Emberroot', days: 6, zone: [10, 40], sell: 40, seedPrice: 14, seasons: ['Summer'],                             leaf: '#C25B4E', fruit: '#E07A3F', blurb: 'Akar oranye-merah, tahan kering terik.' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const SEASONS = [
  { name: 'Spring', color: '#5E8C5A', dark: '#3E5C3D' },
  { name: 'Summer', color: '#C98F3D', dark: '#8A5F26' },
  { name: 'Autumn', color: '#A66A3F', dark: '#6E4526' },
  { name: 'Winter', color: '#7FA3B5', dark: '#54707E' },
];

export const START_SEEDS = { reedgrass: 5, mudbean: 3, saltbloom: 2, tidefruit: 1, emberroot: 2 };

// Fixed 1280x720 layout. Every hit test and every draw reads these same rects.
export const LAYOUT = {
  canvasW: 1280,
  canvasH: 720,
  title: { x: 36, y: 30 },
  beds: { x: 36, y: 96, w: 150, h: 104, gapX: 16, gapY: 14, cols: 4, rows: 3 },
  calendar: { x: 920, y: 20, w: 332, h: 148 },
  hud: { x: 920, y: 178, w: 332, h: 78 },
  endDayBtn: { x: 1092, y: 196, w: 140, h: 42 },
  inventory: { x: 200, y: 596, w: 800, h: 94 },
  well: { cx: 1150, cy: 618, r: 52 },
  helpLine: { x: 640, y: 710 },
  shop: { x: 330, y: 170, w: 620, h: 400 },
  helpPanel: { x: 340, y: 150, w: 600, h: 420 },
};

export function bedRect(index) {
  const b = LAYOUT.beds;
  const col = index % b.cols;
  const row = Math.floor(index / b.cols);
  return {
    x: b.x + col * (b.w + b.gapX),
    y: b.y + row * (b.h + b.gapY),
    w: b.w,
    h: b.h,
  };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

// Inventory bar geometry, shared by the HUD renderer and the input handler:
// 5 seed slots, 3 harvest slots, then Jual Semua and Beli Benih buttons.
export function inventorySlots() {
  const inv = LAYOUT.inventory;
  const slots = [];
  const sw = 62;
  const gap = 8;
  let x = inv.x + 12;
  const y = inv.y + 30;
  for (let i = 0; i < 5; i++) {
    slots.push({ kind: 'seed', index: i, x, y, w: sw, h: 56 });
    x += sw + gap;
  }
  for (let i = 0; i < 3; i++) {
    slots.push({ kind: 'harvest', index: i, x, y, w: sw, h: 56 });
    x += sw + gap;
  }
  const sellBtn = { x, y: y + 4, w: 96, h: 48 };
  x += 96 + gap;
  const buyBtn = { x, y: y + 4, w: 110, h: 48 };
  return { slots, sellBtn, buyBtn };
}

// Shop panel rows: one row per crop, with a buy button at the right.
export function shopRows() {
  const s = LAYOUT.shop;
  const rows = [];
  for (let i = 0; i < 5; i++) {
    rows.push({
      index: i,
      x: s.x + 20,
      y: s.y + 60 + i * 62,
      w: s.w - 40,
      h: 56,
      buy: { x: s.x + s.w - 140, y: s.y + 68 + i * 62, w: 110, h: 38 },
    });
  }
  return rows;
}
