// Taman Hujan: adegan screenshot — memainkan aturan asli maju beberapa hari.
import { CROP_KEYS, CROPS } from './config.js';
import { buySeed, chaseSnail, harvestPlot, nextDay, plantSeed, waterPlot } from './state.js';

function tendDay(world) {
  for (const key of CROP_KEYS) {
    while (world.seeds[key] < 3 && world.coins >= CROPS[key].seed) buySeed(world, key);
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (p.snail) chaseSnail(world, i);
    if (p.crop && p.ready) harvestPlot(world, i);
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (!p.crop) {
      world.crop = CROP_KEYS.find((k) => world.seeds[k] > 0) || 'padi';
      plantSeed(world, i);
    }
  }
  for (let i = 0; i < world.plots.length; i += 1) waterPlot(world, i);
}

export function stageShot(name, world) {
  if (name === 'play') {
    for (let d = 0; d < 8; d += 1) { tendDay(world); nextDay(world); }
    tendDay(world);
    world.tool = 'water';
    world.message = 'Hari 9 — hujan semalam mengisi tong! Siram yang kering, usir siput.';
    return 'play';
  }
  if (name === 'end') {
    for (let d = 0; d < 16; d += 1) { tendDay(world); nextDay(world); }
    tendDay(world);
    for (let i = 0; i < world.plots.length; i += 1) {
      const p = world.plots[i];
      if (p.crop) { p.growth = 99; p.ready = true; }
    }
    world.tool = 'harvest';
    world.message = 'Akhir musim hujan — semua matang! Panen sebelum badai terakhir.';
    return 'play';
  }
  world.crop = 'padi'; plantSeed(world, 0); plantSeed(world, 1);
  world.crop = 'cabai'; plantSeed(world, 4);
  world.crop = 'bunga'; plantSeed(world, 5); plantSeed(world, 8);
  world.crop = 'jagung'; plantSeed(world, 9);
  for (let i = 0; i < world.plots.length; i += 1) waterPlot(world, i);
  world.tool = 'water';
  world.message = 'Hari 1 — hujan turun! Petak basah gratis, tong mulai terisi.';
  return 'play';
}
