// renderHUD.js — title, season calendar, money/day HUD, inventory bar,
// well, shop panel, help panel and the message toast. Read-only.

import { PALETTE, LAYOUT, CROPS, CROP_BY_ID, inventorySlots, shopRows } from '../config.js';
import { seasonOf, dayInSeason, tideLabel, tideArrow } from '../time.js';
import { sellPrice } from '../economy.js';
import { DAYS_PER_SEASON } from '../config.js';

function panel(ctx, r, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke || '#141F22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.stroke();
}

function miniPlant(ctx, crop, cx, cy) {
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(cx - 5, cy - 4, 4, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 5, cy - 4, 4, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(cx, cy - 8, 5, 0, Math.PI * 2);
  ctx.fill();
}

function renderTitle(ctx) {
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TERRA TIDES', LAYOUT.title.x, LAYOUT.title.y + 8);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Berkebun di bawah pasang-musim — tanam, siram, panen sebelum Tide berubah.', LAYOUT.title.x, LAYOUT.title.y + 30);
}

function renderCalendar(ctx, state) {
  const c = LAYOUT.calendar;
  const season = seasonOf(state.day);
  panel(ctx, c, season.dark, season.color);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${season.name}`, c.x + 14, c.y + 30);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Hari ke-${state.day}  •  hari ${dayInSeason(state.day)} dari ${DAYS_PER_SEASON}`, c.x + 14, c.y + 54);
  ctx.fillStyle = PALETTE.waterHi;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`${tideArrow(state.tide)}  ${tideLabel(state.tide)}`, c.x + 14, c.y + 80);
  // 10 day boxes of the season; today highlighted.
  const boxW = 26;
  const gap = 4;
  for (let d = 0; d < 10; d++) {
    const bx = c.x + 14 + d * (boxW + gap);
    const by = c.y + 96;
    const today = d + 1 === dayInSeason(state.day);
    ctx.fillStyle = today ? PALETTE.accentWarm : 'rgba(232,227,214,0.18)';
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, 34, 5);
    ctx.fill();
    ctx.fillStyle = today ? '#1B2A2F' : PALETTE.text;
    ctx.font = today ? 'bold 13px system-ui, sans-serif' : '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d + 1), bx + boxW / 2, by + 22);
  }
}

function renderMoneyHud(ctx, state) {
  const h = LAYOUT.hud;
  panel(ctx, h, PALETTE.bgMid);
  // Coin.
  ctx.fillStyle = PALETTE.accentWarm;
  ctx.beginPath();
  ctx.arc(h.x + 28, h.y + 26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1B2A2F';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('C', h.x + 28, h.y + 31);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.money} koin`, h.x + 50, h.y + 33);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Kaleng: ${state.can}/5  •  Panen: ${Object.values(state.harvest).reduce((a, b) => a + b, 0)}`, h.x + 14, h.y + 60);
  // End Day button.
  const b = LAYOUT.endDayBtn;
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  ctx.fillStyle = '#10201F';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Akhiri Hari (N)', b.x + b.w / 2, b.y + 27);
}

function renderInventory(ctx, state) {
  const inv = LAYOUT.inventory;
  panel(ctx, inv, PALETTE.bgMid);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BENIH  (klik lalu klik bedeng kosong — tombol 1-5)', inv.x + 12, inv.y + 18);
  ctx.fillText('PANEN  (klik untuk jual)', inv.x + 12 + 5 * 70, inv.y + 18);
  const { slots, sellBtn, buyBtn } = inventorySlots();
  for (const slot of slots) {
    const selected = slot.kind === 'seed' && state.selectedSeed === CROPS[slot.index].id;
    ctx.fillStyle = selected ? '#3A5560' : 'rgba(0,0,0,0.35)';
    ctx.strokeStyle = selected ? PALETTE.waterHi : '#141F22';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.stroke();
    if (slot.kind === 'seed') {
      const crop = CROPS[slot.index];
      miniPlant(ctx, crop, slot.x + slot.w / 2, slot.y + 24);
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`x${state.seeds[crop.id] || 0}`, slot.x + slot.w / 2, slot.y + 48);
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '10px system-ui, sans-serif';
      ctx.fillText(crop.name.slice(0, 9), slot.x + slot.w / 2, slot.y + 12);
    } else {
      const ids = Object.keys(state.harvest);
      const id = ids[slot.index];
      if (id) {
        const crop = CROP_BY_ID[id];
        miniPlant(ctx, crop, slot.x + slot.w / 2, slot.y + 24);
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`x${state.harvest[id]}`, slot.x + slot.w / 2, slot.y + 48);
        ctx.fillStyle = PALETTE.accentWarm;
        ctx.font = '10px system-ui, sans-serif';
        ctx.fillText(`${sellPrice(state, id)} koin`, slot.x + slot.w / 2, slot.y + 12);
      } else {
        ctx.fillStyle = PALETTE.textDim;
        ctx.font = '18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('—', slot.x + slot.w / 2, slot.y + 36);
      }
    }
  }
  ctx.fillStyle = PALETTE.accentWarm;
  ctx.beginPath();
  ctx.roundRect(sellBtn.x, sellBtn.y, sellBtn.w, sellBtn.h, 8);
  ctx.fill();
  ctx.fillStyle = '#1B2A2F';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Jual Semua', sellBtn.x + sellBtn.w / 2, sellBtn.y + 29);
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.roundRect(buyBtn.x, buyBtn.y, buyBtn.w, buyBtn.h, 8);
  ctx.fill();
  ctx.fillStyle = '#10201F';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('Beli Benih', buyBtn.x + buyBtn.w / 2, buyBtn.y + 29);
}

