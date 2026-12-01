// renderGarden.js — draws the 12 beds and the crops on them.
// Read-only: it never changes state.

import { PALETTE, CROP_BY_ID, bedRect } from '../config.js';
import { lerpColor } from '../utils.js';

const STAGE_NAMES = ['SEED', 'SPROUT', 'GROWING', 'READY'];

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.22, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, baseY, wilted) {
  const leaf = wilted ? '#8A6B4A' : crop.leaf;
  const leafDark = wilted ? '#6B4F38' : '#3F6B4A';
  if (stage === 0) {
    // SEED: soil mound + 2-3 seed dots.
    ctx.fillStyle = wilted ? '#5A4636' : '#4A382C';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 4, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E8E3D6';
    for (const [dx, dy] of [[-7, -6], [2, -8], [8, -5]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (crop.id === 'reedgrass') {
    const h = stage === 1 ? 22 : stage === 2 ? 38 : 52;
    ctx.strokeStyle = wilted ? '#8A6B4A' : leaf;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const [dx, bend] of [[-12, -8], [-4, 2], [4, -3], [12, 6]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, baseY);
      ctx.quadraticCurveTo(cx + dx + bend, baseY - h * 0.6, cx + dx + bend * 1.6, baseY - h);
      ctx.stroke();
    }
  } else if (crop.id === 'mudbean') {
    const r = stage === 1 ? 10 : stage === 2 ? 16 : 22;
    ctx.fillStyle = leafDark;
    ctx.beginPath();
    ctx.arc(cx, baseY - r * 0.7, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.arc(cx - r * 0.3, baseY - r, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-8, -r], [6, -r * 1.2], [0, -r * 0.4]]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, baseY + dy, 3.5, 5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.id === 'saltbloom') {
    const h = stage === 1 ? 16 : stage === 2 ? 26 : 34;
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - h);
    ctx.stroke();
    drawLeaf(ctx, cx, baseY - h * 0.5, 12, -0.9, leaf);
    drawLeaf(ctx, cx, baseY - h * 0.6, 12, 0.9, leaf);
    if (stage >= 2) {
      const pr = stage === 2 ? 7 : 10;
      ctx.fillStyle = '#DCE9F5';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * pr, baseY - h - Math.sin(a) * pr * 0.6, pr * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#E0A458';
      ctx.beginPath();
      ctx.arc(cx, baseY - h, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'tidefruit') {
    const h = stage === 1 ? 14 : stage === 2 ? 24 : 32;
    ctx.strokeStyle = leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - h);
    ctx.stroke();
    drawLeaf(ctx, cx, baseY - h * 0.55, 13, -1.0, leaf);
    drawLeaf(ctx, cx, baseY - h * 0.7, 13, 1.0, leaf);
    if (stage >= 2) {
      const fr = stage === 2 ? 7 : 11;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(cx + 8, baseY - h - 2, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(cx + 8 - fr * 0.35, baseY - h - 2 - fr * 0.35, fr * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'emberroot') {
    const h = stage === 1 ? 14 : stage === 2 ? 22 : 28;
    drawLeaf(ctx, cx - 4, baseY - 4, h, -0.7, leaf);
    drawLeaf(ctx, cx + 4, baseY - 4, h, 0.7, leaf);
    drawLeaf(ctx, cx, baseY - 2, h * 0.9, 0.1, leafDark);
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 6, stage === 2 ? 7 : 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 1) {
    // SPROUT: two small pale leaves above the stem base.
    drawLeaf(ctx, cx - 3, baseY - 8, 10, -0.8, PALETTE.leaf);
    drawLeaf(ctx, cx + 3, baseY - 8, 10, 0.8, PALETTE.leaf);
  }
  if (stage === 3 && !wilted) {
    // READY: golden sparkle + harvest "!" badge.
    ctx.fillStyle = PALETTE.accentWarm;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', cx + 26, baseY - 34);
    ctx.fillStyle = 'rgba(224,164,88,0.9)';
    for (const [dx, dy] of [[-20, -30], [18, -44], [0, -50]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (wilted) {
    ctx.strokeStyle = '#5A3A2E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 14, baseY - 26);
    ctx.lineTo(cx + 14, baseY - 26);
    ctx.moveTo(cx - 14, baseY - 20);
    ctx.lineTo(cx + 14, baseY - 32);
    ctx.stroke();
    ctx.fillStyle = PALETTE.accentRed;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAYU', cx, baseY - 40);
  }
}

export function renderGarden(ctx, state) {
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    const r = bedRect(i);
    const wet = bed.moisture / 100;
    ctx.fillStyle = lerpColor(PALETTE.soilDry, PALETTE.soilWet, wet);
    ctx.strokeStyle = state.hoverBed === i ? PALETTE.waterHi : '#141F22';
    ctx.lineWidth = state.hoverBed === i ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.stroke();
    // Soil texture dots.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let d = 0; d < 6; d++) {
      ctx.beginPath();
      ctx.arc(r.x + 14 + ((d * 23 + i * 7) % (r.w - 28)), r.y + 12 + ((d * 17) % 60), 2, 0, Math.PI * 2);
      ctx.fill();
    }
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 22;
    if (bed.crop) {
      drawPlant(ctx, CROP_BY_ID[bed.crop], bed.stage, cx, baseY, bed.wilted);
    } else {
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('kosong', cx, baseY - 8);
    }
    // Moisture bar.
    const barX = r.x + 10;
    const barY = r.y + r.h - 12;
    const barW = r.w - 20;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(barX, barY, barW, 6);
    ctx.fillStyle = PALETTE.water;
    ctx.fillRect(barX, barY, barW * wet, 6);
    // Zone hint: tiny ticks for the crop's ideal zone.
    if (bed.crop) {
      const crop = CROP_BY_ID[bed.crop];
      ctx.fillStyle = 'rgba(224,164,88,0.85)';
      const zx = barX + (barW * crop.zone[0]) / 100;
      const zw = (barW * (crop.zone[1] - crop.zone[0])) / 100;
      ctx.fillRect(zx, barY - 2, zw, 2);
    }
    // Stage label + moisture % on hover.
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(bed.crop ? STAGE_NAMES[bed.stage] : '', r.x + 8, r.y + 16);
    if (state.hoverBed === i) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${bed.moisture}%`, r.x + r.w - 8, r.y + 16);
    }
  }
}
