// Taman Hujan: menggambar kebun teras, prakiraan cuaca, tong air, dan HUD.
import { CROPS, CROP_KEYS, GRID, TOOLS, VIEW, WEATHER, YEAR_DAYS, TANK_MAX } from './config.js';
import { weatherOf } from './state.js';

export const NEXT_DAY_BTN = { x: 1080, y: 700, w: 160, h: 56 };
export const SHOP_RECT = { x: 940, y: 190, w: 300, h: 280 };
const TOOL_RECT = { x: 940, y: 486, w: 300, h: 180 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawRainPlant(ctx, x, y, size, cropKey, growth, ready) {
  const crop = CROPS[cropKey];
  const cx = x + size / 2;
  const stage = ready ? 3 : growth === 0 ? 0 : growth < crop.days / 2 ? 1 : 2;
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(cx - 3, y + size - 26, 6, 22);
  if (stage === 0) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(cx - 7, y + size - 30, 6, 0, Math.PI * 2); ctx.arc(cx + 7, y + size - 30, 6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, y + size - 24); ctx.lineTo(cx, y + size - 60); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx - 13, y + size - 50, 14, 6, -0.5, 0, Math.PI * 2); ctx.ellipse(cx + 13, y + size - 46, 14, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx, y + size - 52, 27, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(cx - 10, y + size - 48, 6, 0, Math.PI * 2); ctx.arc(cx + 11, y + size - 60, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx, y + size - 56, 30, 33, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    const spots = [[-14, -46], [12, -64], [0, -38], [16, -44], [-6, -68]];
    for (const [dx, dy] of spots) { ctx.beginPath(); ctx.arc(cx + dx, y + size + dy, 9, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('✦ SIAP PANEN', cx, y + size - 86);
  }
}

function drawSnail(ctx, x, y) {
  ctx.fillStyle = '#c98f4e'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8c890'; ctx.beginPath(); ctx.ellipse(x + 12, y + 8, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🐌', x, y - 14);
}

function drawWateringCan(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#2b7fb8'; ctx.strokeStyle = '#1d5c8a'; ctx.lineWidth = 3;
  roundRect(ctx, 0, 10, 46, 34, 8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(46, 18); ctx.lineTo(72, 4); ctx.lineTo(76, 12); ctx.lineTo(48, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8fd0f7';
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.arc(80 + i * 3, 6 + i * 5, 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(12, 8, 8, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

export function drawWorld(ctx, world, mouse) {
  const wkey = weatherOf(world, world.day);
  const w = WEATHER[wkey];
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  if (wkey === 'cerah') { sky.addColorStop(0, '#ffe9a8'); sky.addColorStop(1, '#b8e6a0'); }
  else if (wkey === 'hujan' || wkey === 'badai') { sky.addColorStop(0, '#7fa8c9'); sky.addColorStop(1, '#4e7d9c'); }
  else { sky.addColorStop(0, '#cfdde6'); sky.addColorStop(1, '#9dc3a8'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Awan dan hujan
  ctx.fillStyle = '#ffffffcc';
  for (const [ax, ay] of [[220, 62], [620, 46], [980, 70]]) {
    ctx.beginPath(); ctx.ellipse(ax, ay, 56, 18, 0, 0, Math.PI * 2); ctx.ellipse(ax + 36, ay + 6, 40, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (w.rain) {
    ctx.strokeStyle = '#bfe0ff'; ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const rx = (i * 97) % 1280, ry = (i * 61) % 800;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }
  // Header
  ctx.fillStyle = '#14524d'; roundRect(ctx, 24, 16, 1232, 64, 14); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌧️ TAMAN HUJAN', 44, 57);
  ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`💰 $${world.coins}   ${w.icon} ${w.name}   🛢️ tong ${world.tank}/${TANK_MAX}   🐌 diusir ${world.snailsChased}`, 1236, 56);
  // Prakiraan cuaca 7 hari ke depan
  ctx.fillStyle = '#f4fbff'; roundRect(ctx, 24, 92, 1232, 78, 12); ctx.fill();
  ctx.fillStyle = '#14524d'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`📅 Hari ${world.day}/${YEAR_DAYS} — prakiraan cuaca:`, 40, 118);
  ctx.font = '13px sans-serif';
  ctx.fillText('Hujan menyiram semua petak & mengisi tong +6. Cerah mengeringkan tanah. Padi panen saat hujan +$4.', 40, 142);
  ctx.fillText('Siput muncul saat lembap dan menggerogoti tanaman — usir dengan perkakas!', 40, 162);
  for (let d = 0; d < 7; d += 1) {
    const day = world.day + d; if (day > YEAR_DAYS) break;
    const fk = world.forecast[day - 1]; const fw = WEATHER[fk];
    const bx = 700 + d * 72, by = 100;
    ctx.fillStyle = d === 0 ? '#e23b2e' : fw.color; roundRect(ctx, bx, by, 62, 58, 8); ctx.fill();
    ctx.fillStyle = d === 0 ? '#fff' : '#222'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`H${day}`, bx + 31, by + 18);
    ctx.font = '22px sans-serif'; ctx.fillText(fw.icon, bx + 31, by + 44);
  }
  // Teras kebun
  for (let i = 0; i < world.plots.length; i += 1) {
    const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
    const px = GRID.x + col * (GRID.cell + GRID.gap), py = GRID.y + row * (GRID.cell + GRID.gap);
    const plot = world.plots[i];
    ctx.fillStyle = '#3d2c17'; roundRect(ctx, px - 5, py - 5, GRID.cell + 10, GRID.cell + 10, 12); ctx.fill();
    ctx.fillStyle = plot.moist === 2 ? '#4a2f18' : plot.moist === 1 ? '#6b4a26' : '#9a7a4d';
    roundRect(ctx, px, py, GRID.cell, GRID.cell, 10); ctx.fill();
    ctx.strokeStyle = '#00000022'; ctx.lineWidth = 2;
    for (let l = 1; l < 3; l += 1) { ctx.beginPath(); ctx.moveTo(px + 8, py + l * 50); ctx.lineTo(px + GRID.cell - 8, py + l * 50); ctx.stroke(); }
    if (plot.crop) {
      drawRainPlant(ctx, px + 12, py + 12, GRID.cell - 24, plot.crop, plot.growth, plot.ready);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
      const moistLabel = plot.moist === 2 ? 'basah' : plot.moist === 1 ? 'lembap' : 'KERING';
      ctx.fillText(`${CROPS[plot.crop].name} ${plot.growth}/${CROPS[plot.crop].days} • ${moistLabel}`, px + 8, py + 20);
      if (plot.snail) drawSnail(ctx, px + GRID.cell - 26, py + GRID.cell - 24);
    } else {
      ctx.fillStyle = '#ffffff88'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('teras kosong', px + GRID.cell / 2, py + GRID.cell / 2);
      ctx.fillText('klik untuk menanam', px + GRID.cell / 2, py + GRID.cell / 2 + 22);
    }
    if (mouse && mouse.x >= px && mouse.x <= px + GRID.cell && mouse.y >= py && mouse.y <= py + GRID.cell) {
      ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 4; roundRect(ctx, px - 2, py - 2, GRID.cell + 4, GRID.cell + 4, 12); ctx.stroke();
    }
  }
  // Toko benih
  ctx.fillStyle = '#f4fbff'; roundRect(ctx, SHOP_RECT.x, SHOP_RECT.y, SHOP_RECT.w, SHOP_RECT.h, 12); ctx.fill();
  ctx.fillStyle = '#14524d'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌱 TOKO BENIH — klik beli', SHOP_RECT.x + 14, SHOP_RECT.y + 30);
  CROP_KEYS.forEach((key, i) => {
    const c = CROPS[key]; const y = SHOP_RECT.y + 52 + i * 52;
    ctx.fillStyle = '#e6f2ef'; roundRect(ctx, SHOP_RECT.x + 10, y, SHOP_RECT.w - 20, 44, 8); ctx.fill();
    ctx.font = '24px sans-serif'; ctx.fillText(c.icon, SHOP_RECT.x + 16, y + 32);
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${c.name} — $${c.seed}, jual $${c.sell}`, SHOP_RECT.x + 50, y + 18);
    ctx.fillStyle = '#555'; ctx.font = '13px sans-serif';
    ctx.fillText(`${c.days} hari${c.rainLover ? ' • suka hujan +$4' : ''} • punya ${world.seeds[key]}`, SHOP_RECT.x + 50, y + 37);
  });
  // Perkakas
  ctx.fillStyle = '#f4fbff'; roundRect(ctx, TOOL_RECT.x, TOOL_RECT.y, TOOL_RECT.w, TOOL_RECT.h, 12); ctx.fill();
  ctx.fillStyle = '#14524d'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText('🧰 PERKAKAS (tombol 1–4)', TOOL_RECT.x + 14, TOOL_RECT.y + 30);
  TOOLS.forEach((t, i) => {
    const y = TOOL_RECT.y + 44 + i * 32;
    const active = world.tool === t.id;
    ctx.fillStyle = active ? '#ffd93b' : '#e6f2ef'; roundRect(ctx, TOOL_RECT.x + 10, y, TOOL_RECT.w - 20, 27, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`[${t.key}] ${t.name} — ${t.hint}`, TOOL_RECT.x + 18, y + 19);
  });
  // Tong air + penyiram di tangan
  ctx.fillStyle = '#f4fbff'; roundRect(ctx, 660, 700, 180, 56, 12); ctx.fill();
  ctx.fillStyle = '#14524d'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`🛢️ TONG AIR`, 674, 722);
  ctx.fillStyle = '#5aa9e6'; roundRect(ctx, 674, 730, 152 * (world.tank / TANK_MAX), 12, 6); ctx.fill();
  ctx.strokeStyle = '#14524d'; roundRect(ctx, 674, 730, 152, 12, 6); ctx.stroke();
  drawWateringCan(ctx, 860, 706, 0.9);
  ctx.fillStyle = '#14524d'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('💧 penyiram', 916, 728);
  ctx.fillText('di tangan', 916, 748);
  // Keranjang panen
  ctx.fillStyle = '#f4fbff'; roundRect(ctx, 60, 700, 560, 56, 12); ctx.fill();
  ctx.fillStyle = '#14524d'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
  const basket = CROP_KEYS.map((k) => `${CROPS[k].icon}${world.harvest[k]}`).join('  ');
  ctx.fillText(`🧺 PANEN:  ${basket}`, 76, 724);
  ctx.fillText(`💵 penghasilan: $${world.earned}`, 76, 748);
  // Tombol hari berikutnya
  ctx.fillStyle = world.over ? '#999' : '#e23b2e'; roundRect(ctx, NEXT_DAY_BTN.x, NEXT_DAY_BTN.y, NEXT_DAY_BTN.w, NEXT_DAY_BTN.h, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(world.over ? 'SELESAI ✓' : '➜ HARI BERIKUTNYA', NEXT_DAY_BTN.x + 80, NEXT_DAY_BTN.y + 36);
  // Pesan
  ctx.fillStyle = '#14524dee'; roundRect(ctx, 60, 648, 860, 40, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(world.message.slice(0, 95), 76, 674);
  if (world.over) {
    ctx.fillStyle = '#00000088'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#f4fbff'; roundRect(ctx, 340, 260, 600, 220, 16); ctx.fill();
    ctx.fillStyle = '#14524d'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🌧️ MUSIM HUJAN SELESAI!', 640, 330);
    ctx.font = '22px sans-serif';
    ctx.fillText(`Panen ${world.harvested} buah • penghasilan $${world.earned}`, 640, 380);
    ctx.fillText('Tekan R untuk berkebun lagi', 640, 420);
  }
}