function renderWell(ctx, state) {
  const w = LAYOUT.well;
  ctx.fillStyle = '#24363C';
  ctx.strokeStyle = PALETTE.textDim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.arc(w.cx, w.cy, w.r - 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.waterHi;
  ctx.beginPath();
  ctx.ellipse(w.cx - 8, w.cy - 10, 14, 7, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUMUR', w.cx, w.cy + w.r + 18);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('klik untuk isi kaleng', w.cx, w.cy + w.r + 34);
}

function renderShop(ctx, state) {
  const s = LAYOUT.shop;
  ctx.fillStyle = 'rgba(10,18,20,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, s, PALETTE.bgMid, PALETTE.water);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Toko Benih', s.x + 20, s.y + 32);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Koin: ${state.money}`, s.x + 20, s.y + 52);
  ctx.fillStyle = PALETTE.accentRed;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('X', s.x + s.w - 27, s.y + 32);
  const season = seasonOf(state.day).name;
  for (const row of shopRows()) {
    const crop = CROPS[row.index];
    const ideal = crop.seasons.includes(season);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.roundRect(row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    miniPlant(ctx, crop, row.x + 26, row.y + 30);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, row.x + 52, row.y + 20);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(crop.blurb, row.x + 52, row.y + 37);
    ctx.fillStyle = ideal ? PALETTE.leaf : PALETTE.accentWarm;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(`panen ${crop.days} hari  •  zona ${crop.zone[0]}-${crop.zone[1]}%  •  ${ideal ? 'musim ideal +15%' : 'di luar musim'}`, row.x + 52, row.y + 51);
    ctx.fillStyle = state.money >= crop.seedPrice ? PALETTE.accentWarm : PALETTE.accentRed;
    ctx.beginPath();
    ctx.roundRect(row.buy.x, row.buy.y, row.buy.w, row.buy.h, 7);
    ctx.fill();
    ctx.fillStyle = '#1B2A2F';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Beli ${crop.seedPrice}`, row.buy.x + row.buy.w / 2, row.buy.y + 25);
  }
}

function renderHelp(ctx) {
  const p = LAYOUT.helpPanel;
  ctx.fillStyle = 'rgba(10,18,20,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, p, PALETTE.bgMid, PALETTE.water);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Cara Main — Terra Tides', p.x + 20, p.y + 34);
  const lines = [
    '1. Klik slot benih (atau tombol 1-5), lalu klik bedeng kosong untuk menanam.',
    '2. Klik bedeng bertanaman untuk menyiram (+20% kelembapan, kaleng 5x).',
    '3. Klik sumur (atau R) untuk mengisi ulang kaleng.',
    '4. Tanaman tumbuh HANYA saat ganti hari, bila kelembapan dalam zona idealnya.',
    '5. Kelembapan 0% atau 100% selama 2 hari = layu. Klik tanaman layu untuk mencabut.',
    '6. Klik bedeng READY (!) untuk panen. Klik slot panen / Jual Semua untuk menjual.',
    '7. N / Enter = Akhiri Hari. Tide harian mengubah penguapan tanah.',
    '8. Tanam di musim ideal: tumbuh normal + harga +15%. Di luar musim: lambat, -20%.',
  ];
  ctx.fillStyle = PALETTE.text;
  ctx.font = '14px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, p.x + 20, p.y + 70 + i * 30));
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Klik di mana saja / tekan H untuk menutup.', p.x + 20, p.y + p.h - 20);
}

function renderMessage(ctx, state, now) {
  if (!state.message) return;
  const age = now - (state.messageAt || 0);
  if (state.messageAt && age > 3500) return;
  ctx.fillStyle = 'rgba(27,42,47,0.9)';
  ctx.font = '14px system-ui, sans-serif';
  const w = ctx.measureText(state.message).width + 28;
  ctx.beginPath();
  ctx.roundRect(640 - w / 2, 452, w, 30, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.fillText(state.message, 640, 472);
}

export function renderHUD(ctx, state, now) {
  renderTitle(ctx);
  renderCalendar(ctx, state);
  renderMoneyHud(ctx, state);
  renderInventory(ctx, state);
  renderWell(ctx, state);
  // Help line under the inventory.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Klik bedeng: tanam / siram / panen  •  N: akhiri hari  •  R: isi kaleng  •  H: bantuan  •  1-5: pilih benih', LAYOUT.helpLine.x, LAYOUT.helpLine.y);
  renderMessage(ctx, state, now);
  if (state.shopOpen) renderShop(ctx, state);
  if (state.helpOpen) renderHelp(ctx);
}
