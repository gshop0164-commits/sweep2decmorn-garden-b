// Taman Hujan: keadaan kebun teras — kelembapan tanah, cuaca, tong air, dan siput.
import { CROPS, CROP_KEYS, GRID, TANK_MAX, WEATHER, WEATHER_KEYS, START_COINS, START_SEEDS, YEAR_DAYS, mulberry32 } from './config.js';

export function createWorld(seed) {
  const rng = mulberry32(seed || 3);
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push({ crop: null, growth: 0, moist: 0, ready: false, snail: false });
  const forecast = [];
  for (let d = 0; d < YEAR_DAYS; d += 1) forecast.push(WEATHER_KEYS[Math.floor(rng() * WEATHER_KEYS.length)]);
  forecast[0] = 'mendung'; forecast[1] = 'hujan';
  return {
    rng, plots, forecast, coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { padi: 0, cabai: 0, jagung: 0, bunga: 0 },
    earned: 0, harvested: 0, planted: 0, snailsChased: 0,
    day: 1, tool: 'plant', crop: 'padi', tank: 8,
    message: 'Selamat datang di Taman Hujan! Hujan menyiram gratis — tampung airnya di tong.',
    over: false,
  };
}

export function weatherOf(world, day) { return world.forecast[(day - 1) % YEAR_DAYS]; }

export function plotAt(world, x, y) {
  for (let i = 0; i < world.plots.length; i += 1) {
    const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
    const px = GRID.x + col * (GRID.cell + GRID.gap), py = GRID.y + row * (GRID.cell + GRID.gap);
    if (x >= px && x <= px + GRID.cell && y >= py && y <= py + GRID.cell) return i;
  }
  return -1;
}

export function buySeed(world, key) {
  const crop = CROPS[key];
  if (world.coins < crop.seed) { world.message = `Koin kurang untuk benih ${crop.name} ($${crop.seed}).`; return false; }
  world.coins -= crop.seed; world.seeds[key] += 1;
  world.message = `Beli 1 benih ${crop.name} seharga $${crop.seed}.`;
  return true;
}

export function plantSeed(world, index) {
  const plot = world.plots[index];
  if (!plot || plot.crop) { world.message = 'Petak ini sudah ditanami.'; return false; }
  if (world.seeds[world.crop] <= 0) { world.message = `Benih ${CROPS[world.crop].name} habis — beli di toko benih!`; return false; }
  plot.crop = world.crop; plot.growth = 0; plot.moist = 1; plot.ready = false; plot.snail = false;
  world.seeds[world.crop] -= 1; world.planted += 1;
  world.message = `Menanam ${CROPS[world.crop].name}. Jaga tanah tetap lembap!`;
  return true;
}

export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) { world.message = 'Tidak ada tanaman untuk disiram di sini.'; return false; }
  if (plot.moist >= 2) { world.message = 'Tanah ini sudah basah.'; return false; }
  if (world.tank <= 0) { world.message = 'Tong air kosong! Tunggu hujan mengisinya.'; return false; }
  plot.moist = 2; world.tank -= 1;
  world.message = `Menyiram ${CROPS[plot.crop].name} dari tong air. 💧`;
  return true;
}

export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop || !plot.ready) { world.message = 'Belum ada yang bisa dipanen di sini.'; return false; }
  const crop = CROPS[plot.crop];
  const wet = weatherOf(world, world.day) === 'hujan';
  const bonus = crop.rainLover && wet ? 4 : 0;
  const gain = crop.sell + bonus;
  world.coins += gain; world.earned += gain; world.harvested += 1;
  world.harvest[plot.crop] += 1;
  world.message = `Panen ${crop.name} +$${gain}${bonus ? ' (padi suka hujan!)' : ''}.`;
  plot.crop = null; plot.growth = 0; plot.moist = 0; plot.ready = false; plot.snail = false;
  return true;
}

export function chaseSnail(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.snail) { world.message = 'Tidak ada siput di petak ini.'; return false; }
  plot.snail = false; world.snailsChased += 1;
  world.message = 'Siput diusir! Tanaman aman dari gigitan.';
  return true;
}

export function useTool(world, x, y) {
  const index = plotAt(world, x, y);
  if (index < 0) return false;
  if (world.tool === 'plant') return plantSeed(world, index);
  if (world.tool === 'water') return waterPlot(world, index);
  if (world.tool === 'harvest') return harvestPlot(world, index);
  return chaseSnail(world, index);
}

/** Satu hari berlalu: cuaca bekerja — hujan membasahi semua & mengisi tong, cerah mengeringkan. */
export function nextDay(world) {
  if (world.over) return;
  const w = WEATHER[weatherOf(world, world.day)];
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    if (w.rain) { plot.moist = 2; }
    else if (w.dry) { plot.moist = Math.max(0, plot.moist - 1); }
    if (plot.moist >= 1 && !plot.ready) {
      plot.growth += 1;
      if (plot.growth >= CROPS[plot.crop].days) plot.ready = true;
    }
    if (plot.snail && !plot.ready) plot.growth = Math.max(0, plot.growth - 1);
  }
  if (w.rain) world.tank = Math.min(TANK_MAX, world.tank + 6);
  world.day += 1;
  const next = WEATHER[weatherOf(world, world.day)];
  // Siput datang saat lembap.
  if (world.day <= YEAR_DAYS && (next.rain || world.rng() < 0.3)) {
    const grown = world.plots.map((p, i) => (p.crop && !p.ready ? i : -1)).filter((i) => i >= 0);
    if (grown.length) world.plots[grown[Math.floor(world.rng() * grown.length)]].snail = true;
  }
  world.message = `Hari ${world.day} — cuaca ${next.icon} ${next.name}. ${w.rain ? 'Hujan mengisi tong +6!' : 'Jaga kelembapan tanah.'}`;
  if (world.day > YEAR_DAYS) {
    world.over = true;
    world.message = `Musim hujan selesai! Panen ${world.harvested} buah, penghasilan $${world.earned}, siput diusir ${world.snailsChased}.`;
  }
}
